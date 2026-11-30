/** @type {import('next').NextConfig} */
const e = process.env;
// Public store details baked into the pages (header bar, footer, policy pages).
// Set in Vercel → Settings → Environment Variables, then redeploy. Defaults match lib/shipping.js.
module.exports = {
  reactStrictMode: true,
  env: {
    SITE_CONTACT_EMAIL: e.CONTACT_EMAIL || "",
    SITE_PHONE: e.CONTACT_PHONE || "",
    SITE_HOURS: e.SUPPORT_HOURS || "",
    SITE_INSTAGRAM: e.INSTAGRAM_URL || "",
    SITE_FACEBOOK: e.FACEBOOK_URL || "",
    SITE_TIKTOK: e.TIKTOK_URL || "",
    SITE_YOUTUBE: e.YOUTUBE_URL || "",
    SITE_FREE_SHIP: e.FREE_SHIPPING_MIN === undefined || e.FREE_SHIPPING_MIN === "" ? "75" : String(e.FREE_SHIPPING_MIN),
    SITE_PICKUP: e.LOCAL_PICKUP === "false" ? "" : "1",
    SITE_PICKUP_NAME: e.PICKUP_LOCATION || "Toyland Marketplace, Booth 11, Ontario",
    SITE_PICKUP_ADDRESS: e.PICKUP_ADDRESS || "2401 S Vineyard Ave, Unit B, Ontario, CA 91761",
  },
};
