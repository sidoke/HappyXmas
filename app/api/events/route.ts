import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { fail, generateInviteCode, handleError, isHttpUrl, json, requireUser } from "@/lib/api";

const wishlistSchema = z.object({
  urls: z.tuple([z.string().trim(), z.string().trim(), z.string().trim()]).refine((u) => u.every(isHttpUrl), "Provide three valid http(s) wishlist URLs"),
});
const body = z.object({ name: z.string().trim().min(2, "Event name is required").max(80), budget: z.string().trim().max(40).optional() }).and(wishlistSchema);

/** My events (events I am a member of). */
export async function GET() {
  const user = await requireUser();
  if (!user) return fail("Unauthorized", 401);
  const rows = await db
    .select({ id: schema.events.id, name: schema.events.name, status: schema.events.status, canManageEvent: schema.eventMembers.canManageEvent })
    .from(schema.eventMembers)
    .innerJoin(schema.events, eq(schema.events.id, schema.eventMembers.eventId))
    .where(eq(schema.eventMembers.userId, user.id));
  return json({ events: rows });
}

/** Create an event. The organizer is auto-registered as a draw participant and submits their own 3 wishlist URLs. */
export async function POST(req: Request) {
  try {
    const user = await requireUser();
    if (!user) return fail("Unauthorized", 401);
    const { name, budget, urls } = body.parse(await req.json());
    const eventId = crypto.randomUUID();
    const memberId = crypto.randomUUID();
    const inviteCode = generateInviteCode();

    await db.transaction(async (tx) => {
      await tx.insert(schema.events).values({ id: eventId, name, budget: budget || null, inviteCode, createdBy: user.id });
      await tx.insert(schema.eventMembers).values({ id: memberId, eventId, userId: user.id, canManageEvent: true, isDrawParticipant: true });
      await tx.insert(schema.wishlists).values({ memberId, url1: urls[0], url2: urls[1], url3: urls[2] });
    });
    return json({ event: { id: eventId, inviteCode } }, 201);
  } catch (e) {
    return handleError(e);
  }
}
