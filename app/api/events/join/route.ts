import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { fail, getMembership, handleError, isHttpUrl, json, requireUser } from "@/lib/api";

const body = z.object({
  code: z.string().trim().toUpperCase().min(4, "Invitation code is required"),
  urls: z.tuple([z.string().trim(), z.string().trim(), z.string().trim()]).refine((u) => u.every(isHttpUrl), "Provide three valid http(s) wishlist URLs"),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    if (!user) return fail("Unauthorized", 401);
    const { code, urls } = body.parse(await req.json());
    const [event] = await db.select().from(schema.events).where(eq(schema.events.inviteCode, code)).limit(1);
    if (!event) return fail("Invalid invitation code", 404);
    if (event.status === "drawn") return fail("This event's draw is already done", 409);
    if (await getMembership(event.id, user.id)) return json({ event: { id: event.id } });

    const memberId = crypto.randomUUID();
    await db.transaction(async (tx) => {
      await tx.insert(schema.eventMembers).values({ id: memberId, eventId: event.id, userId: user.id, canManageEvent: false, isDrawParticipant: true });
      await tx.insert(schema.wishlists).values({ memberId, url1: urls[0], url2: urls[1], url3: urls[2] });
    });
    return json({ event: { id: event.id } }, 201);
  } catch (e) {
    return handleError(e);
  }
}
