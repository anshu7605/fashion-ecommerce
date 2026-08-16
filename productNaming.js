
const BRANDS = [
  "Maison",
  "Bewakoof",
  "Atlas Row",
  "Northline",
  "Studio Verge",
  "River & Rail",
  "The Label Edit",
  "Copper & Clay",
];

const COLLECTIONS = [
  { name: "Heavy Duty", version: (id) => `${(id % 3) + 1}.0` },
  { name: "Studio Line", version: (id) => `${((id * 2) % 4) + 1}.${id % 10}` },
  { name: "Essential Edit", version: (id) => `1.${id % 10}` },
  { name: "Signature", version: (id) => `${(id % 5) + 1}.0` },
  { name: "Street Lab", version: (id) => `2.${(id % 7) + 1}` },
  { name: "Luxe Air", version: (id) => `1.${(id % 9)}` },
  { name: "Heritage", version: (id) => `3.${id % 10}` },
  { name: "Monsoon Edit", version: (id) => `1.${(id % 6)}` },
];

/** @type {readonly string[]} Used in titles and to align imagery with the named color. */
export const RETAIL_COLOR_NAMES = [
  "Black",
  "Navy",
  "Off White",
  "Charcoal",
  "Olive",
  "Maroon",
  "Cream",
  "Forest Green",
  "Rust",
  "Stone Grey",
  "Dusty Rose",
  "Ivory",
  "Midnight Blue",
  "Khaki",
  "Burgundy",
  "Pebble",
];

const COLORS = RETAIL_COLOR_NAMES;

/**
 * @param {string} name - full retail title
 * @returns {string | null} First matching color token (longer tokens win, e.g. "Off White" before "White")
 */
export function findRetailColorInName(name) {
  if (!name) return null;
  const lower = name.toLowerCase();
  const sorted = [...RETAIL_COLOR_NAMES].sort((a, b) => b.length - a.length);
  for (const c of sorted) {
    if (lower.includes(c.toLowerCase())) return c;
  }
  return null;
}

const FITS = ["Oversized", "Slim", "Regular Fit", "Relaxed", "Tailored", "Boxy", "Tapered"];

const FINISHES = [
  "Acid Wash",
  "Garment Dyed",
  "Brushed Fleece",
  "Pima Cotton",
  "Ribbed Knit",
  "Slub Weave",
  "Melange",
  "Peached",
  "Compact Knit",
  "Mercerized",
  "Linen Blend",
  "Denim Rinse",
];

const MATERIALS_ACC = [
  "Leather",
  "Vegan Leather",
  "Stainless Steel",
  "Woven Nylon",
  "Canvas",
  "Gold-plated",
  "Silver-tone",
  "Braided",
  "Suede",
];

function titleCaseType(raw) {
  return raw
    .split(/[\s-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

/**
 * @param {object} p
 * @param {string} p.category - men | women | kids | accessories | sale
 * @param {string} p.type - product type slug
 * @param {string} p.wear - wear line
 * @param {number} p.id
 */
export function buildRetailStyleName(p) {
  const { category, type, id } = p;
  const typeTitle = titleCaseType(type);
  const brand = BRANDS[id % BRANDS.length];
  const col = COLLECTIONS[(id * 3 + 11) % COLLECTIONS.length];
  const collection = col.name;
  const version = col.version(id);
  const color = COLORS[(id * 5 + 7) % COLORS.length];
  const finish = FINISHES[(id * 11 + 13) % FINISHES.length];
  const fit = FITS[(id * 7 + 17) % FITS.length];

  let gender = "Unisex";
  if (category === "men") gender = "Men";
  else if (category === "women") gender = "Women";
  else if (category === "kids") gender = id % 2 === 0 ? "Boys" : "Girls";
  else if (category === "accessories") gender = "Unisex";
  else if (category === "sale") gender = id % 2 === 0 ? "Men" : "Women";

  const saleTag = category === "sale" ? "Sale " : "";
  const accByType = /watch|bag|belt|bracelet|sunglasses|hat/i.test(type);

  if (category === "accessories" || (category === "sale" && accByType)) {
    const mat = MATERIALS_ACC[(id * 13) % MATERIALS_ACC.length];
    return `${brand} ${saleTag}${collection} ${version} ${gender} ${color} ${mat} ${typeTitle}`
      .replace(/\s+/g, " ")
      .trim();
  }

  if (category === "kids") {
    return `${brand} ${collection} ${version} ${gender} ${color} ${fit} ${finish} ${typeTitle}`
      .replace(/\s+/g, " ")
      .trim();
  }

  return `${brand} ${saleTag}${collection} ${version} ${gender} ${color} ${fit} ${finish} ${typeTitle}`
    .replace(/\s+/g, " ")
    .trim();
}
