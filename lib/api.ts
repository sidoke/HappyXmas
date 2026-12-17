import "server-only";
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { ZodError } from "zod";
import { db, schema } from "./db";
import { getCurrentUser } from "./session";

export const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });

export const fail = (message: string, status = 400) => json({ error: message }, status);

export function handleError(e: unknown) {
  if (e instanceof ZodError) return fail(e.issues[0]?.message ?? "Invalid input", 400);
  console.error(e);
  return fail("Something went wrong", 500);
}

export async function requireUser() {
  const user = await getCurrentUser();
  return user;
}

/** The caller's membership in an event (or null). Identity comes from the session only. */
export async function getMembership(eventId: string, userId: string) {
  const [m] = await db
    .select()
    .from(schema.eventMembers)
    .where(and(eq(schema.eventMembers.eventId, eventId), eq(schema.eventMembers.userId, userId)))
    .limit(1);
  return m ?? null;
}

export function generateInviteCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

const urlRe = /^https?:\/\/.+/i;
export const isHttpUrl = (s: string) => {
  if (!urlRe.test(s)) return false;
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
};
