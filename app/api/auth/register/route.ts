import { z } from "zod";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { createSession } from "@/lib/session";
import { fail, handleError, json } from "@/lib/api";

const body = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(80),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,24}$/, "Username: 3-24 letters, numbers or _"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

export async function POST(req: Request) {
  try {
    const { fullName, username, password } = body.parse(await req.json());
    const [exists] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.username, username)).limit(1);
    if (exists) return fail("Username is already taken", 409);
    const passwordHash = await bcrypt.hash(password, 10);
    const [user] = await db.insert(schema.users).values({ fullName, username, passwordHash }).returning({ id: schema.users.id, fullName: schema.users.fullName });
    await createSession(user.id);
    return json({ user });
  } catch (e) {
    return handleError(e);
  }
}
