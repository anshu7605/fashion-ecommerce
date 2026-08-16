const { z } = require("zod");

const emailSchema = z.string().trim().email();
const passwordSchema = z.string().min(4);

const signupSchema = z.object({
  name: z.string().min(1).optional(),
  email: emailSchema,
  password: passwordSchema,
  phone: z.string().regex(/^[0-9]{10}$/).optional(),
});

const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

const phoneSchema = z
  .string()
  .regex(/^(\+?[1-9]\d{7,14}|[0-9]{10})$/, "Invalid phone number");

const addressSchema = z.object({
  FirstName: z.string().min(1),
  LastName: z.string().min(1),
  Phone: z.string().min(6),
  State: z.string().min(1),
  city: z.string().min(1),
  Town: z.string().optional().default(""),
  Pincode: z.string().min(4),
  FullAddress: z.string().min(3),
  LandMark: z.string().optional().default(""),
});

const orderItemSchema = z.object({
  id: z.union([z.string(), z.number()]),
  name: z.string(),
  price: z.number(),
  quantity: z.number().int().min(1),
  img: z.string().optional(),
  size: z.string().optional(),
});

const createOrderSchema = z.object({
  userEmail: emailSchema,
  paymentMethod: z.enum(["COD", "UPI", "DEBIT_CARD", "CREDIT_CARD"]),
  paymentLabel: z.string().optional(),
  upiId: z.string().optional(),
  upiApp: z.string().optional(),
  bank: z.string().optional(),
  addressId: z.string().optional(),
  address: addressSchema.optional(),
  items: z.array(orderItemSchema).min(1),
  subtotal: z.number().min(0),
  discount: z.number().min(0).optional().default(0),
  shipping: z.number().min(0).optional().default(0),
  codCharge: z.number().min(0).optional().default(0),
  total: z.number().min(0),
  /** Set when order is created after a successful Razorpay checkout. */
  razorpayOrderId: z.string().optional(),
  razorpayPaymentId: z.string().optional(),
});

const walletAddSchema = z.object({
  userEmail: emailSchema,
  amount: z.number().min(1),
});

const supportTicketSchema = z.object({
  userEmail: emailSchema,
  subject: z.string().min(3),
  message: z.string().min(5),
});

const sendOtpSchema = z.object({
  email: emailSchema,
  phone: phoneSchema.optional(),
  purpose: z
    .enum(["signin", "signup", "update_contact", "forgot_password"])
    .optional()
    .default("signin"),
});

const verifyOtpSchema = z.object({
  sessionId: z.string().min(3),
  emailOtp: z.string().regex(/^\d{6}$/),
  phoneOtp: z.string().regex(/^\d{6}$/).optional(),
});

const resetPasswordSchema = z.object({
  email: emailSchema,
  sessionId: z.string().min(3),
  newPassword: passwordSchema,
});

module.exports = {
  signupSchema,
  loginSchema,
  addressSchema,
  createOrderSchema,
  walletAddSchema,
  supportTicketSchema,
  sendOtpSchema,
  verifyOtpSchema,
  resetPasswordSchema,
};

