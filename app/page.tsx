import { redirect } from "next/navigation";
import { Gift, Lock, Shuffle } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { AuthForm } from "@/components/auth-form";
import { Card } from "@/components/ui/card";
import { Reveal } from "@/components/reveal";

export const dynamic = "force-dynamic";

export default async function Home() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <main className="mx-auto grid min-h-screen max-w-5xl items-center gap-10 px-5 py-12 md:grid-cols-2">
      <Reveal>
        <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
          <Gift className="h-4 w-4" /> Secret Santa
        </p>
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Draw names. Keep it secret.</h1>
        <p className="mt-4 text-lg text-muted">Create an event, share an invitation code, and let everyone — organizer included — find out privately who they are gifting.</p>
        <ul className="mt-6 space-y-3 text-sm">
          <li className="flex gap-3"><Shuffle className="h-5 w-5 shrink-0 text-accent" /> Fair random draw, nobody gets themselves.</li>
          <li className="flex gap-3"><Lock className="h-5 w-5 shrink-0 text-accent" /> Not even the organizer can see who has whom.</li>
          <li className="flex gap-3"><Gift className="h-5 w-5 shrink-0 text-accent" /> Everyone shares three wishlist links.</li>
        </ul>
      </Reveal>
      <Reveal delay={0.1}>
        <Card><AuthForm /></Card>
      </Reveal>
    </main>
  );
}
