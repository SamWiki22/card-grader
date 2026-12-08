// Bear's Whatnot shows: profile link, a "live now" switch (turns itself off), and upcoming shows.
// Stored in site_settings (supabase/sealed.sql). Server-only.
import { db } from "./catalog";

const KEY = "whatnot";
const EMPTY = { url: "", live: false, liveUntil: null, title: "", link: "", shows: [] };
export const WHATNOT_RE = /^https:\/\/((?:[a-z0-9-]+\.)*whatnot\.com|whatnot\.app\.link)(\/|$)/i;

export async function getWhatnot() {
  if (!db) return { ...EMPTY, ready: false };
  const { data, error } = await db.from("site_settings").select("value").eq("key", KEY).maybeSingle();
  if (error) return { ...EMPTY, ready: false }; // table not created yet
  return { ...EMPTY, ...(data?.value || {}), ready: true };
}

export async function saveWhatnot(value) {
  const { error } = await db.from("site_settings").upsert({ key: KEY, value, updated_at: new Date().toISOString() });
  if (error) throw Object.assign(new Error(/site_settings/.test(error.message) ? "Run supabase/sealed.sql in Supabase first (it adds the settings table)." : error.message), { status: 500 });
}

// What shoppers see: live only until it times out, and upcoming shows only.
export function publicLive(w, now = Date.now()) {
  const live = !!w.live && !!w.liveUntil && Date.parse(w.liveUntil) > now;
  const shows = (w.shows || [])
    .filter(s => Date.parse(s.at) > now - 60 * 60 * 1000) // keep a show listed for an hour after it starts
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
    .slice(0, 5)
    .map(s => ({ at: s.at, title: s.title || "", link: s.link || w.url || "" }));
  return { url: w.url || "", live, title: live ? w.title || "" : "", link: live ? w.link || w.url || "" : "", shows };
}

// Show times in the store's time zone, the same on the server and in the browser.
export const STORE_TZ = "America/Los_Angeles";
