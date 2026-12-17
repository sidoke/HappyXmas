import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { fail, getMembership, handleError, isHttpUrl, json, requireUser } from "@/lib/api";

const body = z.object({ urls: z.tuple([z.string().trim(), z.string().trim(), z.string().trim()]).refine((u) => u.every(isHttpUrl), "Provide three valid http(s) wishlist URLs") });

export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    if (!user) return fail("Unauthorized", 401);
    const { id } = await ctx.params;
    const me = await getMembership(id, user.id);
    if (!me) return fail("Event not found", 404);
    const [event] = await db.select({ status: schema.events.status }).from(schema.events).where(eq(schema.events.id, id)).limit(1);
    if (event.status === "drawn") return fail("Wishlists are locked after the draw", 409);
    const { urls } = body.parse(await req.json());
    await db
      .insert(schema.wishlists)
      .values({ memberId: me.id, url1: urls[0], url2: urls[1], url3: urls[2] })
      .onConflictDoUpdate({ target: schema.wishlists.memberId, set: { url1: urls[0], url2: urls[1], url3: urls[2] } });
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}
