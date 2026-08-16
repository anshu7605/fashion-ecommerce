const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
require("dotenv").config();
const http = require("http");
const { Server } = require("socket.io");
const { now, id } = require("./db");
const { connectMongo } = require("./mongo");
const {
  User,
  Address,
  Order,
  Wallet,
  SupportTicket,
  OtpSession,
  Product,
  WalletTransaction,
  BankRefund,
  AdminDetail,
  AdminAudit,
} = require("./models");
const { adminLogin, requireAdmin } = require("./adminAuth");
const { getProductImages } = require("./productImageMapper");
const {
  signupSchema,
  loginSchema,
  addressSchema,
  createOrderSchema,
  walletAddSchema,
  supportTicketSchema,
  sendOtpSchema,
  verifyOtpSchema,
  resetPasswordSchema,
} = require("./validation");
const {
  isRazorpayConfigured,
  createOrder: createRazorpayOrder,
  verifySignature: verifyRazorpaySignature,
} = require("./razorpayService");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST", "PATCH", "DELETE"] },
});

const emit = (event, payload) => {
  io.emit(event, payload);
};

const trackOrderEvent = async (order, status, actor = "system") => {
  if (!order) return;
  const event = {
    status,
    at: now(),
    by: actor,
  };
  await Order.updateOne(
    { id: order.id },
    { $set: { updatedAt: event.at }, $push: { timeline: event } }
  );
};

const writeAdminAudit = async (adminId, action, meta = {}) => {
  await AdminAudit.create({
    id: id("AUD"),
    adminId,
    action,
    meta,
    createdAt: now(),
  });
};

const applyRefundCredits = async (order, actor = "admin") => {
  if (!order || Number(order.total || 0) <= 0) return;
  const amount = Number(order.total || 0);
  const userEmail = String(order.userEmail || "").toLowerCase();
  if (!userEmail) return;

  await Wallet.findOneAndUpdate(
    { userEmail },
    { $inc: { balance: amount }, $set: { updatedAt: now() } },
    { upsert: true, new: true }
  );
  await WalletTransaction.create({
    id: id("WTX"),
    userEmail,
    orderId: order.id,
    amount,
    reason: `Refund for order ${order.id}`,
    createdAt: now(),
  });
  await BankRefund.create({
    id: id("BNK"),
    userEmail,
    orderId: order.id,
    amount,
    bankName: order.bank || "N/A",
    paymentMethod: order.paymentMethod || "",
    status: "processed",
    createdAt: now(),
  });
  emit("wallet:updated", { userEmail, amount });
  emit("refunds:processed", { orderId: order.id, amount, actor });
};

const OTP_TTL_MS = 5 * 60 * 1000;
const REQUIRE_OTP = process.env.REQUIRE_OTP === "true";

const normalizePhone = (phoneRaw) => {
  const raw = String(phoneRaw || "").trim();
  if (raw.startsWith("+")) return raw;
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length > 10) return `+${digits}`;
  return raw;
};

const getMailerTransport = () => {
  const service = process.env.SMTP_SERVICE;
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const secure =
    String(process.env.SMTP_SECURE || "").toLowerCase() === "true" || port === 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || user;
  if ((!service && !host) || !user || !pass || !from) return null;
  return {
    transport: nodemailer.createTransport({
      ...(service ? { service } : { host, port }),
      secure,
      auth: { user, pass },
    }),
    from,
  };
};

const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

app.get("/health", (_req, res) => res.json({ ok: true }));

// ----- Razorpay (real UPI + card: bank 3D Secure OTP, UPI app / collect) -----
app.get("/payments/razorpay/config", (_req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID || "";
  if (!isRazorpayConfigured()) {
    return res.json({ enabled: false, keyId: "" });
  }
  return res.json({ enabled: true, keyId });
});

app.post("/payments/razorpay/create-order", async (req, res) => {
  const amountRupees = Number(req.body?.amountRupees);
  const receipt = typeof req.body?.receipt === "string" ? req.body.receipt : undefined;
  if (!Number.isFinite(amountRupees) || amountRupees < 1) {
    return res.status(400).json({ error: "Invalid amount. Minimum is ₹1." });
  }
  if (!isRazorpayConfigured()) {
    return res.status(503).json({ error: "Razorpay is not configured on the server." });
  }
  try {
    const out = await createRazorpayOrder(amountRupees, receipt);
    return res.json(out);
  } catch (e) {
    return res.status(500).json({ error: e.message || "Failed to create payment order" });
  }
});

