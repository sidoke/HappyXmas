import { redirect } from "next/navigation";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { Gift, ChevronRight } from "lucide-react";
import { db, schema } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { LogoutButton } from "@/components/logout-button";
import { Card } from "@/components/ui/card";
import { CreateEventForm, JoinEventForm } from "@/components/event-forms";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  const events = await db
    .select({ id: schema.events.id, name: schema.events.name, status: schema.events.status, canManageEvent: schema.eventMembers.canManageEvent })
    .from(schema.eventMembers)
    .innerJoin(schema.events, eq(schema.events.id, schema.eventMembers.eventId))
    .where(eq(schema.eventMembers.userId, user.id));

  return (
    <main className="mx-auto max-w-4xl px-5 py-8">
      <header className="mb-8 flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-2xl font-bold"><Gift className="text-primary" /> Hi, {user.fullName.split(" ")[0]}</h1>
        <LogoutButton />
      </header>

      <section className="mb-8">
        <h2 className="mb-3 text-lg font-semibold">Your events</h2>
        {events.length === 0 ? (
          <p className="text-muted">No events yet — create one or join with an invitation code.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {events.map((e) => (
              <Link key={e.id} href={`/events/${e.id}`}>
                <Card className="flex items-center justify-between transition hover:border-primary">
                  <div>
                    <p className="font-medium">{e.name}</p>
                    <p className="text-sm text-muted">{e.canManageEvent ? "Organizer · " : ""}{e.status === "drawn" ? "Draw done" : "Collecting wishlists"}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted" />
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <Card><h2 className="mb-3 text-lg font-semibold">Create an event</h2><CreateEventForm /></Card>
        <Card><h2 className="mb-3 text-lg font-semibold">Join with a code</h2><JoinEventForm /></Card>
      </div>
    </main>
  );
}
