"use client";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/client";

export function LogoutButton() {
  const router = useRouter();
  return (
    <Button variant="ghost" onClick={async () => { await api("/api/auth/logout", { method: "POST", body: {} }); router.push("/"); router.refresh(); }}>
      <LogOut className="h-4 w-4" /> Log out
    </Button>
  );
}
