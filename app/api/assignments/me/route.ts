import { and, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { fail, getMembership, json, requireUser } from "@/lib/api";

/**
 * The caller's own recipient. Same endpoint for organizer and participants.
 * The giver is always derived from the session; no participant id is accepted.
 * Only `eventId` (which event) is read from the query string.
 */
export async function GET(req: Request) {
  const user = await requireUser();
  if (!user) return fail("Unauthorized", 401);
  const eventId = new URL(req.url).searchParams.get("eventId");
  if (!eventId) return fail("eventId is required", 400);

  const me = await getMembership(eventId, user.id);
  if (!me) return fail("Event not found", 404);

  const [row] = await db
    .select({ fullName: schema.users.fullName, url1: schema.wishlists.url1, url2: schema.wishlists.url2, url3: schema.wishlists.url3 })
    .from(schema.assignments)
    .innerJoin(schema.eventMembers, eq(schema.eventMembers.id, schema.assignments.recipientMemberId))
    .innerJoin(schema.users, eq(schema.users.id, schema.eventMembers.userId))
    .innerJoin(schema.wishlists, eq(schema.wishlists.memberId, schema.eventMembers.id))
    .where(and(eq(schema.assignments.eventId, eventId), eq(schema.assignments.giverMemberId, me.id)))
    .limit(1);

  if (!row) return json({ drawn: false });
  return json({ drawn: true, recipient: { fullName: row.fullName, wishlistUrls: [row.url1, row.url2, row.url3] } });
}
