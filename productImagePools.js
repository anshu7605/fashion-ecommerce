/**
 * Product images: name + type + color drive *preferred* Unsplash picks; a large
 * master pool guarantees *unique* base photos per product.
 */
import { UNSPLASH_POOL_IDS } from "./unsplashPoolData.generated.js";
import { findRetailColorInName } from "./productNaming";

const q = "auto=format&fit=crop&w=1200&q=80";
const qSq = "auto=format&fit=crop&w=1000&h=1000&q=80";

const u = (id) => `https://images.unsplash.com/photo-${id}?${q}`;
const uSq = (id) => `https://images.unsplash.com/photo-${id}?${qSq}`;

const FALLBACK_ID = "1441986300917-64674bd600d8";

const dedupe = (arr) => [...new Set(arr)];

const repeatForPool = (arr, minLen) => {
  if (!arr.length) return [];
  const o = [];
  for (let i = 0; i < minLen; i += 1) o.push(arr[i % arr.length]);
  return o;
};

/** @param {string} rawUrl */
function normIdFromUnsplashUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const p = rawUrl.split("?")[0];
  const prem = p.match(/premium_photo-([^/]+)/);
  if (prem) return `+${prem[1]}`;
  const m = p.match(/photo-([^/]+)/);
  return m ? m[1] : null;
}

function fromUrlList(urls) {
  return dedupe(urls.map((x) => normIdFromUnsplashUrl(x) || x).filter(Boolean));
}

const WOMEN_CORE = [
  u("1515886657613-9f3515b0c78f"),
  u("1483985988355-763728e1935b"),
  u("1558769132-cb1aea458c5e"),
  u("1601762603339-fd61e28b698a"),
  u("1574015974293-817f0ebebb74"),
  u("1571513722275-4b41940f54b8"),
  u("1490481651871-ab68de25d43d"),
  u("1617922001439-4a2e6562f328"),
  u("1500917293891-ef795e70e1f6"),
  u("1567401893414-76b7b1e5a7a5"),
  u("1532453288672-3a27e9be9efd"),
  u("1513094735237-8f2714d57c13"),
  u("1554412933-514a83d2f3c8"),
  u("1506152983158-b4a74a01c721"),
  u("1618244972963-dbee1a7edc95"),
  u("1539008835657-9e6e7680c2c2"),
  u("1515886657613-4f3ce5c0d0d0"),
  u("1469334031218-e382a71b716b"),
  u("1496747611176-843222e1e57c"),
  u("1524504388940-b1c1722c0e40"),
  u("1539533018447-63fcce2678e0"),
  u("1445205170230-053b83016050"),
  u("1515378791036-0648a3a77b0c"),
];

const KIDS_CORE = [
  u("1622218286192-95f6a20083c7"),
  u("1631044237696-6b38064fbbf4"),
  u("1566454544259-f4b94c3d758c"),
  u("1632232963035-bc14755747c9"),
  u("1632337950445-ba446cb0e26f"),
  u("1632337948797-ba161d29532b"),
  u("1518831959646-742c3a14ebf7"),
  u("1560506840-ec148e82a604"),
  u("1611708314849-8bb91fe0fa56"),
  u("1519457431-44ccd64a579b"),
  u("1741992556912-3b2d62461e75"),
  u("1525507119028-ed4c629a60a3"),
  u("1670014541811-9b0ec280ed60"),
  u("1632337949070-1fdb69fe2159"),
  u("1632337948784-35863f872dc8"),
];

const ACC_CORE = [
  uSq("1492707892479-7bc8d5a4ee93"),
  uSq("1606760227091-3dd870d97f1d"),
  uSq("1569388330292-79cc1ec67270"),
  uSq("1589363358751-ab05797e5629"),
  uSq("1559563458-527698bf5295"),
  uSq("1612902457652-33aff0a641fa"),
  uSq("1576053139778-7e32f2ae3cfd"),
  uSq("1479064555552-3ef4979f8908"),
  uSq("1506169894395-36397e4aaee4"),
  uSq("1537832816519-689ad163238b"),
  uSq("1589363463135-e811e08d8ace"),
  uSq("1652766540048-de0a878a3266"),
  uSq("1569388330338-53ecda03dfa1"),
  uSq("1593821684772-6865bb9413a0"),
  uSq("1523275335684-37898b6baf30"),
  uSq("1520903920243-00d872a2d1c9"),
  uSq("1490114538075-5a1acf712ac6"),
  uSq("1526178748860-e37a0d1ee14b"),
];

