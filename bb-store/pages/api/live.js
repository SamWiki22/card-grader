import { getWhatnot, publicLive } from "../../lib/live";

// Public: is Bear live on Whatnot right now, and what's coming up.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "public, s-maxage=20, stale-while-revalidate=60");
  try { res.json(publicLive(await getWhatnot())); }
  catch (e) { console.error(e); res.json(publicLive({})); }
}
