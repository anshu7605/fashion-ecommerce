require("dotenv").config();
const mongoose = require("mongoose");
const { connectMongo } = require("./mongo");
const { Product } = require("./models");
const { getProductImages } = require("./productImageMapper");

const CATEGORY_CONFIG = {
  men: {
    wear: ["casual", "winter", "summer", "party", "traditional"],
    types: ["t-shirt", "shirt", "hoodie", "jacket", "kurta", "jeans"],
    startsAt: 699,
    count: 80,
  },
  women: {
    wear: ["casual", "winter", "summer", "party", "traditional"],
    types: ["dress", "gown", "top", "kurti", "jeans", "saree"],
    startsAt: 749,
    count: 80,
  },
  kids: {
    wear: ["casual", "winter", "summer", "party", "traditional"],
    types: ["t-shirt", "frock", "hoodie", "shorts", "jeans", "dhoti kurta"],
    startsAt: 399,
    count: 80,
  },
  accessories: {
    wear: [""],
    types: ["watch", "bag", "hat", "belt", "sunglasses", "bracelet"],
    startsAt: 299,
    count: 80,
  },
  sale: {
    wear: [""],
    types: ["watch", "bag", "hat", "belt", "sunglasses", "bracelet"],
    startsAt: 199,
    count: 40,
  },
};

const buildProducts = () => {
  let serial = 1;
  const rows = [];

  Object.entries(CATEGORY_CONFIG).forEach(([category, config]) => {
    for (let i = 0; i < config.count; i += 1) {
      const wear = config.wear[i % config.wear.length];
      const type = config.types[i % config.types.length];
      const idNum = serial++;
      const id = `PRD${String(idNum).padStart(5, "0")}`;
      const sku = `MSN-${String(idNum).padStart(5, "0")}`;
      const price = config.startsAt + (i % 24) * 65;
      const rating = Number((3.8 + (i % 12) * 0.1).toFixed(1));
      const mappedImages = getProductImages({
        name: `Maison ${category} ${type} ${idNum}`,
        type,
        category,
        stableSeed: `${category}-${type}-${idNum}`,
      });

      rows.push({
        id,
        name: `Maison ${category} ${type} ${idNum}`,
        sku,
        category,
        wear,
        type,
        price,
        rating,
        description: `Maison ${category} ${type} collection item.`,
        image: mappedImages.image,
        images: mappedImages.images,
      });
    }
  });

  return rows;
};

async function seed() {
  await connectMongo();

  const now = Date.now();
  const products = buildProducts();

  const ops = products.map((p) => ({
    updateOne: {
      filter: { id: p.id },
      update: {
        $set: {
          ...p,
          updatedAt: now,
        },
        $setOnInsert: {
          createdAt: now,
        },
      },
      upsert: true,
    },
  }));

  const result = await Product.bulkWrite(ops, { ordered: false });
  // eslint-disable-next-line no-console
  console.log("Seed complete:", {
    totalPrepared: products.length,
    upserted: result.upsertedCount || 0,
    modified: result.modifiedCount || 0,
    matched: result.matchedCount || 0,
  });
}

seed()
  .then(async () => {
    await mongoose.disconnect();
    process.exit(0);
  })
  .catch(async (err) => {
    // eslint-disable-next-line no-console
    console.error("Product seed failed:", err?.message || err);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });

