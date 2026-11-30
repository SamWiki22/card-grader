// Server-only access to the shared bb-inventory Supabase tables.
// Only import this from getServerSideProps or /pages/api — never from a component.
import { createClient } from "@supabase/supabase-js";
import { GAMES, guessKind } from "./shared";
import { shippingConfig } from "./shipping";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

export const db = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;

// Supabase returns at most 1,000 rows per request; this pages through all of them.
// `build` returns a fresh query each time, e.g. () => db.from("items").select("id").order("id").
export async function selectAll(build, pageSize = 1000) {
  const out = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await build().range(from, from + pageSize - 1);
    if (error) return { data: null, error };
    out.push(...data);
    if (data.length < pageSize) return { data: out, error: null };
  }
}

const GAME_KEYWORDS = {
  pokemon: ["pokemon", "pokémon"], mtg: ["magic", "mtg"], onepiece: ["one piece"],
  dbs: ["dragon ball", "dragonball"], gundam: ["gundam"], unionarena: ["union arena"],
  riftbound: ["riftbound", "league of legends"],
};

// Public columns only: cost, owner, notes, sku and low_stock never leave the server.
const PUBLIC_COLUMNS = "id,type,game,name,set_name,condition,quantity,price,created_at,updated_at";
// Sealed details from supabase/sealed.sql. Until that's run, queries fall back to the base columns.
const SEALED_COLUMNS = ",product_type,preorder,release_date,max_per_order,market_price";
const missingColumn = e => e && (e.code === "42703" || e.code === "PGRST204" || /column/i.test(e.message || "") && /does not exist|could not find/i.test(e.message || ""));
async function withSealed(run, extra = SEALED_COLUMNS) {
  const r = await run(PUBLIC_COLUMNS + extra);
  return missingColumn(r.error) ? run(PUBLIC_COLUMNS) : r;
}
// Today's date in the store's time zone, so pre-orders flip to in stock on release morning.
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: process.env.STORE_TIMEZONE || "America/Los_Angeles" });

function inferGame(row) {
  if (row.game && GAMES.some(g => g.id === row.game)) return row.game;
  const text = `${row.set_name || ""} ${row.name || ""}`.toLowerCase();
  for (const [id, kws] of Object.entries(GAME_KEYWORDS)) if (kws.some(k => text.includes(k))) return id;
  return "other";
}

export function toProduct(row) {
  return {
    id: row.id,
    type: row.type,
    category: row.type === "single" ? "singles" : "sealed",
    game: inferGame(row),
    name: row.name || "Untitled",
    set: row.set_name || "",
    condition: row.condition || "",
    stock: Math.max(0, row.quantity || 0),
    price: Number(row.price) || 0,
    createdAt: row.created_at || null,
    // Changes when a photo is replaced (e.g. rotated), so browsers fetch the new one.
    v: row.updated_at ? new Date(row.updated_at).getTime() : 0,
    ...sealedFields(row),
  };
}

function sealedFields(row) {
  if (row.type === "single") return { kind: "", preorder: false, releaseDate: "", limit: 0, market: 0, cap: Math.max(0, row.quantity || 0) };
  const releaseDate = /^\d{4}-\d{2}-\d{2}/.test(row.release_date || "") ? String(row.release_date).slice(0, 10) : "";
  const limit = Math.max(0, Math.round(Number(row.max_per_order) || 0));
  const stock = Math.max(0, row.quantity || 0);
  return {
    kind: row.product_type || guessKind(row.name, row.type),
    // A pre-order turns into a normal in-stock listing on its release date.
    preorder: !!row.preorder && (!releaseDate || releaseDate > today()),
    releaseDate,
    limit,
    // Most one shopper can put in a cart.
    cap: limit ? Math.min(stock, limit) : stock,
    // "Market price" shown crossed out next to ours, only when ours is lower.
    market: Number(row.market_price) > Number(row.price) ? Math.round(Number(row.market_price) * 100) / 100 : 0,
    ...(row.description ? { description: String(row.description) } : {}),
  };
}


// Everything that's in stock and has a price is for sale.
export async function listProducts() {
  if (!db) return [];
  // selectAll pages past Supabase's 1,000-row limit, so big bulk inventories all show.
  const { data, error } = await withSealed(cols => selectAll(() => db
    .from("items")
    .select(cols)
    .gt("quantity", 0)
    .gt("price", 0)
    .order("created_at", { ascending: false })
    .order("id")));
  if (error) throw error;
  return data.map(toProduct);
}

export async function getProduct(id) {
  if (!db) return null;
  const { data, error } = await withSealed(cols => db.from("items").select(cols).eq("id", id).maybeSingle(), SEALED_COLUMNS + ",description");
  if (error) throw error;
  return data ? toProduct(data) : null;
}

export async function getProductsByIds(ids) {
  if (!db || !ids.length) return [];
  const { data, error } = await withSealed(cols => db.from("items").select(cols).in("id", ids));
  if (error) throw error;
  return data.map(toProduct);
}

export function shopInfo() {
  return {
    configured: !!db,
    checkoutEnabled: !!process.env.STRIPE_SECRET_KEY,
    contactEmail: process.env.CONTACT_EMAIL || "",
    instagramUrl: process.env.INSTAGRAM_URL || "",
    freeShippingMin: shippingConfig().freeMinCents / 100,
    shipping: shippingConfig(),
  };
}