app.post("/payments/razorpay/verify", (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res
      .status(400)
      .json({ error: "Missing razorpay_order_id, razorpay_payment_id, or razorpay_signature" });
  }
  const ok = verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
  if (!ok) {
    return res.status(400).json({ error: "Invalid payment signature" });
  }
  return res.json({
    verified: true,
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
  });
});

// ----- Auth (demo, file-based; no hashing) -----
app.post("/auth/signup", (req, res) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { name, email, password, phone } = parsed.data;
  const emailNorm = email.trim().toLowerCase();
  (async () => {
    const existing = await User.findOne({ email: emailNorm }).lean();
    if (existing) return res.status(409).json({ error: "User already exists" });

    const user = await User.create({
      id: id("USR"),
      name: name || "",
      email: emailNorm,
      password,
      phone: phone ? String(phone).replace(/\D/g, "").slice(-10) : "",
      createdAt: now(),
    });

    emit("users:created", { id: user.id, email: user.email });
    return res.json({ user: { id: user.id, name: user.name, email: user.email } });
  })().catch((e) => res.status(500).json({ error: e.message || "Signup failed" }));
});

app.post("/auth/login", (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { email, password } = parsed.data;
  const emailNorm = email.trim().toLowerCase();
  (async () => {
    const user = await User.findOne({ email: emailNorm, password }).lean();
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    // demo token (keep existing frontend behavior)
    return res.json({
      token: `demo-${user.id}`,
      user: { id: user.id, name: user.name, email: user.email },
    });
  })().catch((e) => res.status(500).json({ error: e.message || "Login failed" }));
});