const SALE_CORE = dedupe([
  u("1441986300917-64674bd600d8"),
  u("1489987707025-afc232f7ea0f"),
  u("1506152983158-b4a74a01c721"),
  u("1513094735237-8f2714d57c13"),
  u("1554412933-514a83d2f3c8"),
  u("1602810318383-e386cc2a3ccf"),
  u("1706883085307-40b73255769f"),
  u("1492707892479-7bc8d5a4ee93"),
  u("1506169894395-36397e4aaee4"),
]);

export const MEN_FASHION = [
  u("1559582800-b7f6bf426431"),
  u("1556452577-15f4ca79799b"),
  u("1552252059-9d77e4059ad1"),
  u("1581381685617-4dc270458aa6"),
  u("1571119816306-c0c00469dc2f"),
  u("1557684387-08927d28c72a"),
  u("1574968699009-6426913fce69"),
  u("1706883085307-40b73255769f"),
  u("1559582798-678dfc71ccd8"),
  u("1543960713-7538001f7c7d"),
  u("1523452617300-93ebbf63ed61"),
  u("1566409758159-5ed237e705c7"),
  u("1441984904996-e0b6ba687e04"),
  u("1602810318383-e386cc2a3ccf"),
  u("1479064555552-3ef4979f8908"),
  u("1618453292507-4959ece6429e"),
  u("1490114538077-0a7f8cb49891"),
  u("1593030761757-71fae45fa0e7"),
  u("1618453292484-6c490547839d"),
  u("1619603364937-8d7af41ef206"),
  u("1586897414933-79708324005e"),
  u("1609195994377-dbffba3a4eb4"),
  u("1505022610485-0249ba5b3675"),
  u("1491336477066-31156b5e4f35"),
  u("1617114919297-3c8ddb01f599"),
  u("1488161628813-04466f872be2"),
  u("1618886614638-80e3c103d31a"),
  u("1686434538688-f1e9030b4b07"),
  u("1519085360753-af0119f7cbe7"),
  u("1507679799987-c73779587ccf"),
  u("1617137984095-74e4e5e3613f"),
  u("1534030347209-467a5b0ad3e6"),
  u("1560250097-0b93528c311a"),
  u("1617127365659-c47fa864d8bc"),
  u("1453396450673-3fe83d2db2c4"),
  u("1546572797-e8c933a75a1f"),
  u("1625502709763-f5f3880c17ba"),
  u("1516257984-b1b4d707412e"),
  u("1521572163474-6864f9cf17ab"),
  u("1617137968427-85924c800a6c"),
  u("1618354691371-d3d0248a75c9"),
  u("1503341504253-dff4815485f1"),
  u("1503341457863-6ac8f1a0de46"),
  u("1617127365659-47aa48a1eda8"),
  u("1504196606672-aef2e9a7a5d5"),
  u("1552374196-1ab2a1c686e0"),
  u("1520975916090-3105956d38a7"),
  u("1512446816042-444dc62628e0"),
  u("1503342452485-86ff0a0f0f9e"),
  u("1492447166136-50c3889b869d"),
  u("1503342217502-0b0a15ec3d4a"),
];

export const WOMEN_FASHION = repeatForPool(WOMEN_CORE, 60);
export const KIDS_FASHION = repeatForPool(KIDS_CORE, 45);
export const ACC_FASHION = repeatForPool(ACC_CORE, 40);

export const SALE_FASHION = dedupe(
  SALE_CORE.map((s, i) => SALE_CORE[(i + 3) % SALE_CORE.length])
);

const SAREE_CORE = [
  u("1727430228383-aa1fb59db8bf"),
  u("1692992193981-d3d92fabd9cb"),
  u("1679006831648-7c9ea12e5807"),
  u("1617627143750-d86bc21e42bb"),
  u("1654764746225-e63f5e90facd"),
  u("1615573678157-69c7fce87d54"),
  u("1742287721821-ddf522b3f37b"),
  u("1585531977323-8d57bac2121b"),
  u("1758120221788-d576fa58f520"),
];

