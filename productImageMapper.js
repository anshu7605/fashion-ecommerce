const Q_MAIN = "auto=format&fit=crop&w=1200&h=1500&q=80";
const Q_ALT = "auto=format&fit=crop&w=1000&h=1200&q=80";

const make = (id, q = Q_MAIN) => `https://images.unsplash.com/photo-${id}?${q}`;

const IMAGE_BY_TYPE = {
  "t-shirt": [
    "1559582798-678dfc71ccd8",
    "1503341455253-b2e723bb3dbb",
    "1521572163474-6864f9cf17ab",
  ],
  shirt: [
    "1603252109303-2751441dd157",
    "1516257984-b1b4d707412e",
    "1596755094514-f87e34085b2c",
  ],
  hoodie: [
    "1618354691321-e851c56960d1",
    "1609873814058-a8928924184a",
    "1542291026-7eec264c27ff",
  ],
  jacket: [
    "1551028719-00167b16eac5",
    "1483985988355-763728e1935b",
    "1548883354-7622d03aca27",
  ],
  kurta: [
    "1734418038517-ffc3a6a6751f",
    "1727835523545-70ee992b5763",
    "1734418041662-ffd756053bb8",
  ],
  jeans: [
    "1541099649105-f69ad21f3246",
    "1602293589930-45aad59ba3ab",
    "1582552938357-32b906df40cb",
  ],
  dress: [
    "1524504388940-b1c1722c0e40",
    "1539008835657-9e6e7680c2c2",
    "1558769132-cb1aea458c5e",
  ],
  gown: [
    "1571513722275-4b41940f54b8",
    "1601762603339-fd61e28b698a",
    "1515886657613-9f3515b0c78f",
  ],
  top: [
    "1490481651871-ab68de25d43d",
    "1567401893414-76b7b1e5a7a5",
    "1532453288672-3a27e9be9efd",
  ],
  kurti: [
    "1745313452052-0e4e341f326c",
    "1708534246055-d7b149acb731",
    "1708534419572-6e6614a53ca1",
  ],
  saree: [
    "1727430228383-aa1fb59db8bf",
    "1692992193981-d3d92fabd9cb",
    "1615573678157-69c7fce87d54",
  ],
  frock: [
    "1632232963035-bc14755747c9",
    "1632337950445-ba446cb0e26f",
    "1518831959646-742c3a14ebf7",
  ],
  shorts: [
    "1519457431-44ccd64a579b",
    "1632337948784-35863f872dc8",
    "1560506840-ec148e82a604",
  ],
  watch: [
    "1523170335258-f5ed11844a49",
    "1612902457652-33aff0a641fa",
    "1539874754764-5a96559165b0",
  ],
  bag: [
    "1542291026-7eec264c27ff",
    "1591561954557-26941169b49e",
    "1507679799987-c73779587ccf",
  ],
  hat: [
    "1521369909029-2afed882baee",
    "1523275335684-37898b6baf30",
    "1469334031218-e382a71b716b",
  ],
  belt: [
    "1614252235316-8c857d38b5f4",
    "1479064555552-3ef4979f8908",
    "1537832816519-689ad163238b",
  ],
  sunglasses: [
    "1511499767150-a48a237f0083",
    "1511499767150-a48a237f0083",
    "1508296695146-257a814070b4",
  ],
  bracelet: [
    "1617038220319-276d3cfab638",
    "1569388330292-79cc1ec67270",
    "1589363358751-ab05797e5629",
  ],
};

const IMAGE_BY_CATEGORY = {
  men: ["1552252059-9d77e4059ad1", "1559582800-b7f6bf426431", "1574968699009-6426913fce69"],
  women: ["1515886657613-9f3515b0c78f", "1558769132-cb1aea458c5e", "1490481651871-ab68de25d43d"],
  kids: ["1622218286192-95f6a20083c7", "1631044237696-6b38064fbbf4", "1566454544259-f4b94c3d758c"],
  accessories: ["1492707892479-7bc8d5a4ee93", "1606760227091-3dd870d97f1d", "1569388330338-53ecda03dfa1"],
  sale: ["1441986300917-64674bd600d8", "1506152983158-b4a74a01c721", "1492707892479-7bc8d5a4ee93"],
};

function normalizeType(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/_/g, "-")
    .trim();
}

function hash(input) {
  const s = String(input || "");
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h >>> 0;
}

function getProductImages({ name, type, category, stableSeed }) {
  const normType = normalizeType(type) || normalizeType(name);
  const pool =
    IMAGE_BY_TYPE[normType] ||
    IMAGE_BY_TYPE[Object.keys(IMAGE_BY_TYPE).find((k) => normType.includes(k))] ||
    IMAGE_BY_CATEGORY[String(category || "").toLowerCase()] ||
    IMAGE_BY_CATEGORY.men;

  const idx = hash(`${stableSeed || name || ""}-${normType}-${category || ""}`) % pool.length;
  const selected = pool[idx];
  const images = [
    make(selected, Q_MAIN),
    make(selected, `${Q_MAIN}&sat=-5`),
    make(selected, `${Q_ALT}&fp-x=0.35&fp-y=0.5&crop=focalpoint`),
    make(selected, `${Q_ALT}&fp-x=0.65&fp-y=0.5&crop=focalpoint`),
  ];
  return { image: images[0], images };
}

module.exports = { getProductImages };

