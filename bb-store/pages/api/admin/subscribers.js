import { requireAdmin } from "../../../lib/auth";
import { db, selectAll } from "../../../lib/catalog";

// Admins: download newsletter signups as a CSV (opens in Excel / Google Sheets).
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  const { data, error } = await selectAll(() => db.from("subscribers").select("email,source,created_at").order("created_at").order("email"));
  if (error) return res.status(500).json({ error: /subscribers/.test(error.message) ? "Run supabase/sealed.sql in Supabase first." : error.message });
  const esc = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = ["email,source,signed_up", ...data.map(r => [r.email, r.source, r.created_at].map(esc).join(","))].join("\n");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="bearded-bear-newsletter-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(csv);
}
