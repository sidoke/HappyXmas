import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { EventView } from "@/components/event-view";

export const dynamic = "force-dynamic";

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  const { id } = await params;
  return <EventView eventId={id} />;
}
