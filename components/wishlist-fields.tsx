"use client";
import { Gift } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function WishlistFields({ urls, onChange }: { urls: string[]; onChange: (u: string[]) => void }) {
  return (
    <div className="space-y-3">
      {urls.map((u, i) => (
        <div key={i}>
          <Label htmlFor={`wl${i}`}>
            <Gift className="mr-1 inline h-3.5 w-3.5" /> Wishlist link {i + 1}
          </Label>
          <Input id={`wl${i}`} type="url" required placeholder="https://..." value={u} onChange={(e) => onChange(urls.map((x, j) => (j === i ? e.target.value : x)))} />
        </div>
      ))}
    </div>
  );
}
