import { db } from "../../lib/catalog";

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;

// Footer newsletter signup. Saving the same email twice is fine (no error, no duplicate).
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const email = String(req.body?.email || "").trim().toLowerCase();
  if (req.body?.hp) return res.json({ ok: true }); // bot filled the hidden field
  if (!EMAIL.test(email)) return res.status(400).json({ error: "Enter a valid email address." });
  if (!db) return res.status(503).json({ error: "Signups aren’t open yet." });
  const { error } = await db.from("subscribers").upsert({ email, source: "footer" }, { onConflict: "email", ignoreDuplicates: true });
  if (error) { console.error(error); return res.status(500).json({ error: "Couldn’t sign you up right now. Try again later." }); }
  res.json({ ok: true });
}