const KURTA_CORE = [
  u("1770359993283-a2c2f386584e"),
  u("1774437791807-362e58f09a2c"),
  u("1727835523545-70ee992b5763"),
  u("1734418038517-ffc3a6a6751f"),
  u("1734418040900-e964f84e8abb"),
  u("1727835523550-18478cacefa2"),
  u("1734418041662-ffd756053bb8"),
  u("1734418038940-2e5ee6a1b478"),
  u("1647689662423-7948c8523256"),
];

const KURTI_CORE = [
  u("1745313452052-0e4e341f326c"),
  u("1604436607823-d721dfe2df46"),
  u("1769063382706-8156b3b33eac"),
  u("1759840278381-bf7d5e332050"),
  u("1708534246055-d7b149acb731"),
  u("1759840278862-ef629e9b0f64"),
  u("1768803968262-320d4752966f"),
  u("1768033976371-0e4ef195dfa2"),
  u("1759840278471-462cf3fcebd3"),
  u("1708534419572-6e6614a53ca1"),
];

/** Denim / jeans (curated, matches real jeans queries on Unsplash). */
const JEANS_CORE = fromUrlList([
  "https://images.unsplash.com/photo-1602293589930-45aad59ba3ab",
  "https://images.unsplash.com/photo-1598554747436-c9293d6a588f",
  "https://images.unsplash.com/photo-1637069585336-827b298fe84a",
  "https://images.unsplash.com/photo-1631112230741-446762ee05ac",
  "https://images.unsplash.com/photo-1604176354204-9268737828e4",
  "https://images.unsplash.com/photo-1714729382668-7bc3bb261662",
  "https://images.unsplash.com/photo-1542272604-787c3835535d",
  "https://images.unsplash.com/photo-1582552938357-32b906df40cb",
  "https://images.unsplash.com/photo-1576995853123-5a10305d93c0",
  "https://images.unsplash.com/photo-1541099649105-f69ad21f3246",
  "https://images.unsplash.com/photo-1565084888279-aca607ecce0c",
  "https://images.unsplash.com/photo-1640336437338-5c36f7e1115f",
  "https://images.unsplash.com/photo-1475178626620-a4d074967452",
  "https://images.unsplash.com/photo-1721637286605-ae9be19d681f",
  "https://images.unsplash.com/photo-1529391409740-59f2cea08bc6",
  "https://plus.unsplash.com/premium_photo-1674828601362-afb73c907ebe",
  "https://plus.unsplash.com/premium_photo-1675877946243-bc3f83e65afe",
  "https://plus.unsplash.com/premium_photo-1674828600712-7d0caab39109",
  "https://plus.unsplash.com/premium_photo-1691367279313-71af7ba83f2d",
  "https://plus.unsplash.com/premium_photo-1673977134363-c86a9d5dcafa",
]);

const SAREE_DARK = [
  "1727430228383-aa1fb59db8bf",
  "1654764746225-e63f5e90facd",
  "1615573678157-69c7fce87d54",
  "1585531977323-8d57bac2121b",
  "1758120221788-d576fa58f520",
  "1617627143750-d86bc21e42bb",
];

const SAREE_IDS = fromUrlList(SAREE_CORE);
const KURTA_IDS = fromUrlList(KURTA_CORE);
const KURTI_IDS = fromUrlList(KURTI_CORE);
const MEN_IDS = fromUrlList(MEN_FASHION);
const WOMEN_IDS = fromUrlList(WOMEN_CORE);
const KIDS_IDS = fromUrlList(KIDS_CORE);
const ACC_IDS = fromUrlList(ACC_CORE);
const SALE_IDS = fromUrlList(SALE_FASHION);

const POOL_BY_CATEGORY = {
  men: MEN_IDS,
  women: WOMEN_IDS,
  kids: KIDS_IDS,
  accessories: ACC_IDS,
  sale: SALE_IDS,
};

