// Bundled category fallback photos (verified HTTP 200) and inline SVG culinary artwork generator.

export const DEFAULT_VERIFIED_FOOD_IMAGE =
  "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=85";

export const CATEGORY_FALLBACK_IMAGES = {
  biriyani:
    "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=85",
  "meals-rice-bowls":
    "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=85",
  "breakfast-tiffin":
    "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=85",
  "grilled-tandoor":
    "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=900&q=85",
  "curries-gravies":
    "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=85",
  "artisanal-pastas":
    "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=85",
  "fresh-sushi-asian":
    "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=85",
  "wood-fired-pizzas":
    "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85",
  "gourmet-burgers":
    "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85",
  "snacks-starters":
    "https://images.unsplash.com/photo-1534080564583-6be75777b70a?auto=format&fit=crop&w=900&q=85",
  "decadent-desserts":
    "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=85",
  beverages:
    "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=85",
  "healthy-bowls":
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85",
};

// Known dead external photo IDs from older seed revisions
const DEAD_PHOTO_FRAGMENTS = [
  "photo-1589302168068-964664d93cb0",
  "photo-1626777553635-be342a14d30b",
  "photo-1631515243349-e0cb75bfceb1",
];

function slugify(value = "") {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function getCategoryFallbackImage(category = "") {
  const slug = slugify(category);
  return CATEGORY_FALLBACK_IMAGES[slug] || DEFAULT_VERIFIED_FOOD_IMAGE;
}

export function sanitizeImageUrl(url, category = "") {
  const trimmed = typeof url === "string" ? url.trim() : "";
  if (!trimmed) return getCategoryFallbackImage(category);
  if (DEAD_PHOTO_FRAGMENTS.some((frag) => trimmed.includes(frag))) {
    return getCategoryFallbackImage(category);
  }
  return trimmed;
}

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Local inline SVG fallback guaranteed to render offline without any network request
export function createCulinarySvgFallback(title = "BiteBeam", category = "Culinary") {
  const safeTitle = escapeXml(String(title).slice(0, 34));
  const safeCategory = escapeXml(String(category || "Chef Selection").toUpperCase());

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
    <defs>
      <radialGradient id="bg" cx="50%" cy="42%" r="70%">
        <stop offset="0%" stop-color="#221E16"/>
        <stop offset="60%" stop-color="#14161B"/>
        <stop offset="100%" stop-color="#0B0C0E"/>
      </radialGradient>
      <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#E7C986"/>
        <stop offset="100%" stop-color="#B88E44"/>
      </linearGradient>
    </defs>
    <rect width="800" height="520" fill="url(#bg)"/>
    <circle cx="400" cy="215" r="108" fill="none" stroke="url(#gold)" stroke-width="2" stroke-opacity="0.45"/>
    <circle cx="400" cy="215" r="88" fill="#181B22" stroke="url(#gold)" stroke-width="1.5" stroke-opacity="0.65"/>
    <path d="M368 232h64c0 18-14 30-32 30s-32-12-32-30zm-10-10h84c0-18-19-32-42-32s-42 14-42 32zm42-42a7 7 0 1 0 0-14 7 7 0 0 0 0 14z" fill="url(#gold)"/>
    <text x="400" y="365" text-anchor="middle" font-family="Georgia, serif" font-size="28" font-weight="700" fill="#F5F2EB">${safeTitle}</text>
    <text x="400" y="398" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" letter-spacing="3" fill="#C8A15A">${safeCategory}</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
