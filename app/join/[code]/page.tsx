import { Card } from "@/components/ui/card";
import { AuthForm } from "@/components/auth-form";
import { JoinEventForm } from "@/components/event-forms";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function JoinPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const user = await getCurrentUser();
  return (
    <main className="mx-auto max-w-md px-5 py-12">
      <h1 className="mb-2 text-2xl font-bold">You&apos;re invited to a Secret Santa 🎅</h1>
      <p className="mb-6 text-muted">{user ? `Joining as ${user.fullName}. Add your three wishlist links to take part.` : "Create an account or log in first, then add your wishlist links."}</p>
      <Card>{user ? <JoinEventForm initialCode={code.toUpperCase()} /> : <AuthForm next={`/join/${code}`} />}</Card>
    </main>
  );
}