/** "Dark" and "light" in product titles map to more fitting imagery when possible. */
const DARK_TONES = {
  Black: "dark",
  Charcoal: "dark",
  "Midnight Blue": "dark",
  Navy: "dark",
  Burgundy: "dark",
  Maroon: "red",
  Rust: "warm",
  "Forest Green": "green",
  Olive: "green",
};

const LIGHT_TONES = {
  "Off White": "light",
  Cream: "light",
  Ivory: "light",
  "Stone Grey": "neutral",
  Pebble: "neutral",
  "Dusty Rose": "rose",
  Khaki: "earth",
};

function toneKeyForColorName(colorName) {
  if (!colorName) return null;
  if (DARK_TONES[colorName]) return DARK_TONES[colorName];
  if (LIGHT_TONES[colorName]) return LIGHT_TONES[colorName];
  return "any";
}

const ITEM_PATTERNS = [
  { key: "dhoti", re: /dhoti/ },
  { key: "t-shirt", re: /t-?shirt/ },
  { key: "saree", re: /\b(saree|sari)\b/ },
  { key: "kurti", re: /kurti/ },
  { key: "kurta", re: /kurta/ },
  { key: "jeans", re: /jeans/ },
  { key: "gown", re: /gown/ },
  { key: "dress", re: /dress/ },
  { key: "frock", re: /frock/ },
  { key: "hoodie", re: /hoodie/ },
  { key: "jacket", re: /jacket/ },
  { key: "shorts", re: /shorts/ },
  { key: "watch", re: /watch/ },
  { key: "sunglasses", re: /sunglasses/ },
  { key: "bracelet", re: /bracelet/ },
  { key: "hat", re: /\bhat\b/ },
  { key: "belt", re: /belt/ },
  { key: "bag", re: /bag/ },
  { key: "top", re: /\btop\b/ },
  { key: "shirt", re: /shirt/ },
];

function matchItemKey(hay) {
  for (const { key, re } of ITEM_PATTERNS) {
    if (re.test(hay)) return key;
  }
  return null;
}

const GLOBAL_ID_UNIVERSE = dedupe([
  ...UNSPLASH_POOL_IDS,
  ...SAREE_IDS,
  ...KURTA_IDS,
  ...KURTI_IDS,
  ...JEANS_CORE,
  ...MEN_IDS,
  ...WOMEN_IDS,
  ...KIDS_IDS,
  ...ACC_IDS,
  ...SALE_IDS,
]);

const GLOBAL_ID_SET = new Set(GLOBAL_ID_UNIVERSE);

/**
 * @param {number} seed
 */
