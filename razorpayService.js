const crypto = require("crypto");
const Razorpay = require("razorpay");

function isRazorpayConfigured() {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

function getRazorpay() {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) {
    throw new Error("Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.");
  }
  return new Razorpay({ key_id, key_secret });
}

/**
 * @param {number} amountRupees - whole or decimal rupees
 * @param {string} [receipt]
 */
async function createOrder(amountRupees, receipt) {
  if (!isRazorpayConfigured()) {
    throw new Error("Razorpay is not configured");
  }
  if (!Number.isFinite(amountRupees) || amountRupees < 1) {
    throw new Error("Amount must be at least ₹1");
  }
  const amountPaise = Math.max(100, Math.round(amountRupees * 100));
  const rzp = getRazorpay();
  const rec = (receipt || `m_${Date.now()}`).replace(/[^a-zA-Z0-9_]/g, "_").slice(0, 40);
  const order = await rzp.orders.create({
    amount: amountPaise,
    currency: "INR",
    receipt: rec,
  });
  return {
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
  };
}

/**
 * @param {string} orderId
 * @param {string} paymentId
 * @param {string} signature
 */
function verifySignature(orderId, paymentId, signature) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;
  const body = `${orderId}|${paymentId}`;
  const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");
  return expected === signature;
}

module.exports = {
  isRazorpayConfigured,
  createOrder,
  verifySignature,
};
