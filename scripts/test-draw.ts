import { randomDerangement } from "../lib/draw";

for (const n of [2, 3, 4, 5, 10, 50]) {
  for (let t = 0; t < 2000; t++) {
    const ids = Array.from({ length: n }, (_, i) => `m${i}`);
    const m = randomDerangement(ids);
    const recips = [...m.values()];
    if (m.size !== n) throw new Error("size");
    if (new Set(recips).size !== n) throw new Error("duplicate recipient");
    for (const [g, r] of m) if (g === r) throw new Error("self assignment");
    if (!ids.every((i) => m.has(i) && recips.includes(i))) throw new Error("coverage");
  }
}
console.log("derangement OK");
