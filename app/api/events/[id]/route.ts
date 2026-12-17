import { and, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { fail, getMembership, json, requireUser } from "@/lib/api";

/** Event overview. Never includes the assignment mapping, even for the organizer. */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const me = await getMembership(id, user.id);
  if (!me) return fail("Event not found", 404);

  const [event] = await db.select().from(schema.events).where(eq(schema.events.id, id)).limit(1);
  const members = await db
    .select({ memberId: schema.eventMembers.id, fullName: schema.users.fullName, canManageEvent: schema.eventMembers.canManageEvent, hasWishlist: schema.wishlists.memberId })
    .from(schema.eventMembers)
    .innerJoin(schema.users, eq(schema.users.id, schema.eventMembers.userId))
    .leftJoin(schema.wishlists, eq(schema.wishlists.memberId, schema.eventMembers.id))
    .where(and(eq(schema.eventMembers.eventId, id), eq(schema.eventMembers.isDrawParticipant, true)));
  const [wl] = await db.select().from(schema.wishlists).where(eq(schema.wishlists.memberId, me.id)).limit(1);

  return json({
    event: {
      id: event.id,
      name: event.name,
      budget: event.budget,
      status: event.status,
      inviteCode: me.canManageEvent ? event.inviteCode : undefined,
    },
    me: { canManageEvent: me.canManageEvent, isDrawParticipant: me.isDrawParticipant, wishlist: wl ? [wl.url1, wl.url2, wl.url3] : ["", "", ""] },
    members: members.map((m) => ({ fullName: m.fullName, isOrganizer: m.canManageEvent, hasWishlist: !!m.hasWishlist })),
  });
}
