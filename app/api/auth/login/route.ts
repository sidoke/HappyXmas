import { z } from "zod";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { createSession } from "@/lib/session";
import { fail, handleError, json } from "@/lib/api";

const body = z.object({ username: z.string().trim().toLowerCase().min(1), password: z.string().min(1) });

export async function POST(req: Request) {
  try {
    const { username, password } = body.parse(await req.json());
    const [user] = await db.select().from(schema.users).where(eq(schema.users.username, username)).limit(1);
    const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !ok) return fail("Invalid username or password", 401);
    await createSession(user.id);
    return json({ user: { id: user.id, fullName: user.fullName } });
  } catch (e) {
    return handleError(e);
  }
}
