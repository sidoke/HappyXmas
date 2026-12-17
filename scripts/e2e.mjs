const B = "http://localhost:3111";
class C {
  constructor() { this.cookie = ""; }
  async f(path, method = "GET", body) {
    const r = await fetch(B + path, { method, headers: { "Content-Type": "application/json", cookie: this.cookie }, body: body ? JSON.stringify(body) : undefined });
    const sc = r.headers.get("set-cookie"); if (sc) this.cookie = sc.split(";")[0];
    return { s: r.status, j: await r.json().catch(() => ({})) };
  }
}
const assert = (c, m) => { if (!c) { console.error("FAIL:", m); process.exit(1); } console.log("ok:", m); };
const urls = (n) => [1, 2, 3].map((i) => `https://shop.example/${n}/${i}`);
const names = ["Org Anna", "Bob Lee", "Cara Singh", "Dan Roy"];
const cs = names.map(() => new C());
for (let i = 0; i < 4; i++) { const r = await cs[i].f("/api/auth/register", "POST", { fullName: names[i], username: "user" + i, password: "password123" }); assert(r.s === 200, "register " + names[i]); }
assert((await new C().f("/api/events")).s === 401, "unauthenticated rejected");
const ev = await cs[0].f("/api/events", "POST", { name: "Test", urls: urls(0) });
assert(ev.s === 201, "create event"); const { id, inviteCode } = ev.j.event;
let d = await cs[0].f(`/api/events/${id}`);
assert(d.j.members.length === 1 && d.j.members[0].isOrganizer && d.j.members[0].hasWishlist, "organizer auto-registered as participant with wishlist");
assert((await cs[1].f("/api/events/join", "POST", { code: inviteCode, urls: ["x", "y", "z"] })).s === 400, "invalid urls rejected");
assert((await cs[1].f("/api/events/join", "POST", { code: "NOPE1234", urls: urls(1) })).s === 404, "bad code rejected");
assert((await cs[0].f(`/api/events/${id}/draw`, "POST")).s === 400, "draw refused with <3 participants");
for (let i = 1; i < 3; i++) assert((await cs[i].f("/api/events/join", "POST", { code: inviteCode, urls: urls(i) })).s === 201, "join " + names[i]);
assert((await cs[1].f(`/api/events/${id}/draw`, "POST")).s === 403, "non-organizer cannot draw");
assert((await cs[3].f(`/api/events/${id}`)).s === 404, "non-member cannot see event");
assert((await cs[1].f(`/api/events/${id}`)).j.event.inviteCode === undefined, "participant doesn't get invite code");
await cs[3].f("/api/events/join", "POST", { code: inviteCode, urls: urls(3) });
const [r1, r2] = await Promise.all([cs[0].f(`/api/events/${id}/draw`, "POST"), cs[0].f(`/api/events/${id}/draw`, "POST")]);
assert([r1.s, r2.s].sort().join() === "200,409", `concurrent draw: exactly one wins (${r1.s},${r2.s})`);
assert((await cs[0].f(`/api/events/${id}/draw`, "POST")).s === 409, "re-draw rejected");
assert((await cs[3].f("/api/events/join", "POST", { code: inviteCode, urls: urls(3) })).s < 500, "late join handled");
const got = [];
for (let i = 0; i < 4; i++) {
  const r = await cs[i].f(`/api/assignments/me?eventId=${id}`);
  assert(r.j.drawn && r.j.recipient.wishlistUrls.length === 3, `${names[i]} sees one recipient + 3 links`);
  assert(r.j.recipient.fullName !== names[i], `${names[i]} not self-assigned`);
  assert(Object.keys(r.j).sort().join() === "drawn,recipient", "response has no extra fields");
  got.push(r.j.recipient.fullName);
}
assert(new Set(got).size === 4, "all recipients unique: " + got.join(", "));
const dd = await cs[0].f(`/api/events/${id}`);
assert(!JSON.stringify(dd.j).includes("recipient") && !JSON.stringify(dd.j).includes("assign"), "event API (organizer) exposes no mapping");
assert((await cs[0].f(`/api/assignments/me?eventId=${id}&memberId=hack`)).j.recipient.fullName === got[0], "extra participant id param ignored");
console.log("ALL PASSED");