app.post("/auth/send-otp", async (req, res) => {
  const parsed = sendOtpSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { email, phone, purpose } = parsed.data;
  const normalizedPhone = phone ? normalizePhone(phone) : null;

  if (purpose === "forgot_password") {
    const user = await User.findOne({ email: email.toLowerCase() }).lean();
    if (!user) {
      return res.status(404).json({ error: "No account found for this email." });
    }
  }

  const emailOtp = generateOtp();
  const phoneOtp = null;
  const sessionId = id("OTP");
  const expiresAt = now() + OTP_TTL_MS;

  const mailer = getMailerTransport();
  const isConfigured = Boolean(mailer);

  if (!isConfigured && !REQUIRE_OTP) {
    return res.json({
      sessionId: "",
      expiresInMs: 0,
      skipped: true,
      reason: "OTP providers are not configured on backend",
    });
  }

  if (!mailer) {
    return res.status(500).json({
      error:
        "Email OTP is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM in backend environment.",
    });
  }

  try {
    await mailer.transport.sendMail({
      from: mailer.from,
      to: email,
      subject: "MAISON OTP Verification",
      text: `Your OTP for ${purpose} is ${emailOtp}. It expires in 5 minutes.`,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Failed to send OTP" });
  }

  await OtpSession.deleteMany({ expiresAt: { $lte: now() } });
  await OtpSession.create({
    sessionId,
    email: email.toLowerCase(),
    phone: normalizedPhone || "",
    purpose,
    emailOtp,
    phoneOtp: phoneOtp || "",
    createdAt: now(),
    expiresAt,
    verified: false,
  });

  return res.json({ sessionId, expiresInMs: OTP_TTL_MS });
});

app.post("/auth/verify-otp", (req, res) => {
  const parsed = verifyOtpSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { sessionId, emailOtp, phoneOtp } = parsed.data;
  (async () => {
    const session = await OtpSession.findOne({ sessionId }).lean();
    if (!session) return res.status(404).json({ error: "OTP session not found" });
    if (now() > Number(session.expiresAt || 0))
      return res.status(400).json({ error: "OTP expired" });
    const emailMatches = session.emailOtp === emailOtp;
    const phoneMatches = session.phoneOtp ? session.phoneOtp === phoneOtp : true;
    if (!emailMatches || !phoneMatches) {
      return res.status(400).json({ error: "Invalid OTP. Please try again." });
    }

    await OtpSession.updateOne(
      { sessionId },
      { $set: { verified: true, verifiedAt: now() } }
    );
    return res.json({ verified: true });
  })().catch((e) => res.status(500).json({ error: e.message || "Verify OTP failed" }));
});

app.post("/auth/reset-password", (req, res) => {
  const parsed = resetPasswordSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { email, sessionId, newPassword } = parsed.data;
  (async () => {
    const session = await OtpSession.findOne({ sessionId }).lean();
    if (!session) return res.status(404).json({ error: "Session not found" });
    if (now() > Number(session.expiresAt || 0)) {
      return res.status(400).json({ error: "Session expired. Start forgot password again." });
    }
    if (!session.verified) {
      return res
        .status(400)
        .json({ error: "Email not verified. Enter the code from your email first." });
    }
    if (session.purpose !== "forgot_password") {
      return res.status(400).json({ error: "Invalid session for password reset" });
    }
    if (session.email.toLowerCase() !== email.toLowerCase()) {
      return res.status(400).json({ error: "Email does not match this reset session" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(404).json({ error: "User not found" });
    user.password = newPassword;
    await user.save();
    await OtpSession.deleteOne({ sessionId });
    emit("users:updated", { id: user.id, email: user.email });
    return res.json({ ok: true });
  })().catch((e) => res.status(500).json({ error: e.message || "Reset password failed" }));
});

/** Verify Indian PIN against India Post data; used for delivery check on product page */
app.get("/util/validate-pincode/:pincode", async (req, res) => {
  const code = String(req.params.pincode || "").replace(/\D/g, "");
  if (!/^[1-9][0-9]{5}$/.test(code)) {
    return res.json({
      valid: false,
      error: "Enter a valid 6-digit Indian PIN code (first digit 1–9).",
    });
  }
  try {
    const response = await fetch(`https://api.postalpincode.in/pincode/${code}`);
    const data = await response.json();
    const block = Array.isArray(data) ? data[0] : data;
    if (
      !block ||
      block.Status !== "Success" ||
      !Array.isArray(block.PostOffice) ||
      block.PostOffice.length === 0
    ) {
      return res.json({
        valid: false,
        error: "This PIN code was not found. Enter a valid Indian PIN code.",
      });
    }
    const po = block.PostOffice[0];
    return res.json({
      valid: true,
      pincode: code,
      district: po.District,
      state: po.State,
      area: po.Name,
    });
  } catch {
    return res.status(502).json({
      valid: false,
      error: "Could not verify PIN code. Try again later.",
    });
  }
});

// ----- Addresses -----
app.get("/users/:email/addresses", (req, res) => {
  const email = req.params.email;
  Address.find({ userEmail: email.toLowerCase() })
    .sort({ createdAt: -1 })
    .lean()
    .then((addresses) => res.json({ addresses }))
    .catch((e) => res.status(500).json({ error: e.message || "Failed to load addresses" }));
});

app.post("/users/:email/addresses", (req, res) => {
  const email = req.params.email;
  const parsed = addressSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  Address.create({ id: id("ADDR"), userEmail: email, ...parsed.data, createdAt: now() })
    .then((address) => {
      emit("addresses:created", { userEmail: address.userEmail, id: address.id });
      res.json({ address });
    })
    .catch((e) => res.status(500).json({ error: e.message || "Failed to add address" }));
});

app.delete("/users/:email/addresses/:id", (req, res) => {
  const email = req.params.email;
  const addressId = req.params.id;
  Address.deleteOne({ userEmail: email.toLowerCase(), id: addressId })
    .then((out) => {
      if (!out?.deletedCount) return res.status(404).json({ error: "Not found" });
      emit("addresses:deleted", { userEmail: email.toLowerCase(), id: addressId });
      return res.json({ ok: true });
    })
    .catch((e) => res.status(500).json({ error: e.message || "Failed to delete address" }));
});

// ----- Orders -----
app.get("/users/:email/orders", (req, res) => {
  const email = req.params.email;
  Order.find({ userEmail: email.toLowerCase() })
    .sort({ createdAt: -1 })
    .lean()
    .then((orders) => res.json({ orders }))
    .catch((e) => res.status(500).json({ error: e.message || "Failed to load orders" }));
});

app.post("/orders", (req, res) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const data = parsed.data;
  const orderId = id("ORD");
  const status = data.paymentMethod === "COD" ? "unpaid" : "processing";

  Order.create({
    id: orderId,
    createdAt: now(),
    updatedAt: now(),
    status,
    ...data,
    timeline: [{ status, at: now(), by: "system" }],
  })
    .then((order) => {
      emit("orders:created", { id: order.id, userEmail: order.userEmail, status: order.status });
      res.json({ order });
    })
    .catch((e) => res.status(500).json({ error: e.message || "Failed to create order" }));
});

app.patch("/orders/:id/status", (req, res) => {
  const orderId = req.params.id;
  const nextStatus = req.body?.status;
  const allowed = new Set(["unpaid", "processing", "shipped", "delivered", "return", "refunded"]);
  if (!allowed.has(nextStatus)) return res.status(400).json({ error: "Invalid status" });

  Order.findOne({ id: orderId })
    .then(async (existing) => {
      if (!existing) return res.status(404).json({ error: "Not found" });
      const prev = existing.status;
      existing.status = nextStatus;
      existing.updatedAt = now();
      if (!Array.isArray(existing.timeline)) existing.timeline = [];
      existing.timeline.push({ status: nextStatus, at: now(), by: "user" });
      await existing.save();
      const order = existing.toObject();
      if (nextStatus === "refunded" && prev !== "refunded") {
        await applyRefundCredits(order, "user");
      }
      if (!order) return res.status(404).json({ error: "Not found" });
      emit("orders:updated", { id: order.id, userEmail: order.userEmail, status: order.status });
      return res.json({ order });
    })
    .catch((e) => res.status(500).json({ error: e.message || "Failed to update order" }));
});

app.get("/orders/:id/track", async (req, res) => {
  try {
    const order = await Order.findOne({ id: req.params.id }).lean();
    if (!order) return res.status(404).json({ error: "Not found" });
    return res.json({
      orderId: order.id,
      status: order.status,
      timeline: Array.isArray(order.timeline) ? order.timeline : [],
      updatedAt: order.updatedAt,
    });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Failed to track order" });
  }
});

// ----- Wallet -----
app.get("/users/:email/wallet", (req, res) => {
  const email = req.params.email.toLowerCase();
  Wallet.findOne({ userEmail: email })
    .lean()
    .then((wallet) => res.json({ balance: Number(wallet?.balance || 0) }))
    .catch((e) => res.status(500).json({ error: e.message || "Failed to load wallet" }));
});

app.post("/wallet/add", (req, res) => {
  const parsed = walletAddSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { userEmail, amount } = parsed.data;
  const email = userEmail.toLowerCase();
  Wallet.findOneAndUpdate(
    { userEmail: email },
    { $inc: { balance: amount }, $set: { updatedAt: now() } },
    { upsert: true, new: true }
  )
    .lean()
    .then((wallet) => {
      emit("wallet:updated", { userEmail: email, balance: Number(wallet?.balance || 0) });
      res.json({ balance: Number(wallet?.balance || 0) });
    })
    .catch((e) => res.status(500).json({ error: e.message || "Failed to update wallet" }));
});

// ----- Customer service / tickets -----
app.post("/support/tickets", (req, res) => {
  const parsed = supportTicketSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  SupportTicket.create({ id: id("TKT"), ...parsed.data, status: "open", createdAt: now() })
    .then((ticket) => {
      emit("support:created", { id: ticket.id, userEmail: ticket.userEmail });
      res.json({ ticket });
    })
    .catch((e) => res.status(500).json({ error: e.message || "Failed to create ticket" }));
});

// ----- Admin auth + admin management -----
app.post("/admin/login", (req, res) => {
  const adminId = String(req.body?.id || "");
  const password = String(req.body?.password || "");
  const token = adminLogin(adminId, password);
  if (!token) return res.status(401).json({ error: "Invalid admin credentials" });
  writeAdminAudit(adminId, "admin_login", {}).catch(() => {});
  return res.json({ token });
});

app.get("/admin/details", requireAdmin, async (_req, res) => {
  try {
    const details = await AdminDetail.find({}).lean();
    const audits = await AdminAudit.find({}).sort({ createdAt: -1 }).limit(20).lean();
    return res.json({ details, audits });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Failed to load admin details" });
  }
});

app.get("/admin/orders", requireAdmin, (_req, res) => {
  Order.find({})
    .sort({ createdAt: -1 })
    .lean()
    .then((orders) => res.json({ orders }))
    .catch((e) => res.status(500).json({ error: e.message || "Failed to load orders" }));
});

app.patch("/admin/orders/:id/status", requireAdmin, (req, res) => {
  const orderId = req.params.id;
  const nextStatus = req.body?.status;
  const allowed = new Set(["unpaid", "processing", "shipped", "delivered", "return", "refunded"]);
  if (!allowed.has(nextStatus)) return res.status(400).json({ error: "Invalid status" });
  Order.findOne({ id: orderId })
    .then(async (existing) => {
      if (!existing) return res.status(404).json({ error: "Not found" });
      const prev = existing.status;
      existing.status = nextStatus;
      existing.updatedAt = now();
      if (!Array.isArray(existing.timeline)) existing.timeline = [];
      existing.timeline.push({ status: nextStatus, at: now(), by: req.admin?.id || "admin" });
      await existing.save();
      const order = existing.toObject();
      if (nextStatus === "refunded" && prev !== "refunded") {
        await applyRefundCredits(order, "admin");
      }
      await writeAdminAudit(req.admin?.id || "admin", "order_status_update", {
        orderId,
        nextStatus,
      });
      emit("orders:updated", { id: order.id, userEmail: order.userEmail, status: order.status });
      return res.json({ order });
    })
    .catch((e) => res.status(500).json({ error: e.message || "Failed to update order" }));
});

// ----- Products (public read, admin CRUD) -----
app.get("/products", async (_req, res) => {
  try {
    const products = await Product.find({}).sort({ updatedAt: -1 }).lean();
    return res.json({ products });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Failed to load products" });
  }
});

app.get("/products/:id", async (req, res) => {
  try {
    const product = await Product.findOne({ id: String(req.params.id) }).lean();
    if (!product) return res.status(404).json({ error: "Not found" });
    return res.json({ product });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Failed to load product" });
  }
});

app.post("/admin/products", requireAdmin, async (req, res) => {
  try {
    const payload = req.body || {};
    const createdAt = now();
    const mapped =
      String(payload.image || "").trim() || (Array.isArray(payload.images) && payload.images.length > 0)
        ? null
        : getProductImages({
            name: String(payload.name || ""),
            type: String(payload.type || ""),
            category: String(payload.category || ""),
            stableSeed: String(payload.id || payload.name || createdAt),
          });
    const product = await Product.create({
      id: String(payload.id || id("PRD")),
      name: String(payload.name || "").trim(),
      sku: String(payload.sku || "").trim(),
      category: String(payload.category || "").trim(),
      wear: String(payload.wear || "").trim(),
      type: String(payload.type || "").trim(),
      price: Number(payload.price || 0),
      rating: Number(payload.rating || 0),
      description: String(payload.description || ""),
      image: mapped ? mapped.image : String(payload.image || ""),
      images: mapped
        ? mapped.images
        : Array.isArray(payload.images)
        ? payload.images.map(String)
        : [],
      createdAt,
      updatedAt: createdAt,
    });
    await writeAdminAudit(req.admin?.id || "admin", "product_create", { productId: product.id });
    emit("products:created", { id: product.id, name: product.name });
    return res.json({ product });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Failed to create product" });
  }
});

app.patch("/admin/products/:id", requireAdmin, async (req, res) => {
  try {
    const patch = { ...(req.body || {}) };
    patch.updatedAt = now();
    const product = await Product.findOneAndUpdate({ id: String(req.params.id) }, { $set: patch }, { new: true }).lean();
    if (!product) return res.status(404).json({ error: "Not found" });
    await writeAdminAudit(req.admin?.id || "admin", "product_update", { productId: product.id });
    emit("products:updated", { id: product.id });
    return res.json({ product });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Failed to update product" });
  }
});

app.delete("/admin/products/:id", requireAdmin, async (req, res) => {
  try {
    const out = await Product.deleteOne({ id: String(req.params.id) });
    if (!out?.deletedCount) return res.status(404).json({ error: "Not found" });
    await writeAdminAudit(req.admin?.id || "admin", "product_delete", { productId: String(req.params.id) });
    emit("products:deleted", { id: String(req.params.id) });
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Failed to delete product" });
  }
});

const PORT = Number(process.env.PORT || 4000);
const HOST = process.env.HOST || "0.0.0.0";

async function start() {
  await connectMongo();
  await AdminDetail.updateOne(
    { adminId: process.env.ADMIN_ID || "anshu" },
    {
      $set: {
        adminId: process.env.ADMIN_ID || "anshu",
        password: process.env.ADMIN_PASSWORD || "123456",
        role: "super_admin",
        updatedAt: now(),
      },
    },
    { upsert: true }
  );
  server.listen(PORT, HOST, () => {
    // eslint-disable-next-line no-console
    console.log(`Backend listening on http://localhost:${PORT} (host ${HOST})`);
    // eslint-disable-next-line no-console
    console.log(`OTP strict mode: ${REQUIRE_OTP ? "enabled" : "disabled"}`);
  });
}

start().catch((e) => {
  // eslint-disable-next-line no-console
  console.error("Failed to start backend:", e);
  process.exit(1);
});

