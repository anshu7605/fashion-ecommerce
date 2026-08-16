const mongoose = require("mongoose");

const emailLower = {
  type: String,
  required: true,
  set: (v) => String(v || "").trim().toLowerCase(),
};

const UserSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, default: "" },
    email: { ...emailLower, unique: true, index: true },
    password: { type: String, required: true },
    phone: { type: String, default: "" },
    createdAt: { type: Number, required: true },
  },
  { versionKey: false }
);

const AddressSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    userEmail: { ...emailLower, index: true },
    FirstName: { type: String, required: true },
    LastName: { type: String, required: true },
    Phone: { type: String, required: true },
    State: { type: String, required: true },
    city: { type: String, required: true },
    Town: { type: String, default: "" },
    Pincode: { type: String, required: true },
    FullAddress: { type: String, required: true },
    LandMark: { type: String, default: "" },
    createdAt: { type: Number, required: true },
  },
  { versionKey: false }
);

const OrderItemSchema = new mongoose.Schema(
  {
    id: { type: mongoose.Schema.Types.Mixed, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
    img: { type: String, default: "" },
    size: { type: String, default: "" },
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    createdAt: { type: Number, required: true, index: true },
    updatedAt: { type: Number, required: true, index: true },
    status: { type: String, required: true, index: true },

    userEmail: { ...emailLower, index: true },
    paymentMethod: { type: String, required: true },
    paymentLabel: { type: String, default: "" },
    upiId: { type: String, default: "" },
    upiApp: { type: String, default: "" },
    bank: { type: String, default: "" },

    addressId: { type: String, default: "" },
    address: { type: Object, default: null },

    items: { type: [OrderItemSchema], required: true },
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    shipping: { type: Number, default: 0 },
    codCharge: { type: Number, default: 0 },
    total: { type: Number, required: true },

    razorpayOrderId: { type: String, default: "" },
    razorpayPaymentId: { type: String, default: "" },
    timeline: { type: [Object], default: [] },
  },
  { versionKey: false }
);

const WalletSchema = new mongoose.Schema(
  {
    userEmail: { ...emailLower, unique: true, index: true },
    balance: { type: Number, required: true, default: 0 },
    updatedAt: { type: Number, required: true },
  },
  { versionKey: false }
);

const SupportTicketSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    userEmail: { ...emailLower, index: true },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, required: true, default: "open" },
    createdAt: { type: Number, required: true },
  },
  { versionKey: false }
);

const OtpSessionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    email: { ...emailLower, index: true },
    phone: { type: String, default: "" },
    purpose: { type: String, required: true },
    emailOtp: { type: String, required: true },
    phoneOtp: { type: String, default: "" },
    createdAt: { type: Number, required: true },
    expiresAt: { type: Number, required: true, index: true },
    verified: { type: Boolean, required: true, default: false },
    verifiedAt: { type: Number, default: 0 },
  },
  { versionKey: false }
);

const ProductSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    sku: { type: String, default: "" },
    category: { type: String, default: "" },
    wear: { type: String, default: "" },
    type: { type: String, default: "" },
    price: { type: Number, required: true },
    rating: { type: Number, default: 0 },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    images: { type: [String], default: [] },
    createdAt: { type: Number, required: true },
    updatedAt: { type: Number, required: true },
  },
  { versionKey: false }
);

const WalletTransactionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    userEmail: { ...emailLower, index: true },
    orderId: { type: String, default: "", index: true },
    amount: { type: Number, required: true },
    reason: { type: String, required: true },
    createdAt: { type: Number, required: true, index: true },
  },
  { versionKey: false }
);

const BankRefundSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    userEmail: { ...emailLower, index: true },
    orderId: { type: String, default: "", index: true },
    amount: { type: Number, required: true },
    bankName: { type: String, default: "" },
    paymentMethod: { type: String, default: "" },
    status: { type: String, default: "processed" },
    createdAt: { type: Number, required: true, index: true },
  },
  { versionKey: false }
);

const AdminDetailSchema = new mongoose.Schema(
  {
    adminId: { type: String, required: true, unique: true, index: true },
    password: { type: String, required: true },
    role: { type: String, default: "super_admin" },
    updatedAt: { type: Number, required: true },
  },
  { versionKey: false }
);

const AdminAuditSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    adminId: { type: String, required: true, index: true },
    action: { type: String, required: true, index: true },
    meta: { type: Object, default: {} },
    createdAt: { type: Number, required: true, index: true },
  },
  { versionKey: false }
);

const User = mongoose.model("User", UserSchema);
const Address = mongoose.model("Address", AddressSchema);
const Order = mongoose.model("Order", OrderSchema);
const Wallet = mongoose.model("Wallet", WalletSchema);
const SupportTicket = mongoose.model("SupportTicket", SupportTicketSchema);
const OtpSession = mongoose.model("OtpSession", OtpSessionSchema);
const Product = mongoose.model("Product", ProductSchema);
const WalletTransaction = mongoose.model("WalletTransaction", WalletTransactionSchema);
const BankRefund = mongoose.model("BankRefund", BankRefundSchema);
const AdminDetail = mongoose.model("AdminDetail", AdminDetailSchema);
const AdminAudit = mongoose.model("AdminAudit", AdminAuditSchema);

module.exports = {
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
};

