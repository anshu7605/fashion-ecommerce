import React, { useCallback, useMemo, useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiTruck } from "react-icons/fi";
import NavBar from "../layout/NavBar";
import Footer from "../layout/Footer";
import { api } from "../lib/api";
import { useProducts } from "../hooks/useProducts";

const DEBIT_BANKS = [
  "State Bank of India (SBI)",
  "HDFC Bank",
  "ICICI Bank",
  "Axis Bank",
  "Kotak Mahindra Bank",
  "IndusInd Bank",
  "IDFC FIRST Bank",
  "YES Bank",
  "Bank of Baroda",
  "Punjab National Bank",
  "Canara Bank",
];

const CREDIT_BANKS = [
  "American Express",
  "HSBC",
  "Standard Chartered",
  "Kotak Mahindra Bank",
  "IndusInd Bank",
  "IDFC FIRST Bank",
  "YES Bank",
  "Bank of Baroda",
  "Punjab National Bank",
  "State Bank of India (SBI Card)",
  "HDFC Bank",
  "ICICI Bank",
  "Axis Bank",
];

const SECTIONS = [
  { id: "address", label: "Address" },
  { id: "unpaid", label: "Unpaid (COD)" },
  { id: "processing", label: "Processing" },
  { id: "shipped", label: "Shipped" },
  { id: "delivered", label: "Delivered" },
  { id: "return", label: "Return" },
  { id: "wallet", label: "Wallet" },
  { id: "profile", label: "My Profile" },
  { id: "settings", label: "Settings" },
  { id: "reviews", label: "My Reviews" },
  { id: "support", label: "Customer Service" },
  { id: "return-policy", label: "Return Policy" },
  { id: "refund-policy", label: "Refund Policy" },
  { id: "shipping-policy", label: "Shipping & Delivery" },
  { id: "more", label: "More" },
  { id: "about", label: "About Us" },
];

const loadJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

const saveJson = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const formatMoney = (n) => `₹${Number(n || 0).toFixed(0)}`;

const Badge = ({ children, tone = "gray" }) => {
  const toneClass =
    tone === "green"
      ? "bg-green-50 text-green-700 border-green-200"
      : tone === "orange"
      ? "bg-orange-50 text-orange-700 border-orange-200"
      : tone === "red"
      ? "bg-red-50 text-red-700 border-red-200"
      : "bg-gray-50 text-gray-700 border-gray-200";

  return (
    <span className={`text-xs border px-2 py-1 rounded-full ${toneClass}`}>
      {children}
    </span>
  );
};

const SectionCard = ({ title, subtitle, right, children }) => (
  <div className="bg-white border border-gray-100 shadow-sm rounded-2xl">
    <div className="px-6 py-5 border-b border-gray-100 flex items-start justify-between gap-4">
      <div>
        <h2 className="text-lg font-bold">{title}</h2>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
      {right}
    </div>
    <div className="p-6">
    {children}
    </div>
  </div>
);

