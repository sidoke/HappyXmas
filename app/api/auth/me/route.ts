import { getCurrentUser } from "@/lib/session";
import { json } from "@/lib/api";

export async function GET() {
  return json({ user: await getCurrentUser() });
}
