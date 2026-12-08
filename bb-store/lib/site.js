// Public store details (safe in the browser). Values come from next.config.js at build time.
const n = Number(process.env.SITE_FREE_SHIP);
export const SITE = {
  name: "Bearded Bear TCG",
  email: process.env.SITE_CONTACT_EMAIL || "",
  phone: process.env.SITE_PHONE || "",
  hours: process.env.SITE_HOURS || "",
  freeShipMin: Number.isFinite(n) && n > 0 ? n : 0,
  pickup: !!process.env.SITE_PICKUP,
  pickupName: process.env.SITE_PICKUP_NAME || "",
  pickupAddress: process.env.SITE_PICKUP_ADDRESS || "",
  socials: [
    ["Instagram", process.env.SITE_INSTAGRAM],
    ["TikTok", process.env.SITE_TIKTOK],
    ["YouTube", process.env.SITE_YOUTUBE],
    ["Facebook", process.env.SITE_FACEBOOK],
  ].filter(([, u]) => u).map(([label, url]) => ({ label, url })),
};
export const POLICIES = [
  { slug: "shipping", label: "Shipping Policy" },
  { slug: "preorders", label: "Order & Pre-order Policy" },
  { slug: "returns", label: "Refund Policy" },
  { slug: "privacy", label: "Privacy Policy" },
  { slug: "terms", label: "Terms of Service" },
];
