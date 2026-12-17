"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, Copy, ExternalLink, Gift, PartyPopper, Shuffle, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { WishlistFields } from "@/components/wishlist-fields";
import { api } from "@/lib/client";

type EventData = {
  event: { id: string; name: string; budget: string | null; status: "open" | "drawn"; inviteCode?: string };
  me: { canManageEvent: boolean; wishlist: string[] };
  members: { fullName: string; isOrganizer: boolean; hasWishlist: boolean }[];
};
type Assignment = { drawn: boolean; recipient?: { fullName: string; wishlistUrls: string[] } };

export function EventView({ eventId }: { eventId: string }) {
  const [data, setData] = useState<EventData | null>(null);
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [urls, setUrls] = useState(["", "", ""]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    try {
      const d = await api<EventData>(`/api/events/${eventId}`);
      setData(d);
      setUrls(d.me.wishlist);
      if (d.event.status === "drawn") setAssignment(await api<Assignment>(`/api/assignments/me?eventId=${eventId}`));
    } catch (e) { setErr((e as Error).message); }
  }, [eventId]);

  useEffect(() => { load(); }, [load]);

  async function saveWishlist(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setMsg("");
    try { await api(`/api/events/${eventId}/wishlist`, { method: "PUT", body: { urls } }); setMsg("Wishlist saved"); load(); }
    catch (e) { setErr((e as Error).message); }
  }

  async function runDraw() {
    if (!confirm("Run the draw now? This can only be done once and cannot be undone.")) return;
    setBusy(true); setErr("");
    try { await api(`/api/events/${eventId}/draw`, { method: "POST", body: {} }); await load(); }
    catch (e) { setErr((e as Error).message); }
    finally { setBusy(false); }
  }

  if (!data) return <main className="p-8 text-muted">{err || "Loading…"}</main>;
  const { event, me, members } = data;
  const joinUrl = event.inviteCode && typeof window !== "undefined" ? `${window.location.origin}/join/${event.inviteCode}` : "";
  const ready = members.every((m) => m.hasWishlist) && members.length >= 3;

  return (
    <main className="mx-auto max-w-3xl px-5 py-8">
      <Link href="/dashboard" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Dashboard</Link>
      <h1 className="text-3xl font-bold">{event.name}</h1>
      {event.budget && <p className="text-muted">Budget: {event.budget}</p>}
      {err && <p role="alert" className="mt-3 text-sm text-primary">{err}</p>}

      <AnimatePresence>
        {assignment?.drawn && assignment.recipient && (
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="mt-6">
            <Card className="border-primary/40 bg-primary/5">
              <p className="flex items-center gap-2 text-sm font-medium text-primary"><PartyPopper className="h-4 w-4" /> You are Secret Santa for</p>
              <p className="mt-1 text-3xl font-bold">{assignment.recipient.fullName}</p>
              <ul className="mt-4 space-y-2">
                {assignment.recipient.wishlistUrls.map((u, i) => (
                  <li key={i}><a href={u} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-2 break-all text-sm text-accent underline"><ExternalLink className="h-4 w-4 shrink-0" /> {u}</a></li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-muted">Keep it secret — only you can see this.</p>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {me.canManageEvent && event.status === "open" && (
        <Card className="mt-6">
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><Users className="h-4 w-4" /> Invite & draw</h2>
          <p className="text-sm text-muted">Share this code or link. No emails are sent.</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <code className="rounded bg-black/5 px-3 py-1.5 text-lg font-bold tracking-widest">{event.inviteCode}</code>
            <Button variant="outline" onClick={async () => { await navigator.clipboard.writeText(joinUrl); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} Copy invite link
            </Button>
          </div>
          <div className="mt-4 border-t border-border pt-4">
            <Button onClick={runDraw} disabled={!ready || busy}><Shuffle className="h-4 w-4" /> {busy ? "Drawing…" : "Run the draw"}</Button>
            {!ready && <p className="mt-2 text-sm text-muted">Needs at least 3 participants, each with three wishlist links.</p>}
          </div>
        </Card>
      )}

      <Card className="mt-6">
        <h2 className="mb-3 font-semibold">Participants ({members.length})</h2>
        <ul className="divide-y divide-border text-sm">
          {members.map((m, i) => (
            <li key={i} className="flex items-center justify-between py-2">
              <span>{m.fullName}{m.isOrganizer && <span className="ml-2 rounded-full bg-accent/10 px-2 py-0.5 text-xs text-accent">Organizer</span>}</span>
              <span className={m.hasWishlist ? "text-accent" : "text-muted"}>{m.hasWishlist ? "Wishlist ready" : "Waiting"}</span>
            </li>
          ))}
        </ul>
      </Card>

      {event.status === "open" && (
        <Card className="mt-6">
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><Gift className="h-4 w-4" /> Your wishlist links</h2>
          <form onSubmit={saveWishlist} className="space-y-3">
            <WishlistFields urls={urls} onChange={setUrls} />
            {msg && <p className="text-sm text-accent">{msg}</p>}
            <Button variant="green">Save wishlist</Button>
          </form>
        </Card>
      )}
    </main>
  );
}