const AdminPage = () => {
  const { products } = useProducts();
  const navigate = useNavigate();
  const { section } = useParams();
  const userEmail = localStorage.getItem("userEmail") || "";

  const activeSection = useMemo(() => {
    const found = SECTIONS.find((s) => s.id === section);
    return found?.id || "address";
  }, [section]);

  const [addresses, setAddresses] = useState(() => loadJson("addresses", []));
  const [defaultAddressId, setDefaultAddressId] = useState(
    () => localStorage.getItem("defaultAddressId") || ""
  );
  const [orders, setOrders] = useState(() => loadJson("orders", []));
  const [walletBalance, setWalletBalance] = useState(() => Number(localStorage.getItem("walletBalance") || 0));

  const [newAddress, setNewAddress] = useState({
    FirstName: "",
    LastName: "",
    Phone: "",
    State: "",
    city: "",
    Town: "",
    Pincode: "",
    FullAddress: "",
    LandMark: "",
  });

  const [walletAmount, setWalletAmount] = useState("");
  const [supportForm, setSupportForm] = useState({ subject: "", message: "" });
  const [selectedUnpaidOrderId, setSelectedUnpaidOrderId] = useState("");
  const [adminPaymentMethod, setAdminPaymentMethod] = useState("UPI");
  const [adminUpiId, setAdminUpiId] = useState("");
  const [isAdminUpiAdded, setIsAdminUpiAdded] = useState(false);
  const [adminUpiApp, setAdminUpiApp] = useState("PhonePe");
  const [adminSelectedBank, setAdminSelectedBank] = useState("");
  const [adminCardDetails, setAdminCardDetails] = useState({
    cardNumber: "",
    nameOnCard: "",
    expiryDate: "",
    cvv: "",
  });
  const [adminPayStep, setAdminPayStep] = useState("payment");
  const [adminPaymentFlow, setAdminPaymentFlow] = useState({
    status: "idle",
    otp: "",
    enteredOtp: "",
    expiresIn: 600,
    requestId: "",
  });
  const [reviews, setReviews] = useState(() => loadJson("reviews", []));
  const [reviewDrafts, setReviewDrafts] = useState({});
  const [profileForm, setProfileForm] = useState(() => {
    const current = loadJson("userProfile", null);
    return (
      current || {
        fullName: localStorage.getItem("userName") || "",
        gender: "",
        birthday: "",
      }
    );
  });
  const [phoneState, setPhoneState] = useState({
    phone: localStorage.getItem("userPhone") || "",
    otp: "",
    sentOtp: "",
    verified: localStorage.getItem("phoneVerified") === "true",
    stage: "idle",
  });
  const [emailState, setEmailState] = useState({
    email: localStorage.getItem("userEmail") || "",
    otp: "",
    sentOtp: "",
    verified: localStorage.getItem("emailVerified") === "true",
    stage: "idle",
  });

  useEffect(() => {
    const loadRemote = async () => {
      if (!userEmail) return;
      try {
        const [addrRes, orderRes, walletRes] = await Promise.all([
          api.getAddresses(userEmail),
          api.getOrders(userEmail),
          api.getWallet(userEmail),
        ]);
        setAddresses(addrRes.addresses || []);
        setOrders(orderRes.orders || []);
        setWalletBalance(Number(walletRes.balance || 0));
        saveJson("addresses", addrRes.addresses || []);
        saveJson("orders", orderRes.orders || []);
        localStorage.setItem("walletBalance", String(walletRes.balance || 0));
      } catch {
        // keep local fallback data
      }
    };
    loadRemote();
  }, [userEmail]);

  const setDefaultAddress = (id) => {
    setDefaultAddressId(id);
    localStorage.setItem("defaultAddressId", id);
    const selected = addresses.find((a) => a.id === id);
    if (selected) {
      saveJson("address", selected);
    }
  };

  const addAddress = async (e) => {
    e.preventDefault();
    if (!userEmail) {
      alert("Please sign in first");
      return;
    }
    try {
      const { address } = await api.addAddress(userEmail, newAddress);
      const next = [address, ...addresses];
      setAddresses(next);
      saveJson("addresses", next);
      setNewAddress({
        FirstName: "",
        LastName: "",
        Phone: "",
        State: "",
        city: "",
        Town: "",
        Pincode: "",
        FullAddress: "",
        LandMark: "",
      });
      if (!defaultAddressId) setDefaultAddress(address.id);
      alert("Address added successfully");
    } catch (error) {
      alert(error.message || "Unable to add address");
    }
  };

  const removeAddress = async (id) => {
    if (!userEmail) return;
    try {
      await api.deleteAddress(userEmail, id);
    } catch (error) {
      alert(error.message || "Unable to remove address");
      return;
    }
    const updated = addresses.filter((a) => a.id !== id);
    setAddresses(updated);
    saveJson("addresses", updated);
    if (defaultAddressId === id) {
      setDefaultAddressId("");
      localStorage.removeItem("defaultAddressId");
      localStorage.removeItem("address");
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const { order } = await api.updateOrderStatus(orderId, status);
      const updated = orders.map((o) => (o.id === orderId ? order : o));
      setOrders(updated);
      saveJson("orders", updated);
      return true;
    } catch (error) {
      alert(error.message || "Unable to update order");
      return false;
    }
  };

  const filteredOrders = (status) =>
    orders.filter((o) => o.status === status).sort((a, b) => b.createdAt - a.createdAt);

  const deliveredOrders = useMemo(
    () => orders.filter((o) => o.status === "delivered"),
    [orders]
  );

  const productMap = useMemo(() => {
    const map = new Map();
    products.forEach((p) => map.set(Number(p.id), p));
    return map;
  }, []);

  const candidateReviewItems = useMemo(() => {
    const items = [];
    deliveredOrders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const key = `${order.id}-${item.id}-${item.size || "NA"}`;
        const hasReview = reviews.some(
          (r) =>
            r.orderId === order.id &&
            Number(r.productId) === Number(item.id) &&
            (r.size || "NA") === (item.size || "NA")
        );
        if (hasReview) return;

        const matched = productMap.get(Number(item.id));
        items.push({
          key,
          orderId: order.id,
          productId: Number(item.id),
          size: item.size || "",
          productName: item.name || matched?.name || `Product #${item.id}`,
          image: item.img || matched?.image || matched?.images?.[0] || "",
        });
      });
    });
    return items;
  }, [deliveredOrders, productMap, reviews]);

  const reviewedItems = useMemo(
    () =>
      reviews
        .filter((r) => r.userEmail === userEmail)
        .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0)),
    [reviews, userEmail]
  );

  const unpaidOrders = orders
    .filter((o) => o.paymentMethod === "COD" && o.status === "unpaid")
    .sort((a, b) => b.createdAt - a.createdAt);

  const selectedUnpaidOrder = unpaidOrders.find((o) => o.id === selectedUnpaidOrderId) || null;

  const detectCardNetwork = (firstFourDigits) => {
    if (!/^\d{4}$/.test(firstFourDigits)) return "";
    const prefix4 = Number(firstFourDigits);
    const prefix3 = Number(firstFourDigits.slice(0, 3));
    const prefix2 = Number(firstFourDigits.slice(0, 2));
    const prefix1 = Number(firstFourDigits[0]);

    if (prefix1 === 4) return "Visa";
    if ((prefix2 >= 51 && prefix2 <= 55) || (prefix4 >= 2221 && prefix4 <= 2720)) return "Mastercard";
    if (prefix2 === 34 || prefix2 === 37) return "American Express";
    if (
      [300, 301, 302, 303, 304, 305, 309].includes(prefix3) ||
      prefix2 === 36 ||
      prefix2 === 38 ||
      prefix2 === 39
    ) {
      return "Diners Club";
    }
    if (
      (prefix4 >= 5085 && prefix4 <= 5089) ||
      (prefix4 >= 6069 && prefix4 <= 6079) ||
      (prefix4 >= 6521 && prefix4 <= 6522) ||
      (prefix4 >= 6528 && prefix4 <= 6530)
    ) {
      return "RuPay";
    }
    return "";
  };

  const adminCardNetwork = detectCardNetwork(adminCardDetails.cardNumber.slice(0, 4));

  const isValidUpiId = (value) => /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(value);

  const resetAdminPaymentFlow = useCallback(() => {
    setAdminPayStep("payment");
    setAdminPaymentFlow({
      status: "idle",
      otp: "",
      enteredOtp: "",
      expiresIn: 600,
      requestId: "",
    });
  }, []);

  const startOrderPayment = (orderId) => {
    setSelectedUnpaidOrderId(orderId);
    setAdminPaymentMethod("UPI");
    setAdminUpiId("");
    setIsAdminUpiAdded(false);
    setAdminUpiApp("PhonePe");
    setAdminSelectedBank("");
    setAdminCardDetails({
      cardNumber: "",
      nameOnCard: "",
      expiryDate: "",
      cvv: "",
    });
    resetAdminPaymentFlow();
  };

  const handleAdminCardInput = (event) => {
    const { name, value } = event.target;
    if (name === "cardNumber") {
      setAdminCardDetails((prev) => ({
        ...prev,
        cardNumber: value.replace(/\D/g, "").slice(0, 16),
      }));
      return;
    }
    if (name === "cvv") {
      setAdminCardDetails((prev) => ({
        ...prev,
        cvv: value.replace(/\D/g, "").slice(0, 4),
      }));
      return;
    }
    if (name === "expiryDate") {
      setAdminCardDetails((prev) => ({
        ...prev,
        expiryDate: value.replace(/[^\d/]/g, "").slice(0, 5),
      }));
      return;
    }
    setAdminCardDetails((prev) => ({ ...prev, [name]: value }));
  };

  const addAdminUpiId = () => {
    if (!adminUpiId.trim()) {
      alert("Please enter your UPI ID");
      return;
    }
    if (!isValidUpiId(adminUpiId.trim())) {
      alert("Please enter a valid UPI ID (example: name@bank)");
      return;
    }
    setIsAdminUpiAdded(true);
    alert("UPI ID added successfully");
  };

  const validateAdminCard = () => {
    if (!adminSelectedBank) {
      alert("Please select your bank");
      return false;
    }
    if (adminCardDetails.cardNumber.length !== 16) {
      alert("Please enter a valid 16-digit card number");
      return false;
    }
    if (!adminCardDetails.nameOnCard.trim()) {
      alert("Please enter name on card");
      return false;
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(adminCardDetails.expiryDate)) {
      alert("Please enter expiry in MM/YY format");
      return false;
    }
    if (adminCardDetails.cvv.length < 3) {
      alert("Please enter a valid CVV");
      return false;
    }
    return true;
  };

  const markOrderPaidAndProcessing = async () => {
    if (!selectedUnpaidOrder) return;
    const ok = await updateOrderStatus(selectedUnpaidOrder.id, "processing");
    if (ok) {
      setAdminPaymentFlow((prev) => ({ ...prev, status: "success" }));
    }
  };

  const initiateAdminOrderPayment = async () => {
    if (!selectedUnpaidOrder) {
      alert("Please choose an unpaid order first");
      return;
    }

    if (adminPaymentMethod === "UPI") {
      if (!isAdminUpiAdded) {
        alert("Please add your UPI ID first");
        return;
      }
      setAdminPayStep("upi_wait");
      setAdminPaymentFlow({
        status: "awaiting_upi",
        otp: "",
        enteredOtp: "",
        expiresIn: 600,
        requestId: `UPI-${Date.now()}`,
      });
      return;
    }

    if (!validateAdminCard()) return;

    const generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
    setAdminPayStep("otp");
    setAdminPaymentFlow({
      status: "otp_sent",
      otp: generatedOtp,
      enteredOtp: "",
      expiresIn: 600,
      requestId: `CARD-${Date.now()}`,
    });
  };

  const verifyAdminOtp = async () => {
    if (adminPaymentFlow.enteredOtp !== adminPaymentFlow.otp) {
      alert("Invalid OTP. Please try again.");
      return;
    }
    await markOrderPaidAndProcessing();
  };

  const approveAdminUpiPayment = async () => {
    if (adminPaymentFlow.expiresIn <= 0) {
      alert("UPI request expired. Please retry.");
      return;
    }
    await markOrderPaidAndProcessing();
  };

  const onReviewImageSelect = (reviewKey, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setReviewDrafts((prev) => ({
        ...prev,
        [reviewKey]: {
          ...(prev[reviewKey] || { rating: 5, comment: "", image: "" }),
          image: String(reader.result || ""),
        },
      }));
    };
    reader.readAsDataURL(file);
  };

  const submitReview = (item) => {
    const draft = reviewDrafts[item.key] || {};
    const rating = Number(draft.rating || 0);
    const comment = String(draft.comment || "").trim();

    if (rating < 1 || rating > 5) {
      alert("Please select a valid rating.");
      return;
    }
    if (!comment) {
      alert("Please write your review.");
      return;
    }

    const userName = localStorage.getItem("userName") || "User";
    const next = [
      {
        id: `REV-${Date.now()}`,
        userEmail,
        userName,
        orderId: item.orderId,
        productId: item.productId,
        productName: item.productName,
        size: item.size || "",
        rating,
        comment,
        image: draft.image || "",
        createdAt: Date.now(),
      },
      ...reviews,
    ];
    setReviews(next);
    saveJson("reviews", next);
    setReviewDrafts((prev) => {
      const clone = { ...prev };
      delete clone[item.key];
      return clone;
    });
    alert("Review submitted successfully.");
  };

  const saveProfile = () => {
    if (!profileForm.fullName.trim()) {
      alert("Please enter your full name.");
      return;
    }
    saveJson("userProfile", profileForm);
    localStorage.setItem("userName", profileForm.fullName.trim().split(/\s+/)[0]);
    alert("Profile updated successfully.");
  };

  const sendPhoneOtp = () => {
    if (!/^\d{10}$/.test(phoneState.phone)) {
      alert("Please enter a valid 10-digit phone number.");
      return;
    }
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    setPhoneState((prev) => ({ ...prev, sentOtp: otp, otp: "", stage: "otp_sent", verified: false }));
  };

  const verifyPhoneOtp = () => {
    if (phoneState.otp !== phoneState.sentOtp) {
      alert("Invalid phone OTP.");
      return;
    }
    localStorage.setItem("userPhone", phoneState.phone);
    localStorage.setItem("phoneVerified", "true");
    setPhoneState((prev) => ({ ...prev, stage: "verified", verified: true, sentOtp: "" }));
    alert("Phone number verified and updated.");
  };

  const sendEmailOtp = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailState.email)) {
      alert("Please enter a valid email.");
      return;
    }
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    setEmailState((prev) => ({ ...prev, sentOtp: otp, otp: "", stage: "otp_sent", verified: false }));
  };

  const verifyEmailOtp = () => {
    if (emailState.otp !== emailState.sentOtp) {
      alert("Invalid email OTP.");
      return;
    }
    localStorage.setItem("userEmail", emailState.email);
    localStorage.setItem("emailVerified", "true");
    setEmailState((prev) => ({ ...prev, stage: "verified", verified: true, sentOtp: "" }));
    alert("Email verified and updated. Please sign in again.");
    localStorage.removeItem("isLoggedIn");
    navigate("/signin");
  };

  const deleteMyAccount = () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your account data on this device? This action cannot be undone."
    );
    if (!confirmed) return;

    [
      "isLoggedIn",
      "userEmail",
      "userName",
      "userPhone",
      "phoneVerified",
      "emailVerified",
      "userProfile",
      "addresses",
      "address",
      "defaultAddressId",
      "orders",
      "cart",
      "wishlist",
      "walletBalance",
      "reviews",
      "discount",
      "appliedCoupon",
    ].forEach((key) => localStorage.removeItem(key));

    alert("Account deleted successfully.");
    navigate("/signin");
  };

  const storedUserName = localStorage.getItem("userName") || "";
  const firstNameOnly = (raw) =>
    (raw || "")
      .replace(/[0-9]+/g, " ")
      .replace(/[._-]+/g, " ")
      .trim()
      .split(/\s+/)[0]
      ?.replace(/\b\w/g, (c) => c.toUpperCase());

  const derivedName = firstNameOnly((userEmail || "").split("@")[0]);
  const normalizedStoredName = firstNameOnly(storedUserName);
  const userName = normalizedStoredName || derivedName || "User";

  useEffect(() => {
    if (!normalizedStoredName && derivedName) {
      localStorage.setItem("userName", derivedName);
    }
    if (normalizedStoredName && storedUserName !== normalizedStoredName) {
      localStorage.setItem("userName", normalizedStoredName);
    }
  }, [storedUserName, normalizedStoredName, derivedName]);

  useEffect(() => {
    if (adminPayStep !== "upi_wait") return;
    const timer = setInterval(() => {
      setAdminPaymentFlow((prev) => {
        if (prev.expiresIn <= 1) {
          clearInterval(timer);
          return { ...prev, expiresIn: 0, status: "expired" };
        }
        return { ...prev, expiresIn: prev.expiresIn - 1 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [adminPayStep]);

  useEffect(() => {
    if (!selectedUnpaidOrderId) return;
    const stillExists = unpaidOrders.some((o) => o.id === selectedUnpaidOrderId);
    if (!stillExists) {
      queueMicrotask(() => {
        setSelectedUnpaidOrderId("");
        resetAdminPaymentFlow();
      });
    }
  }, [unpaidOrders, selectedUnpaidOrderId, resetAdminPaymentFlow]);

  return (
    <>
      <NavBar />
      <div className="bg-linear-to-b from-gray-50 to-white">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="mb-6">
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 text-sm text-gray-700 hover:text-black"
            >
              <span className="text-lg">‹</span> Back
            </Link>
            <h1 className="text-2xl font-bold mt-2 capitalize">
              {SECTIONS.find((s) => s.id === activeSection)?.label || "Admin"}
            </h1>
            <p className="text-sm text-gray-500 mt-1">Signed in as {userName}</p>
          </div>

          <main className="space-y-6">
            {activeSection === "address" && (
              <>
                <SectionCard
                  title="Add Address"
                  subtitle="Save multiple addresses and choose a default for checkout."
                >
                  <form onSubmit={addAddress} className="grid md:grid-cols-2 gap-4">
                    <input
                      className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-200"
                      placeholder="First Name"
                      value={newAddress.FirstName}
                      onChange={(e) =>
                        setNewAddress((p) => ({ ...p, FirstName: e.target.value }))
                      }
                      required
                    />
                    <input
                      className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-200"
                      placeholder="Last Name"
                      value={newAddress.LastName}
                      onChange={(e) =>
                        setNewAddress((p) => ({ ...p, LastName: e.target.value }))
                      }
                      required
                    />
                    <input
                      className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-200"
                      placeholder="Phone"
                      value={newAddress.Phone}
                      onChange={(e) =>
                        setNewAddress((p) => ({ ...p, Phone: e.target.value }))
                      }
                      required
                    />
                    <input
                      className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-200"
                      placeholder="Pincode"
                      value={newAddress.Pincode}
                      onChange={(e) =>
                        setNewAddress((p) => ({ ...p, Pincode: e.target.value }))
                      }
                      required
                    />
                    <input
                      className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-200"
                      placeholder="State"
                      value={newAddress.State}
                      onChange={(e) =>
                        setNewAddress((p) => ({ ...p, State: e.target.value }))
                      }
                      required
                    />
                    <input
                      className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-200"
                      placeholder="City"
                      value={newAddress.city}
                      onChange={(e) =>
                        setNewAddress((p) => ({ ...p, city: e.target.value }))
                      }
                      required
                    />
                    <input
                      className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-200"
                      placeholder="Town / Area"
                      value={newAddress.Town}
                      onChange={(e) =>
                        setNewAddress((p) => ({ ...p, Town: e.target.value }))
                      }
                    />
                    <input
                      className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-200"
                      placeholder="Landmark (optional)"
                      value={newAddress.LandMark}
                      onChange={(e) =>
                        setNewAddress((p) => ({ ...p, LandMark: e.target.value }))
                      }
                    />
                    <textarea
                      className="border p-3 rounded-lg md:col-span-2 min-h-24 focus:outline-none focus:ring-2 focus:ring-orange-200"
                      placeholder="Full Address"
                      value={newAddress.FullAddress}
                      onChange={(e) =>
                        setNewAddress((p) => ({
                          ...p,
                          FullAddress: e.target.value,
                        }))
                      }
                      required
                    />
                    <button className="md:col-span-2 bg-black text-white py-3 rounded-lg hover:bg-gray-800 shadow-sm">
                      Save Address
                    </button>
                  </form>
                </SectionCard>

                <SectionCard title="Saved Addresses" subtitle="Manage your saved addresses.">
                  {addresses.length === 0 ? (
                    <p className="text-gray-600">No addresses yet.</p>
                  ) : (
                    <div className="grid md:grid-cols-2 gap-4">
                      {addresses.map((a) => (
                        <div
                          key={a.id}
                          className="border rounded-2xl p-5 flex flex-col gap-2 hover:shadow-sm transition bg-white"
                        >
                          <div className="flex items-center justify-between">
                            <p className="font-semibold">
                              {a.FirstName} {a.LastName}
                            </p>
                            {defaultAddressId === a.id ? (
                              <Badge tone="green">Default</Badge>
                            ) : (
                              <button
                                onClick={() => setDefaultAddress(a.id)}
                                className="text-xs border px-3 py-1.5 rounded-full hover:bg-gray-50"
                              >
                                Set Default
                              </button>
                            )}
                          </div>
                          <p className="text-sm text-gray-600">{a.Phone}</p>
                          <p className="text-sm text-gray-600">
                            {a.FullAddress}
                          </p>
                          <p className="text-sm text-gray-600">
                            {a.city} - {a.Pincode}
                          </p>
                          <button
                            onClick={() => removeAddress(a.id)}
                            className="mt-3 text-sm text-red-600 border border-red-200 rounded-lg py-2 hover:bg-red-50"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </SectionCard>
              </>
            )}

            {activeSection === "unpaid" && (
              <SectionCard
                title="Unpaid Orders (COD)"
                subtitle="Complete payment for COD orders with UPI or card, then move them to processing."
              >
                {unpaidOrders.length === 0 ? (
                  <p className="text-gray-600">No unpaid COD orders.</p>
                ) : (
                  <div className="space-y-5">
                    <div className="space-y-3">
                      {unpaidOrders.map((o) => (
                        <div key={o.id} className="border rounded-2xl p-5 bg-white">
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                            <div>
                              <p className="font-semibold">Order #{o.id}</p>
                              <p className="text-sm text-gray-600">
                                {new Date(o.createdAt).toLocaleString()}
                              </p>
                              <p className="text-sm text-gray-600">Total: {formatMoney(o.total)}</p>
                            </div>
                            <button
                              className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800"
                              onClick={() => startOrderPayment(o.id)}
                            >
                              Pay Now
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {selectedUnpaidOrder && (
                      <div className="border rounded-2xl p-5 bg-gray-50">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                          <h3 className="font-semibold">Payment for Order #{selectedUnpaidOrder.id}</h3>
                          <Badge tone={adminPaymentFlow.status === "success" ? "green" : "orange"}>
                            {adminPaymentFlow.status === "success"
                              ? "Payment successful"
                              : `Total ${formatMoney(selectedUnpaidOrder.total)}`}
                          </Badge>
                        </div>

                        {adminPaymentFlow.status !== "success" && adminPayStep === "payment" && (
                          <div className="space-y-4">
                            <div className="grid sm:grid-cols-3 gap-3">
                              {["UPI", "Debit Card", "Credit Card"].map((method) => (
                                <button
                                  key={method}
                                  onClick={() => {
                                    setAdminPaymentMethod(method);
                                    setAdminSelectedBank("");
                                    setAdminUpiId("");
                                    setIsAdminUpiAdded(false);
                                    setAdminCardDetails({
                                      cardNumber: "",
                                      nameOnCard: "",
                                      expiryDate: "",
                                      cvv: "",
                                    });
                                    resetAdminPaymentFlow();
                                  }}
                                  className={`border rounded-xl px-3 py-3 text-sm ${
                                    adminPaymentMethod === method
                                      ? "border-black bg-black text-white"
                                      : "bg-white hover:bg-gray-100"
                                  }`}
                                >
                                  {method}
                                </button>
                              ))}
                            </div>

                            {adminPaymentMethod === "UPI" && (
                              <div className="space-y-3">
                                <div className="grid sm:grid-cols-2 gap-3">
                                  <select
                                    value={adminUpiApp}
                                    onChange={(e) => setAdminUpiApp(e.target.value)}
                                    className="border rounded-lg p-3 bg-white"
                                  >
                                    {[
                                      "PhonePe",
                                      "Google Pay",
                                      "Slice",
                                      "Paytm",
                                      "Amazon Pay",
                                      "Navi UPI",
                                      "BharatPay",
                                      "SuperMoney",
                                    ].map((app) => (
                                      <option key={app} value={app}>
                                        {app}
                                      </option>
                                    ))}
                                  </select>
                                  <div className="flex gap-2">
                                    <input
                                      type="text"
                                      value={adminUpiId}
                                      onChange={(e) => {
                                        setAdminUpiId(e.target.value);
                                        setIsAdminUpiAdded(false);
                                      }}
                                      placeholder="Enter UPI ID (name@bank)"
                                      className="border rounded-lg p-3 flex-1 bg-white"
                                    />
                                    <button
                                      onClick={addAdminUpiId}
                                      className="border rounded-lg px-4 py-3 bg-white hover:bg-gray-100"
                                    >
                                      Add
                                    </button>
                                  </div>
                                </div>
                                <p className="text-xs text-gray-600">
                                  Selected app: {adminUpiApp}
                                  {isAdminUpiAdded ? " • UPI ID added" : ""}
                                </p>
                              </div>
                            )}

                            {(adminPaymentMethod === "Debit Card" || adminPaymentMethod === "Credit Card") && (
                              <div className="grid md:grid-cols-2 gap-3">
                                <select
                                  value={adminSelectedBank}
                                  onChange={(e) => setAdminSelectedBank(e.target.value)}
                                  className="border rounded-lg p-3 bg-white md:col-span-2"
                                >
                                  <option value="">Select Bank</option>
                                  {(adminPaymentMethod === "Debit Card" ? DEBIT_BANKS : CREDIT_BANKS).map((bank) => (
                                    <option key={bank} value={bank}>
                                      {bank}
                                    </option>
                                  ))}
                                </select>
                                <input
                                  name="cardNumber"
                                  value={adminCardDetails.cardNumber}
                                  onChange={handleAdminCardInput}
                                  placeholder="16-digit card number"
                                  className="border rounded-lg p-3 bg-white"
                                />
                                <input
                                  name="nameOnCard"
                                  value={adminCardDetails.nameOnCard}
                                  onChange={handleAdminCardInput}
                                  placeholder="Name on card"
                                  className="border rounded-lg p-3 bg-white"
                                />
                                <input
                                  name="expiryDate"
                                  value={adminCardDetails.expiryDate}
                                  onChange={handleAdminCardInput}
                                  placeholder="MM/YY"
                                  className="border rounded-lg p-3 bg-white"
                                />
                                <input
                                  name="cvv"
                                  value={adminCardDetails.cvv}
                                  onChange={handleAdminCardInput}
                                  placeholder="CVV"
                                  className="border rounded-lg p-3 bg-white"
                                />
                                {adminCardNetwork && (
                                  <p className="text-xs text-gray-600 md:col-span-2">
                                    Detected card network: <span className="font-semibold">{adminCardNetwork}</span>
                                  </p>
                                )}
                              </div>
                            )}

                            <button
                              onClick={initiateAdminOrderPayment}
                              className="w-full sm:w-auto bg-black text-white px-5 py-3 rounded-lg hover:bg-gray-800"
                            >
                              Continue to Pay
                            </button>
                          </div>
                        )}

                        {adminPayStep === "otp" && adminPaymentFlow.status !== "success" && (
                          <div className="space-y-3">
                            <p className="text-sm text-gray-700">
                              OTP sent for card verification. (Demo OTP:{" "}
                              <span className="font-semibold">{adminPaymentFlow.otp}</span>)
                            </p>
                            <div className="flex flex-col sm:flex-row gap-2">
                              <input
                                value={adminPaymentFlow.enteredOtp}
                                onChange={(e) =>
                                  setAdminPaymentFlow((prev) => ({
                                    ...prev,
                                    enteredOtp: e.target.value.replace(/\D/g, "").slice(0, 6),
                                  }))
                                }
                                placeholder="Enter 6-digit OTP"
                                className="border rounded-lg p-3 bg-white"
                              />
                              <button
                                onClick={verifyAdminOtp}
                                className="bg-black text-white px-4 py-3 rounded-lg hover:bg-gray-800"
                              >
                                Verify OTP
                              </button>
                              <button
                                onClick={resetAdminPaymentFlow}
                                className="border px-4 py-3 rounded-lg hover:bg-gray-100"
                              >
                                Back
                              </button>
                            </div>
                          </div>
                        )}

                        {adminPayStep === "upi_wait" && adminPaymentFlow.status !== "success" && (
                          <div className="space-y-3">
                            <p className="text-sm text-gray-700">
                              Payment request sent to {adminUpiApp} ({adminUpiId || "UPI ID"}).
                            </p>
                            <p className="text-sm text-gray-700">
                              Time remaining:{" "}
                              <span className="font-semibold">
                                {String(Math.floor(adminPaymentFlow.expiresIn / 60)).padStart(2, "0")}:
                                {String(adminPaymentFlow.expiresIn % 60).padStart(2, "0")}
                              </span>
                            </p>
                            <div className="flex flex-col sm:flex-row gap-2">
                              <button
                                onClick={approveAdminUpiPayment}
                                className="bg-black text-white px-4 py-3 rounded-lg hover:bg-gray-800"
                                disabled={adminPaymentFlow.expiresIn <= 0}
                              >
                                I have completed payment
                              </button>
                              <button
                                onClick={resetAdminPaymentFlow}
                                className="border px-4 py-3 rounded-lg hover:bg-gray-100"
                              >
                                Back
                              </button>
                            </div>
                            {adminPaymentFlow.expiresIn <= 0 && (
                              <p className="text-sm text-red-600">UPI request expired. Please retry.</p>
                            )}
                          </div>
                        )}

                        {adminPaymentFlow.status === "success" && (
                          <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                            <p className="font-semibold text-green-700">Payment successful</p>
                            <p className="text-sm text-green-700 mt-1">
                              Order moved to Processing section.
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </SectionCard>
            )}

            {activeSection === "processing" && (
              <SectionCard
                title="Processing Orders"
                subtitle="Orders currently being prepared and shipped."
              >
                {filteredOrders("processing").length === 0 ? (
                  <p className="text-gray-600">No processing orders.</p>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders("processing").map((o) => (
                      <div key={o.id} className="border rounded-2xl p-5 bg-white">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-semibold">Order #{o.id}</p>
                            <p className="text-sm text-gray-600">
                              Payment: {o.paymentMethod}
                            </p>
                            <p className="text-sm text-gray-600">
                              Total: {formatMoney(o.total)}
                            </p>
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <button
                              className="border px-4 py-2 rounded-lg hover:bg-gray-50"
                              onClick={() => updateOrderStatus(o.id, "return")}
                            >
                              Mark Return
                            </button>
                            <button
                              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                              onClick={() => updateOrderStatus(o.id, "shipped")}
                            >
                              Mark Shipped
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>
            )}

            {activeSection === "shipped" && (
              <SectionCard
                title="Shipped Orders"
                subtitle="Orders dispatched and currently in transit."
              >
                {filteredOrders("shipped").length === 0 ? (
                  <p className="text-gray-600">No shipped orders.</p>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders("shipped").map((o) => (
                      <div key={o.id} className="border rounded-2xl p-5 bg-white">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <FiTruck className="text-gray-500" />
                              <p className="font-semibold">Order #{o.id}</p>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">
                              Shipped on {new Date(o.updatedAt || o.createdAt).toLocaleString()}
                            </p>
                            <p className="text-sm text-gray-600">
                              Total: {formatMoney(o.total)}
                            </p>
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <button
                              className="border px-4 py-2 rounded-lg hover:bg-gray-50"
                              onClick={() => updateOrderStatus(o.id, "return")}
                            >
                              Mark Return
                            </button>
                            <button
                              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                              onClick={() => updateOrderStatus(o.id, "delivered")}
                            >
                              Mark Delivered
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>
            )}

            {activeSection === "delivered" && (
              <SectionCard title="Delivered Orders" subtitle="Completed deliveries.">
                {filteredOrders("delivered").length === 0 ? (
                  <p className="text-gray-600">No delivered orders.</p>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders("delivered").map((o) => (
                      <div key={o.id} className="border rounded-2xl p-5 bg-white">
                        <p className="font-semibold">Order #{o.id}</p>
                        <p className="text-sm text-gray-600">
                          Delivered on {new Date(o.updatedAt || o.createdAt).toLocaleString()}
                        </p>
                        <p className="text-sm text-gray-600">
                          Total: {formatMoney(o.total)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>
            )}

            {activeSection === "return" && (
              <SectionCard title="Return Orders" subtitle="Return requests and refunds.">
                {filteredOrders("return").length === 0 ? (
                  <p className="text-gray-600">No return requests.</p>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders("return").map((o) => (
                      <div key={o.id} className="border rounded-2xl p-5 bg-white">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-semibold">Order #{o.id}</p>
                            <p className="text-sm text-gray-600">
                              Status: Return requested
                            </p>
                            <p className="text-sm text-gray-600">
                              Total: {formatMoney(o.total)}
                            </p>
                          </div>
                          <button
                            className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800"
                            onClick={() => updateOrderStatus(o.id, "refunded")}
                          >
                            Mark Refunded
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>
            )}

            {activeSection === "wallet" && (
              <SectionCard
                title="Wallet"
                subtitle="Add money to your wallet and use it during checkout."
              >
                <div className="flex items-center justify-between mb-4">
                  <p className="text-gray-600">Available balance</p>
                  <p className="text-2xl font-bold">{formatMoney(walletBalance)}</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="number"
                    min="0"
                    placeholder="Add amount"
                    value={walletAmount}
                    onChange={(e) => setWalletAmount(e.target.value)}
                    className="border p-3 rounded-lg flex-1 focus:outline-none focus:ring-2 focus:ring-orange-200"
                  />
                  <button
                    className="bg-black text-white px-5 py-3 rounded-lg hover:bg-gray-800"
                    onClick={async () => {
                      const amt = Number(walletAmount);
                      if (!amt || amt <= 0) return;
                      try {
                        const { balance } = await api.addWallet(userEmail, amt);
                        setWalletBalance(Number(balance || 0));
                        localStorage.setItem("walletBalance", String(balance || 0));
                        setWalletAmount("");
                        alert("Wallet updated");
                      } catch (error) {
                        alert(error.message || "Unable to add money");
                      }
                    }}
                  >
                    Add Money
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-3">
                  Wallet balance can be used during checkout.
                </p>
              </SectionCard>
            )}

            {activeSection === "profile" && (
              <SectionCard
                title="My Profile"
                subtitle="Manage your personal details and confirm your profile."
              >
                <div className="grid md:grid-cols-2 gap-4">
                  <input
                    className="border rounded-lg p-3"
                    placeholder="Full Name"
                    value={profileForm.fullName}
                    onChange={(e) =>
                      setProfileForm((prev) => ({ ...prev, fullName: e.target.value }))
                    }
                  />
                  <select
                    className="border rounded-lg p-3"
                    value={profileForm.gender}
                    onChange={(e) =>
                      setProfileForm((prev) => ({ ...prev, gender: e.target.value }))
                    }
                  >
                    <option value="">Select Gender</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Other</option>
                    <option value="prefer_not_to_say">Prefer not to say</option>
                  </select>
                  <input
                    type="date"
                    className="border rounded-lg p-3"
                    value={profileForm.birthday}
                    onChange={(e) =>
                      setProfileForm((prev) => ({ ...prev, birthday: e.target.value }))
                    }
                  />
                </div>
                <button
                  onClick={saveProfile}
                  className="mt-4 bg-black text-white px-5 py-3 rounded-lg hover:bg-gray-800"
                >
                  Confirm Profile
                </button>
              </SectionCard>
            )}

            {activeSection === "settings" && (
              <div className="space-y-6">
                <SectionCard
                  title="Change Phone Number"
                  subtitle="Update your phone number with OTP verification."
                >
                  <div className="grid md:grid-cols-[1fr,auto] gap-3">
                    <input
                      className="border rounded-lg p-3"
                      placeholder="Enter new 10-digit phone number"
                      value={phoneState.phone}
                      onChange={(e) =>
                        setPhoneState((prev) => ({
                          ...prev,
                          phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                          verified: false,
                          stage: "idle",
                        }))
                      }
                    />
                    <button
                      onClick={sendPhoneOtp}
                      className="border rounded-lg px-4 py-3 hover:bg-gray-50"
                    >
                      Send OTP
                    </button>
                  </div>
                  {phoneState.stage === "otp_sent" && (
                    <div className="mt-3 space-y-3">
                      <p className="text-xs text-gray-600">
                        Demo OTP: <span className="font-semibold">{phoneState.sentOtp}</span>
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          className="border rounded-lg p-3"
                          placeholder="Enter OTP"
                          value={phoneState.otp}
                          onChange={(e) =>
                            setPhoneState((prev) => ({
                              ...prev,
                              otp: e.target.value.replace(/\D/g, "").slice(0, 6),
                            }))
                          }
                        />
                        <button
                          onClick={verifyPhoneOtp}
                          className="bg-black text-white px-4 py-3 rounded-lg hover:bg-gray-800"
                        >
                          Verify OTP
                        </button>
                      </div>
                    </div>
                  )}
                  {phoneState.verified && (
                    <p className="mt-3 text-sm text-green-700">Phone number verified.</p>
                  )}
                </SectionCard>

                <SectionCard
                  title="Change Email"
                  subtitle="Update your email with OTP verification."
                >
                  <div className="grid md:grid-cols-[1fr,auto] gap-3">
                    <input
                      className="border rounded-lg p-3"
                      placeholder="Enter new email"
                      value={emailState.email}
                      onChange={(e) =>
                        setEmailState((prev) => ({
                          ...prev,
                          email: e.target.value,
                          verified: false,
                          stage: "idle",
                        }))
                      }
                    />
                    <button
                      onClick={sendEmailOtp}
                      className="border rounded-lg px-4 py-3 hover:bg-gray-50"
                    >
                      Send OTP
                    </button>
                  </div>
                  {emailState.stage === "otp_sent" && (
                    <div className="mt-3 space-y-3">
                      <p className="text-xs text-gray-600">
                        Demo OTP: <span className="font-semibold">{emailState.sentOtp}</span>
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          className="border rounded-lg p-3"
                          placeholder="Enter OTP"
                          value={emailState.otp}
                          onChange={(e) =>
                            setEmailState((prev) => ({
                              ...prev,
                              otp: e.target.value.replace(/\D/g, "").slice(0, 6),
                            }))
                          }
                        />
                        <button
                          onClick={verifyEmailOtp}
                          className="bg-black text-white px-4 py-3 rounded-lg hover:bg-gray-800"
                        >
                          Verify OTP
                        </button>
                      </div>
                    </div>
                  )}
                  {emailState.verified && (
                    <p className="mt-3 text-sm text-green-700">Email verified.</p>
                  )}
                </SectionCard>

                <SectionCard
                  title="Delete My Account"
                  subtitle="Permanently remove your account data from this device."
                >
                  <button
                    onClick={deleteMyAccount}
                    className="bg-red-600 text-white px-5 py-3 rounded-lg hover:bg-red-700"
                  >
                    Delete My Account
                  </button>
                </SectionCard>
              </div>
            )}

            {activeSection === "reviews" && (
              <SectionCard
                title="My Reviews"
                subtitle="Review delivered products and manage your submitted feedback."
              >
                <div className="space-y-8">
                  <div>
                    <h3 className="font-semibold mb-3">Products To Be Reviewed</h3>
                    {candidateReviewItems.length === 0 ? (
                      <p className="text-gray-600">No delivered products pending review.</p>
                    ) : (
                      <div className="space-y-4">
                        {candidateReviewItems.map((item) => {
                          const draft = reviewDrafts[item.key] || { rating: 5, comment: "", image: "" };
                          return (
                            <div key={item.key} className="border rounded-2xl p-4 bg-white">
                              <div className="flex flex-col md:flex-row gap-4">
                                {item.image ? (
                                  <img
                                    src={item.image}
                                    alt={item.productName}
                                    className="w-20 h-20 rounded-lg object-cover border"
                                  />
                                ) : (
                                  <div className="w-20 h-20 rounded-lg border bg-gray-100 flex items-center justify-center text-xs text-gray-500">
                                    No Image
                                  </div>
                                )}
                                <div className="flex-1 space-y-3">
                                  <div>
                                    <p className="font-semibold">{item.productName}</p>
                                    <p className="text-xs text-gray-600">
                                      Order #{item.orderId}
                                      {item.size ? ` • Size ${item.size}` : ""}
                                    </p>
                                  </div>
                                  <div className="grid sm:grid-cols-2 gap-3">
                                    <select
                                      value={draft.rating}
                                      onChange={(e) =>
                                        setReviewDrafts((prev) => ({
                                          ...prev,
                                          [item.key]: { ...draft, rating: Number(e.target.value) },
                                        }))
                                      }
                                      className="border rounded-lg p-3"
                                    >
                                      {[5, 4, 3, 2, 1].map((r) => (
                                        <option key={r} value={r}>
                                          {r} Star{r > 1 ? "s" : ""}
                                        </option>
                                      ))}
                                    </select>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={(e) => onReviewImageSelect(item.key, e.target.files?.[0])}
                                      className="border rounded-lg p-2"
                                    />
                                  </div>
                                  <textarea
                                    value={draft.comment}
                                    onChange={(e) =>
                                      setReviewDrafts((prev) => ({
                                        ...prev,
                                        [item.key]: { ...draft, comment: e.target.value },
                                      }))
                                    }
                                    placeholder="Write your review"
                                    className="border rounded-lg p-3 w-full min-h-24"
                                  />
                                  {draft.image ? (
                                    <img
                                      src={draft.image}
                                      alt="Preview"
                                      className="w-20 h-20 rounded-lg object-cover border"
                                    />
                                  ) : null}
                                  <button
                                    onClick={() => submitReview(item)}
                                    className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800"
                                  >
                                    Submit Review
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">Already Reviewed</h3>
                    {reviewedItems.length === 0 ? (
                      <p className="text-gray-600">You have not submitted any reviews yet.</p>
                    ) : (
                      <div className="space-y-4">
                        {reviewedItems.map((review) => (
                          <div key={review.id} className="border rounded-2xl p-4 bg-white">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <p className="font-semibold">{review.productName}</p>
                                <p className="text-xs text-gray-600">
                                  {"★".repeat(Number(review.rating || 0))}
                                  {"☆".repeat(5 - Number(review.rating || 0))}
                                  {review.size ? ` • Size ${review.size}` : ""}
                                </p>
                                <p className="text-sm text-gray-700 mt-2">{review.comment}</p>
                                <p className="text-xs text-gray-500 mt-2">
                                  {new Date(review.createdAt).toLocaleString()}
                                </p>
                              </div>
                              {review.image ? (
                                <img
                                  src={review.image}
                                  alt={review.productName}
                                  className="w-16 h-16 rounded-lg object-cover border"
                                />
                              ) : null}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </SectionCard>
            )}

            {activeSection === "support" && (
              <SectionCard title="Customer Service" subtitle="We’re here to help.">
                <p className="text-gray-700">
                  Need help? Contact us at <span className="font-semibold">support@maison.com</span>{" "}
                  or call <span className="font-semibold">+91 90000 00000</span>.
                </p>
                <ul className="list-disc pl-5 mt-4 text-gray-700 space-y-1">
                  <li>Order tracking and delivery support</li>
                  <li>Payment issues</li>
                  <li>Returns and refunds</li>
                  <li>Size exchange assistance</li>
                </ul>
                <form
                  className="mt-5 grid gap-3"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!userEmail) {
                      alert("Please sign in first");
                      return;
                    }
                    try {
                      await api.createSupportTicket({
                        userEmail,
                        subject: supportForm.subject,
                        message: supportForm.message,
                      });
                      setSupportForm({ subject: "", message: "" });
                      alert("Support request submitted");
                    } catch (error) {
                      alert(error.message || "Unable to submit support request");
                    }
                  }}
                >
                  <input
                    className="border p-3 rounded-lg"
                    placeholder="Subject"
                    value={supportForm.subject}
                    onChange={(e) =>
                      setSupportForm((p) => ({ ...p, subject: e.target.value }))
                    }
                    required
                  />
                  <textarea
                    className="border p-3 rounded-lg min-h-24"
                    placeholder="Describe your issue"
                    value={supportForm.message}
                    onChange={(e) =>
                      setSupportForm((p) => ({ ...p, message: e.target.value }))
                    }
                    required
                  />
                  <button className="bg-black text-white py-3 rounded-lg hover:bg-gray-800">
                    Submit Ticket
                  </button>
                </form>
              </SectionCard>
            )}

            {activeSection === "return-policy" && (
              <SectionCard title="Return Policy" subtitle="Quick overview of returns.">
                <p className="text-gray-700">
                  Returns are accepted within 7 days of delivery for unused items with original tags.
                </p>
              </SectionCard>
            )}

            {activeSection === "refund-policy" && (
              <SectionCard title="Refund Policy" subtitle="Quick overview of refunds.">
                <p className="text-gray-700">
                  Refunds are processed within 5–7 business days after return pickup is completed.
                </p>
              </SectionCard>
            )}

            {activeSection === "shipping-policy" && (
              <SectionCard title="Shipping & Delivery" subtitle="Delivery timelines and shipping charges.">
                <p className="text-gray-700">
                  Standard delivery is 3–7 days depending on your location. Orders above ₹799 get free shipping.
                </p>
              </SectionCard>
            )}

            {activeSection === "more" && (
              <SectionCard title="More" subtitle="Legal and privacy information.">
                <div className="space-y-3 text-gray-700">
                  <div>
                    <p className="font-semibold">Terms & Conditions</p>
                    <p className="text-sm">By using MAISON, you agree to our terms and conditions.</p>
                  </div>
                  <div>
                    <p className="font-semibold">Privacy Notice</p>
                    <p className="text-sm">
                      We respect your privacy and only use data to improve your shopping experience.
                    </p>
                  </div>
                </div>
              </SectionCard>
            )}

            {activeSection === "about" && (
              <SectionCard title="About Us" subtitle="Learn about MAISON.">
                <div
                  className="rounded-2xl overflow-hidden border border-gray-100"
                  style={{
                    backgroundImage: "url(/about/about-hero.png)",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                >
                  <div className="bg-black/45">
                    <div className="p-6 md:p-10 grid md:grid-cols-2 gap-6 items-start">
                      <div className="bg-white/90 backdrop-blur rounded-2xl p-5">
                        <h3 className="text-lg font-bold text-gray-900">Our Story</h3>
                        <p className="text-sm text-gray-700 mt-2 leading-relaxed">
                          MAISON is a modern fashion destination built for everyday style and
                          effortless shopping. We curate versatile collections for Men, Women, Kids,
                          and Accessories—focused on comfort, quality, and timeless design.
                        </p>
                        <p className="text-sm text-gray-700 mt-3 leading-relaxed">
                          From seasonal drops to essentials, our goal is simple: help you discover
                          pieces you’ll love, delivered with a smooth experience—from browsing and
                          secure checkout to reliable delivery and responsive support.
                        </p>
                        <p className="text-sm text-gray-700 mt-3 leading-relaxed">
                          We’re constantly improving our catalog, sizing, and service so your next
                          order feels better than the last.
                        </p>
                      </div>

                      <div className="text-white">
                        <h3 className="text-2xl font-extrabold tracking-tight">
                          Style that feels personal.
                        </h3>
                        <p className="text-sm text-white/90 mt-2 leading-relaxed">
                          Thoughtfully curated products, transparent pricing, and policies designed
                          for peace of mind.
                        </p>
                        <div className="mt-5 grid grid-cols-2 gap-3">
                          <div className="bg-white/15 border border-white/20 rounded-xl p-4">
                            <p className="text-xs text-white/80">Categories</p>
                            <p className="font-bold mt-1">Men • Women • Kids</p>
                          </div>
                          <div className="bg-white/15 border border-white/20 rounded-xl p-4">
                            <p className="text-xs text-white/80">Focus</p>
                            <p className="font-bold mt-1">Quality • Fit • Value</p>
                          </div>
                          <div className="bg-white/15 border border-white/20 rounded-xl p-4">
                            <p className="text-xs text-white/80">Shipping</p>
                            <p className="font-bold mt-1">Fast & Reliable</p>
                          </div>
                          <div className="bg-white/15 border border-white/20 rounded-xl p-4">
                            <p className="text-xs text-white/80">Support</p>
                            <p className="font-bold mt-1">Customer-first</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </SectionCard>
            )}
          </main>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default AdminPage;