function shuffleDeterministic(arr, seed) {
  const x = [...arr];
  let s = seed >>> 0;
  for (let i = x.length - 1; i > 0; i -= 1) {
    s = (Math.imul(1103515245, s) + 12345) >>> 0;
    const j = s % (i + 1);
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
}

const GLOBAL_SPILL_ORDER = shuffleDeterministic([...GLOBAL_ID_UNIVERSE], 0x5f3759df);

/**
 * @param {object} p
 * @param {string} p.name
 * @param {string} p.type
 * @param {string} p.category
 * @param {string} [p.wear]
 */
function buildPreferenceIdList(p) {
  const hay = `${(p.name || "")} ${(p.type || "")}`.toLowerCase();
  const item = matchItemKey(hay) || (p.type || "").toLowerCase();
  const colorName = findRetailColorInName(p.name || "");
  const tone = colorName ? toneKeyForColorName(colorName) : null;
  const cat = p.category || "men";
  const out = [];

  if (item === "saree" && (tone === "dark" || colorName === "Black")) {
    out.push(...SAREE_DARK, ...SAREE_IDS);
  } else if (item === "saree" || /saree|sari/.test(hay)) {
    out.push(...SAREE_IDS);
  }

  if (item === "jeans" || hay.includes("jean")) {
    out.push(...JEANS_CORE);
  }

  if (item === "kurti" || /kurti/.test(hay)) {
    out.push(...KURTI_IDS);
  }

  if (item === "dhoti" || item === "kurta" || /kurta|dhoti/.test(hay)) {
    if (item !== "kurti") out.push(...KURTA_IDS);
  }

  if (item === "frock" && cat === "kids") {
    out.push(...KIDS_IDS);
  } else if (["gown", "dress", "frock", "top"].includes(String(item)) || (cat === "women" && String(item).match(/dress|gown/))) {
    out.push(...WOMEN_IDS);
  }

  if (["jacket", "hoodie", "t-shirt", "shirt", "shorts"].includes(String(item))) {
    if (cat === "men" || cat === "sale") out.push(...MEN_IDS);
    if (cat === "kids") out.push(...KIDS_IDS);
  }

  if (["watch", "bag", "hat", "belt", "sunglasses", "bracelet"].includes(String(item)) || /watch|bag|hat|belt|sunglasses|bracelet/.test(hay)) {
    out.push(...ACC_IDS);
  }

  if (cat === "kids" && (item || hay).match(/frock|kids|t-shirt|shorts/)) {
    out.push(...KIDS_IDS);
  }

  out.push(...(POOL_BY_CATEGORY[cat] || MEN_IDS));

  return dedupe(out.filter((id) => GLOBAL_ID_SET.has(id)));
}

const PHOTO_RE = /(?:photo-([^?#]+)|premium_photo-([^?#]+))/;

export function extractPhotoIdFromUrl(url) {
  if (!url || typeof url !== "string") return null;
  const m = url.match(PHOTO_RE);
  if (!m) return null;
  const seg = m[1] || m[2];
  if (url.includes("premium_photo")) return `+${seg}`;
  return seg;
}

/**
 * One Unsplash image per product; 4 variants use the same photo with different crops.
 * @param {string} photoId
 * @param {{ isAccessory?: boolean }} opts
 */
function buildCoherentProductImages(photoId, { isAccessory = false } = {}) {
  const pid = photoId || FALLBACK_ID;
  const base = (w, h, fpx, fpy) => {
    const baseUrl = String(pid).startsWith("+")
      ? `https://plus.unsplash.com/premium_photo-${String(pid).slice(1)}`
      : `https://images.unsplash.com/photo-${pid}`;
    return `${baseUrl}?auto=format&fit=crop&crop=focalpoint&w=${w}&h=${h}&fp-x=${fpx}&fp-y=${fpy}&q=86`;
  };
  if (isAccessory) {
    const w = 1000;
    const h = 1000;
    const front = base(w, h, 0.5, 0.5);
    const back = base(w, h, 0.67, 0.5);
    const side = base(w, h, 0.33, 0.5);
    const fabric = base(480, 480, 0.5, 0.5);
    return { main: front, all: [front, back, side, fabric] };
  }
  const w = 1200;
  const h = 1500;
  const front = base(w, h, 0.5, 0.48);
  const back = base(w, h, 0.7, 0.5);
  const side = base(w, h, 0.3, 0.5);
  const fabric = base(720, 720, 0.5, 0.52);
  return { main: front, all: [front, back, side, fabric] };
}

function isAccessoryContext(category, type) {
  if (category === "accessories") return true;
  if (category === "sale" && /watch|bag|belt|bracelet|sunglasses|hat/i.test(type || "")) return true;
  return false;
}

/**
 * Fills `image`, `images`, and `photoId` with **globally unique** Unsplash base ids.
 * @param {Array<object>} products
 * @returns {Array<object>}
 */
export function applyUniqueImageSetsToProducts(products) {
  const used = new Set();
  const sorted = [...products].sort((a, b) => a.id - b.id);

  return sorted.map((p) => {
    const pref = buildPreferenceIdList(p);
    let pick = null;
    for (const id of pref) {
      if (!used.has(id)) {
        pick = id;
        break;
      }
    }
    if (!pick) {
      for (const id of GLOBAL_SPILL_ORDER) {
        if (!used.has(id)) {
          pick = id;
          break;
        }
      }
    }
    if (!pick) {
      pick = GLOBAL_ID_UNIVERSE[0] || FALLBACK_ID;
    }
    used.add(pick);
    const { main, all } = buildCoherentProductImages(pick, { isAccessory: isAccessoryContext(p.category, p.type) });
    return { ...p, image: main, images: all, photoId: pick };
  });
}
