import { requireStaff } from "../../../lib/auth";
import { getWhatnot, saveWhatnot, WHATNOT_RE } from "../../../lib/live";

const clean = (v, n = 120) => String(v || "").trim().slice(0, n);
const okLink = v => { const s = clean(v, 300); return !s || WHATNOT_RE.test(s) ? s : null; };

// Staff: set the Whatnot link, go live / end live, and manage upcoming shows.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const staff = await requireStaff(req, res);
  if (!staff) return;
  const w = await getWhatnot();
  if (req.method === "GET") return res.json(w);
  if (req.method !== "POST") return res.status(405).end();
  if (!w.ready) return res.status(500).json({ error: "Run supabase/sealed.sql in Supabase first (it adds the settings table)." });

  const b = req.body || {};
  const { ready, ...next } = w;
  const bad = () => res.status(400).json({ error: "Use a Whatnot link, like https://www.whatnot.com/user/yourname" });
  switch (b.action) {
    case "set-url": {
      const url = okLink(b.url);
      if (url === null) return bad();
      next.url = url;
      break;
    }
    case "go-live": {
      const link = okLink(b.link);
      if (link === null) return bad();
      if (!next.url && !link) return res.status(400).json({ error: "Add your Whatnot profile link first." });
      const hours = Math.min(12, Math.max(1, Number(b.hours) || 4));
      Object.assign(next, { live: true, liveUntil: new Date(Date.now() + hours * 3600e3).toISOString(), title: clean(b.title), link, by: staff.email || "" });
      break;
    }
    case "end-live":
      Object.assign(next, { live: false, liveUntil: null });
      break;
    case "add-show": {
      const at = Date.parse(b.at);
      if (!at || at < Date.now() - 3600e3) return res.status(400).json({ error: "Pick a date and time that hasn't passed." });
      const link = okLink(b.link);
      if (link === null) return bad();
      next.shows = [...(next.shows || []).filter(s => Date.parse(s.at) > Date.now() - 24 * 3600e3), { at: new Date(at).toISOString(), title: clean(b.title) || "Live on Whatnot", link }]
        .sort((x, y) => Date.parse(x.at) - Date.parse(y.at)).slice(0, 30);
      break;
    }
    case "remove-show":
      next.shows = (next.shows || []).filter(s => s.at !== b.at);
      break;
    default:
      return res.status(400).json({ error: "Unknown action." });
  }
  try { await saveWhatnot(next); } catch (e) { return res.status(e.status || 500).json({ error: e.message }); }
  res.json({ ...next, ready: true });
}
