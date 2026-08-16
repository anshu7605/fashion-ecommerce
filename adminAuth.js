const jwt = require("jsonwebtoken");

function adminLogin(id, password) {
  const expectedId = process.env.ADMIN_ID || "anshu";
  const expectedPassword = process.env.ADMIN_PASSWORD || "123456";
  if (id !== expectedId || password !== expectedPassword) return null;

  const secret = process.env.ADMIN_JWT_SECRET || "dev-secret";
  const token = jwt.sign({ role: "admin", id }, secret, { expiresIn: "7d" });
  return token;
}

function requireAdmin(req, res, next) {
  const auth = String(req.headers.authorization || "");
  const token = auth.startsWith("Bearer ") ? auth.slice("Bearer ".length) : "";
  if (!token) return res.status(401).json({ error: "Missing admin token" });

  const secret = process.env.ADMIN_JWT_SECRET || "dev-secret";
  try {
    const decoded = jwt.verify(token, secret);
    if (decoded?.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    req.admin = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid admin token" });
  }
}

module.exports = { adminLogin, requireAdmin };

