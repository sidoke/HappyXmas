import { and, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { randomDerangement } from "@/lib/draw";
import { fail, getMembership, handleError, json, requireUser } from "@/lib/api";

class DrawError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

/**
 * Run the draw (organizer only). The whole operation is one Turso write
 * transaction. The first statement atomically flips status open -> drawn;
 * a concurrent/duplicate request finds status already 'drawn', matches 0 rows
 * and is rejected, so the draw can only ever happen once.
 * Responds with a count only, never the mapping.
 */
export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    if (!user) return fail("Unauthorized", 401);
    const { id } = await ctx.params;
    const me = await getMembership(id, user.id);
    if (!me) return fail("Event not found", 404);
    if (!me.canManageEvent) return fail("Only the organizer can run the draw", 403);

    const count = await db.transaction(async (tx) => {
      const claimed = await tx
        .update(schema.events)
        .set({ status: "drawn", drawnAt: new Date() })
        .where(and(eq(schema.events.id, id), eq(schema.events.status, "open")))
        .returning({ id: schema.events.id });
      if (claimed.length === 0) throw new DrawError("The draw has already been done", 409);

      const participants = await tx
        .select({ memberId: schema.eventMembers.id, wishlist: schema.wishlists.memberId })
        .from(schema.eventMembers)
        .leftJoin(schema.wishlists, eq(schema.wishlists.memberId, schema.eventMembers.id))
        .where(and(eq(schema.eventMembers.eventId, id), eq(schema.eventMembers.isDrawParticipant, true)));

      if (participants.length < 3) throw new DrawError("At least 3 participants are needed", 400);
      if (participants.some((p) => !p.wishlist)) throw new DrawError("Everyone must submit their 3 wishlist links first", 400);

      const map = randomDerangement(participants.map((p) => p.memberId));
      await tx.insert(schema.assignments).values(
        [...map].map(([giverMemberId, recipientMemberId]) => ({ eventId: id, giverMemberId, recipientMemberId })),
      );
      return map.size;
    });

    return json({ ok: true, participants: count });
  } catch (e) {
    if (e instanceof DrawError) return fail(e.message, e.status);
    return handleError(e);
  }
}
