import { randomInt } from "node:crypto";

/** Uniform random permutation using a CSPRNG (Fisher-Yates). */
function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(0, i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Cryptographically secure random derangement via rejection sampling:
 * shuffle until no element maps to itself. Expected ~e (≈2.7) attempts,
 * and the result is uniform over all derangements.
 * Returns a map giver -> recipient.
 */
export function randomDerangement(ids: string[]): Map<string, string> {
  if (new Set(ids).size !== ids.length) throw new Error("Duplicate ids");
  if (ids.length < 2) throw new Error("Need at least 2 participants");
  for (let attempt = 0; attempt < 10_000; attempt++) {
    const recipients = shuffle(ids);
    if (recipients.every((r, i) => r !== ids[i])) {
      return new Map(ids.map((g, i) => [g, recipients[i]]));
    }
  }
  throw new Error("Failed to generate derangement");
}
