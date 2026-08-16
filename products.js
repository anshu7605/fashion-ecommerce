import { applyUniqueImageSetsToProducts } from "./productImagePools";
import { buildRetailStyleName } from "./productNaming";

const CATEGORY_CONFIG = {
  men: {
    wear: ["casual", "winter", "summer", "party", "traditional"],
    types: ["t-shirt", "shirt", "hoodie", "jacket", "kurta", "jeans"],
    startsAt: 699,
  },
  women: {
    wear: ["casual", "winter", "summer", "party", "traditional"],
    types: ["dress", "gown", "top", "kurti", "jeans", "saree"],
    startsAt: 749,
  },
  kids: {
    wear: ["casual", "winter", "summer", "party", "traditional"],
    types: ["t-shirt", "frock", "hoodie", "shorts", "jeans", "dhoti kurta"],
    startsAt: 399,
  },
  accessories: {
    wear: [""],
    types: ["watch", "bag", "hat", "belt", "sunglasses", "bracelet"],
    startsAt: 299,
  },
};

/** 800 per main line → 3200, plus 120 sale = 3320+ products */
const COUNTS = { mainPerCategory: 800, sale: 120 };

const buildCategoryProducts = (category, startId, count) => {
  const config = CATEGORY_CONFIG[category];
  return Array.from({ length: count }, (_, index) => {
    const wear = config.wear[index % config.wear.length];
    const type = config.types[index % config.types.length];
    const id = startId + index;
    const price = config.startsAt + ((index % 24) * 75);
    const rating = Number((3.8 + ((index % 12) * 0.1)).toFixed(1));
    const sku = `MSN-${String(id).padStart(5, "0")}`;
    const name = buildRetailStyleName({ category, type, wear, id });

    return {
      id,
      name,
      sku,
      category,
      wear,
      type,
      price,
      rating,
      description: `${name}. In-house ${wear} line. Style code ${sku}.`,
    };
  });
};

const menProducts = buildCategoryProducts("men", 1, COUNTS.mainPerCategory);
const womenProducts = buildCategoryProducts(
  "women",
  1 + COUNTS.mainPerCategory,
  COUNTS.mainPerCategory
);
const kidsProducts = buildCategoryProducts(
  "kids",
  1 + 2 * COUNTS.mainPerCategory,
  COUNTS.mainPerCategory
);
const accessoriesProducts = buildCategoryProducts(
  "accessories",
  1 + 3 * COUNTS.mainPerCategory,
  COUNTS.mainPerCategory
);
const saleStart = 1 + 4 * COUNTS.mainPerCategory;
const saleProducts = buildCategoryProducts("accessories", saleStart, COUNTS.sale).map(
  (product) => {
    const sku = `MSN-${String(product.id).padStart(5, "0")}`;
    const name = buildRetailStyleName({ category: "sale", type: product.type, wear: product.wear, id: product.id });
    return {
      ...product,
      category: "sale",
      name,
      sku,
      description: `${name}. Limited sale. Style code ${sku}.`,
    };
  }
);

export const products = applyUniqueImageSetsToProducts([
  ...menProducts,
  ...womenProducts,
  ...kidsProducts,
  ...accessoriesProducts,
  ...saleProducts,
]);
