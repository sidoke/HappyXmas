"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/client";

export function AuthForm({ next = "/dashboard" }: { next?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [f, setF] = useState({ fullName: "", username: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      await api(`/api/auth/${mode}`, { body: f });
      router.push(next);
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-black/5 p-1 text-sm">
        {(["register", "login"] as const).map((m) => (
          <button type="button" key={m} onClick={() => setMode(m)} className={`rounded-md py-1.5 font-medium ${mode === m ? "bg-white shadow-sm" : "text-muted"}`}>
            {m === "register" ? "Create account" : "Log in"}
          </button>
        ))}
      </div>
      {mode === "register" && (
        <div>
          <Label htmlFor="fn">Full name</Label>
          <Input id="fn" required value={f.fullName} onChange={(e) => setF({ ...f, fullName: e.target.value })} placeholder="As your friends know you" />
        </div>
      )}
      <div>
        <Label htmlFor="un">Username</Label>
        <Input id="un" required autoComplete="username" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} />
      </div>
      <div>
        <Label htmlFor="pw">Password</Label>
        <Input id="pw" type="password" required minLength={mode === "register" ? 8 : 1} autoComplete={mode === "login" ? "current-password" : "new-password"} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
      </div>
      {err && <p role="alert" className="text-sm text-primary">{err}</p>}
      <Button className="w-full" disabled={busy}>{busy ? "Please wait…" : mode === "register" ? "Create account" : "Log in"}</Button>
    </form>
  );
}
