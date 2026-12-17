"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WishlistFields } from "@/components/wishlist-fields";
import { api } from "@/lib/client";

export function CreateEventForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [budget, setBudget] = useState("");
  const [urls, setUrls] = useState(["", "", ""]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const { event } = await api("/api/events", { body: { name, budget: budget || undefined, urls } });
      router.push(`/events/${event.id}`);
    } catch (e) { setErr((e as Error).message); setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div><Label htmlFor="en">Event name</Label><Input id="en" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Office Secret Santa 2026" /></div>
      <div><Label htmlFor="eb">Budget (optional)</Label><Input id="eb" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="₹1000" /></div>
      <p className="text-sm text-muted">You take part in the draw too — add your own three wishlist links.</p>
      <WishlistFields urls={urls} onChange={setUrls} />
      {err && <p role="alert" className="text-sm text-primary">{err}</p>}
      <Button className="w-full" disabled={busy}>{busy ? "Creating…" : "Create event"}</Button>
    </form>
  );
}

export function JoinEventForm({ initialCode = "" }: { initialCode?: string }) {
  const router = useRouter();
  const [code, setCode] = useState(initialCode);
  const [urls, setUrls] = useState(["", "", ""]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const { event } = await api("/api/events/join", { body: { code, urls } });
      router.push(`/events/${event.id}`);
    } catch (e) { setErr((e as Error).message); setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div><Label htmlFor="ic">Invitation code</Label><Input id="ic" required className="uppercase tracking-widest" value={code} onChange={(e) => setCode(e.target.value)} /></div>
      <WishlistFields urls={urls} onChange={setUrls} />
      {err && <p role="alert" className="text-sm text-primary">{err}</p>}
      <Button variant="green" className="w-full" disabled={busy}>{busy ? "Joining…" : "Join event"}</Button>
    </form>
  );
}
