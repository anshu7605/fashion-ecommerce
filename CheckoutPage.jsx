import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../layout/NavBar";
import Footer from "../layout/Footer";
import { api } from "../lib/api";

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

const UPI_APPS = [
  {
    name: "PhonePe",
    logo: "/payment-logos/phonepe.png",
  },
  {
    name: "Google Pay",
    logo: "/payment-logos/googlepay.png",
  },
  {
    name: "Slice",
    logo: "/payment-logos/slice.png",
  },
  {
    name: "Paytm",
    logo: "/payment-logos/paytm.png",
  },
  {
    name: "Amazon Pay",
    logo: "/payment-logos/amazonpay.png",
  },
  {
    name: "Navi UPI",
    logo: "/payment-logos/navi.png",
  },
  {
    name: "BharatPay",
    logo: "/payment-logos/bharatpay.png",
  },
  {
    name: "SuperMoney",
    logo: "/payment-logos/supermoney.png",
  },
];

const CheckoutPage = () => {
  const navigate = useNavigate();
  const userEmail = localStorage.getItem("userEmail") || "";
  const [cart, setCart] = useState([]);
  const [address, setAddress] = useState(null);
  const [payment, setPayment] = useState("COD");
  const [upiApp, setUpiApp] = useState("PhonePe");
  const [upiId, setUpiId] = useState("");
  const [isUpiAdded, setIsUpiAdded] = useState(false);
  const [selectedBank, setSelectedBank] = useState("");
  const [cardDetails, setCardDetails] = useState({
    cardNumber: "",
    nameOnCard: "",
    expiryDate: "",
    cvv: "",
  });
  const [discount, setDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [paymentFlow, setPaymentFlow] = useState({
    status: "idle",
    requestId: "",
    otp: "",
    enteredOtp: "",
    isVerified: false,
    expiresIn: 600,
  });
  const [checkoutStep, setCheckoutStep] = useState("payment");
  const [razorpayConfig, setRazorpayConfig] = useState({ enabled: false, keyId: "" });
  const [isOpeningGateway, setIsOpeningGateway] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const cfg = await api.getRazorpayConfig();
        if (!cancelled) setRazorpayConfig({ enabled: Boolean(cfg?.enabled), keyId: cfg?.keyId || "" });
      } catch {
        if (!cancelled) setRazorpayConfig({ enabled: false, keyId: "" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
    const savedAddress = JSON.parse(localStorage.getItem("address"));
    const savedDiscount = JSON.parse(localStorage.getItem("discount")) || 0;
    const savedCoupon = localStorage.getItem("appliedCoupon") || "";

    setCart(savedCart);
    setAddress(savedAddress);
    setDiscount(savedDiscount);
    setAppliedCoupon(savedCoupon);
  }, []);

  useEffect(() => {
    const loadAddressFromApi = async () => {
      if (address || !userEmail) return;
      try {
        const { addresses } = await api.getAddresses(userEmail);
        if (addresses?.length) {
          const latest = addresses[0];
          setAddress(latest);
          localStorage.setItem("address", JSON.stringify(latest));
        }
      } catch {
        // fallback to existing local data
      }
    };
    loadAddressFromApi();
  }, [address, userEmail]);

  useEffect(() => {
    if (checkoutStep !== "upi_wait") return;
    const timer = setInterval(() => {
      setPaymentFlow((prev) => {
        if (prev.expiresIn <= 1) {
          clearInterval(timer);
          return { ...prev, expiresIn: 0, status: "expired", isVerified: false };
        }
        return { ...prev, expiresIn: prev.expiresIn - 1 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [checkoutStep]);

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shipping = total > 799 ? 0 : 99;
  const codCharge = payment === "COD" ? 15 : 0;
  const finalTotal = total - discount + shipping + codCharge;

  const detectCardNetwork = (firstFourDigits) => {
    if (!/^\d{4}$/.test(firstFourDigits)) return "";
    const prefix4 = Number(firstFourDigits);
    const prefix3 = Number(firstFourDigits.slice(0, 3));
    const prefix2 = Number(firstFourDigits.slice(0, 2));
    const prefix1 = Number(firstFourDigits[0]);

    if (prefix1 === 4) return "Visa";
    if (
      (prefix2 >= 51 && prefix2 <= 55) ||
      (prefix4 >= 2221 && prefix4 <= 2720)
    )
      return "Mastercard";
    if (prefix2 === 34 || prefix2 === 37) return "American Express";
    if (
      [300, 301, 302, 303, 304, 305, 309].includes(prefix3) ||
      prefix2 === 36 ||
      prefix2 === 38 ||
      prefix2 === 39
    )
      return "Diners Club";
    if (
      (prefix4 >= 5085 && prefix4 <= 5089) ||
      (prefix4 >= 6069 && prefix4 <= 6079) ||
      (prefix4 >= 6521 && prefix4 <= 6522) ||
      (prefix4 >= 6528 && prefix4 <= 6530)
    )
      return "RuPay";
    return "";
  };

  const cardNetwork = detectCardNetwork(cardDetails.cardNumber.slice(0, 4));

  const handleCardInput = (event) => {
    const { name, value } = event.target;
    if (name === "cardNumber") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 16);
      setCardDetails((prev) => ({ ...prev, cardNumber: digitsOnly }));
      setPaymentFlow((prev) => ({ ...prev, status: "idle", isVerified: false }));
      return;
    }
    if (name === "cvv") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 4);
      setCardDetails((prev) => ({ ...prev, cvv: digitsOnly }));
      setPaymentFlow((prev) => ({ ...prev, status: "idle", isVerified: false }));
      return;
    }
    if (name === "expiryDate") {
      const cleaned = value.replace(/[^\d/]/g, "").slice(0, 5);
      setCardDetails((prev) => ({ ...prev, expiryDate: cleaned }));
      setPaymentFlow((prev) => ({ ...prev, status: "idle", isVerified: false }));
      return;
    }
    setCardDetails((prev) => ({ ...prev, [name]: value }));
    setPaymentFlow((prev) => ({ ...prev, status: "idle", isVerified: false }));
  };

  const resetPaymentFlow = () => {
    setPaymentFlow({
      status: "idle",
      requestId: "",
      otp: "",
      enteredOtp: "",
      isVerified: false,
      expiresIn: 600,
    });
    setCheckoutStep("payment");
  };

  const handlePaymentMethodChange = (method) => {
    setPayment(method);
    setSelectedBank("");
    if (method !== "UPI") {
      setUpiId("");
      setIsUpiAdded(false);
    }
    resetPaymentFlow();
  };

  const isValidUpiId = (value) => /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(value);

  const loadRazorpayScript = () =>
    new Promise((resolve, reject) => {
      if (typeof window === "undefined") {
        resolve();
        return;
      }
      if (window.Razorpay) {
        resolve();
        return;
      }
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("Could not load the payment gateway script."));
      document.body.appendChild(s);
    });

  const addUpiId = () => {
    if (!upiId.trim()) {
      alert("Please enter your UPI ID");
      return;
    }
    if (!isValidUpiId(upiId.trim())) {
      alert("Please enter a valid UPI ID (example: name@bank)");
      return;
    }
    setIsUpiAdded(true);
  };

  const validateCardDetails = () => {
    if (!selectedBank) {
      alert("Please select your bank");
      return false;
    }
    if (cardDetails.cardNumber.length !== 16) {
      alert("Please enter a valid 16-digit card number");
      return false;
    }
    if (!cardDetails.nameOnCard.trim()) {
      alert("Please enter the name on card");
      return false;
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardDetails.expiryDate)) {
      alert("Please enter expiry in MM/YY format");
      return false;
    }
    if (cardDetails.cvv.length < 3) {
      alert("Please enter a valid CVV");
      return false;
    }
    return true;
  };

  const openRazorpayCheckout = async () => {
    if (!address) {
      alert("Please add address first");
      return;
    }
    if (finalTotal < 1) {
      alert("Invalid order total");
      return;
    }
    if (payment === "UPI") {
      if (!isUpiAdded) {
        alert("Please click Add after entering your UPI ID");
        return;
      }
    }
    if (payment === "DEBIT_CARD" || payment === "CREDIT_CARD") {
      if (!selectedBank) {
        alert("Please select your bank or card provider");
        return;
      }
    }

    setIsOpeningGateway(true);
    try {
      await loadRazorpayScript();
      if (typeof window === "undefined" || !window.Razorpay) {
        throw new Error("Payment gateway is not available. Try refreshing the page.");
      }
      const { orderId, amount, currency, keyId } = await api.createRazorpayOrder({
        amountRupees: finalTotal,
        receipt: `maison_${(userEmail || "guest").replace(/[^a-zA-Z0-9@]/g, "_").slice(0, 24)}`,
      });
      if (!keyId) {
        throw new Error("Server did not return a payment key");
      }
      const contact = String(address.Phone || "")
        .replace(/\D/g, "")
        .slice(-10);
      const rzp = new window.Razorpay({
        key: keyId,
        amount: String(amount),
        currency: currency || "INR",
        name: "Maison",
        description: "Order payment",
        order_id: orderId,
        prefill: {
          email: userEmail,
          ...(contact.length === 10 ? { contact } : {}),
        },
        notes: {
          channel: payment,
          upi: payment === "UPI" ? upiId : "",
        },
        theme: { color: "#0a0a0a" },
        ...(payment === "UPI" && upiId.trim() ? { vpa: upiId.trim() } : {}),
        handler: (response) => {
          void (async () => {
            try {
              const v = await api.verifyRazorpayPayment({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
              if (!v.verified) {
                throw new Error("Payment could not be verified");
              }
              await completeOrder({
                razorpayOrderId: v.razorpayOrderId,
                razorpayPaymentId: v.razorpayPaymentId,
              });
            } catch (e) {
              alert(e.message || "Payment verification failed");
              setIsOpeningGateway(false);
            }
          })();
        },
        modal: {
          ondismiss: () => setIsOpeningGateway(false),
        },
      });
      rzp.on("payment.failed", (e) => {
        const d = e?.error;
        const msg =
          d?.description || d?.reason || d?.code || "Payment failed or was cancelled";
        alert(String(msg));
        setIsOpeningGateway(false);
      });
      rzp.open();
    } catch (e) {
      alert(e.message || "Could not start payment");
      setIsOpeningGateway(false);
    }
  };

  const initiatePayment = async () => {
    if (!address) {
      alert("Please add address first");
      return;
    }

    if (razorpayConfig.enabled) {
      await openRazorpayCheckout();
      return;
    }

    if (payment === "UPI") {
      if (!isUpiAdded) {
        alert("Please click Add after entering your UPI ID");
        return;
      }
      const requestId = `UPI${Date.now().toString().slice(-8)}`;
      setPaymentFlow({
        status: "request_sent",
        requestId,
        otp: "",
        enteredOtp: "",
        isVerified: false,
        expiresIn: 600,
      });
      setCheckoutStep("upi_wait");
      return;
    }

    if (payment === "DEBIT_CARD" || payment === "CREDIT_CARD") {
      if (!validateCardDetails()) return;
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      setPaymentFlow({
        status: "otp_sent",
        requestId: "",
        otp,
        enteredOtp: "",
        isVerified: false,
        expiresIn: 600,
      });
      setCheckoutStep("otp");
      return;
    }

    setPaymentFlow((prev) => ({ ...prev, status: "ready", isVerified: true }));
    setCheckoutStep("payment");
    await completeOrder();
  };

  const verifyOtp = async () => {
    if (paymentFlow.enteredOtp === paymentFlow.otp) {
      setPaymentFlow((prev) => ({ ...prev, status: "verified", isVerified: true }));
      setCheckoutStep("payment");
      await completeOrder();
      return;
    }
    alert("Incorrect OTP. Please try again.");
  };

  const approveUpiPayment = async () => {
    setPaymentFlow((prev) => ({ ...prev, status: "verified", isVerified: true }));
    setCheckoutStep("payment");
    await completeOrder();
  };

  const completeOrder = async (gatewayMeta) => {
    if (!userEmail) {
      alert("Please sign in first");
      return;
    }

    const hasRz =
      gatewayMeta?.razorpayOrderId &&
      gatewayMeta?.razorpayPaymentId;

    try {
      const { order } = await api.createOrder({
        userEmail,
        paymentMethod: payment,
        paymentLabel,
        upiId: payment === "UPI" ? upiId : "",
        upiApp: payment === "UPI" ? upiApp : "",
        bank: payment === "DEBIT_CARD" || payment === "CREDIT_CARD" ? selectedBank : "",
        address,
        items: cart.map((item) => ({
          id: item.id,
          name: item.name,
          price: Number(item.price),
          quantity: Number(item.quantity || 1),
          img: item.img,
          size: item.size,
        })),
        subtotal: Number(total),
        discount: Number(discount),
        shipping: Number(shipping),
        codCharge: Number(codCharge),
        total: Number(finalTotal),
        ...(hasRz
          ? {
              razorpayOrderId: gatewayMeta.razorpayOrderId,
              razorpayPaymentId: gatewayMeta.razorpayPaymentId,
            }
          : {}),
      });

      const localOrders = JSON.parse(localStorage.getItem("orders") || "[]");
      localStorage.setItem("orders", JSON.stringify([order, ...localOrders]));
    } catch (error) {
      alert(error.message || "Unable to place order");
      return;
    }

    localStorage.removeItem("cart");
    localStorage.removeItem("discount");
    localStorage.removeItem("appliedCoupon");
    navigate("/success", { replace: true });
  };

  const paymentLabel =
    payment === "UPI"
      ? `UPI (${upiApp})`
      : payment === "DEBIT_CARD"
      ? `Debit Card${selectedBank ? ` (${selectedBank})` : ""}`
      : payment === "CREDIT_CARD"
      ? `Credit Card${selectedBank ? ` (${selectedBank})` : ""}`
      : "Cash on Delivery";

  const formattedUpiTime = `${String(Math.floor(paymentFlow.expiresIn / 60)).padStart(
    2,
    "0"
  )}:${String(paymentFlow.expiresIn % 60).padStart(2, "0")}`;

  const placeOrder = async () => {
    if (!address) {
      alert("Please add address first");
      return;
    }
    if (payment === "COD") {
      await completeOrder();
      return;
    }
    await initiatePayment();
  };

  return (
    <>
      <NavBar />
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-center mb-10">Checkout</h1>

        {checkoutStep === "payment" ? (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="bg-white shadow-lg rounded-xl p-6">
              <h2 className="text-xl font-semibold mb-4">Delivery Address</h2>
              {address ? (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="font-semibold">
                    {address.FirstName} {address.LastName}
                  </p>
                  <p>{address.Phone}</p>
                  <p>{address.FullAddress}</p>
                  <p>
                    {address.city} - {address.Pincode}
                  </p>
                </div>
              ) : (
                <p className="text-red-500">No address found</p>
              )}
            </div>

            <div className="bg-white shadow-lg rounded-xl p-6">
              <h2 className="text-xl font-semibold mb-4">Items</h2>
              <div className="flex flex-col gap-4">
                {cart.map((item) => (
                  <div
                    key={`${item.id}-${item.size || "std"}`}
                    className="flex items-center gap-4 border-b pb-4"
                  >
                    <img
                      src={item.img}
                      className="w-20 h-20 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-gray-500">Qty: {item.quantity}</p>
                      {item.size && (
                        <p className="text-gray-500 text-sm">Size: {item.size}</p>
                      )}
                    </div>
                    <p className="font-bold text-orange-500">
                      ₹{item.price * item.quantity}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white shadow-lg rounded-xl p-6">
              <h2 className="text-xl font-semibold mb-4">Payment Method</h2>
              {razorpayConfig.enabled ? (
                <p className="text-sm text-green-800 bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
                  Live payments: UPI will open Razorpay with a request to your UPI ID (approve in your app). Cards are
                  entered only on Razorpay — your bank may send a real OTP to your phone (3D Secure).
                </p>
              ) : (
                (payment === "UPI" ||
                  payment === "DEBIT_CARD" ||
                  payment === "CREDIT_CARD") && (
                  <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
                    Demo mode: add{" "}
                    <code className="text-xs bg-amber-100 px-1 rounded">RAZORPAY_KEY_ID</code> and{" "}
                    <code className="text-xs bg-amber-100 px-1 rounded">RAZORPAY_KEY_SECRET</code> to the server
                    <code className="text-xs"> .env</code> for real UPI and card payments.
                  </p>
                )
              )}

              <div className="grid sm:grid-cols-2 gap-3">
                <label
                  className={`border p-3 rounded-lg flex items-center gap-2 cursor-pointer transition ${
                    payment === "COD" ? "border-black bg-gray-50" : "hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    value="COD"
                    checked={payment === "COD"}
                    onChange={(e) => handlePaymentMethodChange(e.target.value)}
                  />
                  Cash on Delivery (+ ₹15)
                </label>

                <label
                  className={`border p-3 rounded-lg flex items-center gap-2 cursor-pointer transition ${
                    payment === "UPI" ? "border-black bg-gray-50" : "hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    value="UPI"
                    checked={payment === "UPI"}
                    onChange={(e) => handlePaymentMethodChange(e.target.value)}
                  />
                  UPI Payment
                </label>

                <label
                  className={`border p-3 rounded-lg flex items-center gap-2 cursor-pointer transition ${
                    payment === "DEBIT_CARD" ? "border-black bg-gray-50" : "hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    value="DEBIT_CARD"
                    checked={payment === "DEBIT_CARD"}
                    onChange={(e) => handlePaymentMethodChange(e.target.value)}
                  />
                  Debit Card
                </label>

                <label
                  className={`border p-3 rounded-lg flex items-center gap-2 cursor-pointer transition ${
                    payment === "CREDIT_CARD"
                      ? "border-black bg-gray-50"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    value="CREDIT_CARD"
                    checked={payment === "CREDIT_CARD"}
                    onChange={(e) => handlePaymentMethodChange(e.target.value)}
                  />
                  Credit Card
                </label>
              </div>

              {payment === "UPI" && (
                <div className="mt-5 space-y-4">
                  <div>
                    <h3 className="font-medium mb-2">UPI ID</h3>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => {
                          setUpiId(e.target.value);
                          setIsUpiAdded(false);
                          resetPaymentFlow();
                        }}
                        placeholder="example@bank"
                        className="w-full border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-200"
                      />
                      <button
                        type="button"
                        onClick={addUpiId}
                        className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800"
                      >
                        Add
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      {razorpayConfig.enabled
                        ? "On payment, Razorpay will open — approve the request in PhonePe, Google Pay, or your bank UPI app."
                        : "We’ll send a collect request to this UPI ID (demo until Razorpay is configured)."}
                    </p>
                    {isUpiAdded && (
                      <p className="text-xs text-green-600 mt-1">UPI ID added successfully.</p>
                    )}
                  </div>

                  <div>
                    <h3 className="font-medium mb-3">Choose UPI App</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {UPI_APPS.map((app) => (
                      <button
                        type="button"
                        key={app.name}
                        onClick={() => {
                          setUpiApp(app.name);
                          resetPaymentFlow();
                        }}
                        className={`border rounded-lg px-3 py-2 text-sm flex items-center gap-2 transition ${
                          upiApp === app.name
                            ? "bg-black text-white border-black shadow-sm"
                            : "bg-white hover:bg-gray-50"
                        }`}
                      >
                        <img
                          src={app.logo}
                          alt={app.name}
                          className="w-5 h-5 rounded-full object-cover bg-white"
                        />
                        <span className="truncate">{app.name}</span>
                      </button>
                    ))}
                  </div>
                  </div>
                </div>
              )}

              {(payment === "DEBIT_CARD" || payment === "CREDIT_CARD") && (
                <div className="mt-5 space-y-4">
                  <div>
                    <h3 className="font-medium mb-3">
                      {payment === "DEBIT_CARD"
                        ? "Select Debit Card Bank"
                        : "Select Credit Card Provider"}
                    </h3>
                    <select
                      value={selectedBank}
                      onChange={(e) => {
                        setSelectedBank(e.target.value);
                        resetPaymentFlow();
                      }}
                      className="w-full border p-3 rounded-lg"
                    >
                      <option value="">Select an option</option>
                      {(payment === "DEBIT_CARD"
                        ? DEBIT_BANKS
                        : CREDIT_BANKS
                      ).map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                    </select>
                  </div>
                  {razorpayConfig.enabled && (
                    <p className="text-sm text-gray-600">
                      Card number, expiry, and CVV are not collected on this site. After you place the order, enter them
                      on Razorpay — your bank will send any OTP to your registered phone.
                    </p>
                  )}

                  {!razorpayConfig.enabled && (
                  <div className="border rounded-xl p-4 bg-gray-50">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold">Card Details</h3>
                      <div className="flex items-center gap-2">
                        <img
                          src="/payment-logos/visa.png"
                          alt="Visa"
                          className="h-6 w-auto object-contain bg-white border rounded px-1"
                        />
                        <img
                          src="/payment-logos/mastercard.png"
                          alt="Mastercard"
                          className="h-6 w-auto object-contain bg-white border rounded px-1"
                        />
                        <img
                          src="/payment-logos/rupay.png"
                          alt="RuPay"
                          className="h-6 w-auto object-contain bg-white border rounded px-1"
                        />
                        <img
                          src="/payment-logos/amex.png"
                          alt="American Express"
                          className="h-6 w-auto object-contain bg-white border rounded px-1"
                        />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-3">
                      <input
                        type="text"
                        name="cardNumber"
                        value={cardDetails.cardNumber}
                        onChange={handleCardInput}
                        placeholder="16-digit card number"
                        className="border p-3 rounded-lg bg-white md:col-span-2"
                        maxLength={16}
                      />
                      {cardDetails.cardNumber.length >= 4 && (
                        <p className="text-sm text-gray-600 md:col-span-2">
                          Detected Card Type:{" "}
                          <span className="font-semibold">
                            {cardNetwork || "Unknown"}
                          </span>
                        </p>
                      )}
                      <input
                        type="text"
                        name="nameOnCard"
                        value={cardDetails.nameOnCard}
                        onChange={handleCardInput}
                        placeholder="Name on card"
                        className="border p-3 rounded-lg bg-white md:col-span-2"
                      />
                      <input
                        type="text"
                        name="expiryDate"
                        value={cardDetails.expiryDate}
                        onChange={handleCardInput}
                        placeholder="Expiry date (MM/YY)"
                        className="border p-3 rounded-lg bg-white"
                        maxLength={5}
                      />
                      <input
                        type="password"
                        name="cvv"
                        value={cardDetails.cvv}
                        onChange={handleCardInput}
                        placeholder="CVV"
                        className="border p-3 rounded-lg bg-white"
                        maxLength={4}
                      />
                    </div>
                  </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white shadow-lg rounded-xl p-6 h-fit">
            <h2 className="text-xl font-semibold mb-6">Order Summary</h2>

            <div className="flex justify-between mb-3">
              <span>Subtotal</span>
              <span>₹{total}</span>
            </div>

            {discount > 0 && (
              <div className="flex justify-between mb-3 text-green-600">
                <span>Discount {appliedCoupon ? `(${appliedCoupon})` : ""}</span>
                <span>- ₹{discount}</span>
              </div>
            )}

            <div className="flex justify-between mb-3">
              <span>Shipping</span>
              <span>{shipping === 0 ? "Free" : `₹${shipping}`}</span>
            </div>

            <div className="flex justify-between mb-3">
              <span>Payment</span>
              <span className="text-right">{paymentLabel}</span>
            </div>
            <div className="flex justify-between mb-3 text-sm">
              <span>Payment Status</span>
              <span className={payment === "COD" ? "text-green-600" : "text-orange-600"}>
                {payment === "COD"
                  ? "Ready"
                  : paymentFlow.status === "request_sent"
                  ? "Request generated"
                  : paymentFlow.status === "otp_sent"
                  ? "OTP generated"
                  : "Pending"}
              </span>
            </div>

            {payment === "COD" && (
              <div className="flex justify-between mb-3">
                <span>COD Charges</span>
                <span>₹15</span>
              </div>
            )}

            <hr className="my-4" />

            <div className="flex justify-between text-lg font-bold mb-6">
              <span>Total</span>
              <span>₹{finalTotal}</span>
            </div>

            <button
              type="button"
              className="w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800 disabled:opacity-60"
              onClick={placeOrder}
              disabled={isOpeningGateway}
            >
              {isOpeningGateway
                ? "Opening secure payment…"
                : razorpayConfig.enabled &&
                    (payment === "UPI" ||
                      payment === "DEBIT_CARD" ||
                      payment === "CREDIT_CARD")
                  ? "Pay securely"
                  : "Place Order"}
            </button>
          </div>
        </div>
        ) : (
        <div className="max-w-xl mx-auto px-2">
          {checkoutStep === "otp" && (
            <div className="bg-white shadow-lg rounded-xl p-6 space-y-4">
              <h2 className="text-2xl font-bold">Verify OTP</h2>
              <p className="text-gray-600">
                Enter the OTP sent to your registered mobile number to complete payment.
              </p>
              {!razorpayConfig.enabled && (
                <p className="text-sm text-gray-500">Demo OTP: {paymentFlow.otp}</p>
              )}
              <input
                type="text"
                value={paymentFlow.enteredOtp}
                onChange={(e) =>
                  setPaymentFlow((prev) => ({
                    ...prev,
                    enteredOtp: e.target.value.replace(/\D/g, "").slice(0, 6),
                  }))
                }
                placeholder="Enter 6-digit OTP"
                className="w-full border p-3 rounded-lg"
              />
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={verifyOtp}
                  className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700"
                >
                  Verify OTP
                </button>
                <button
                  type="button"
                  onClick={() => setCheckoutStep("payment")}
                  className="flex-1 border border-black py-3 rounded-lg hover:bg-gray-50"
                >
                  Back to Checkout
                </button>
              </div>
            </div>
          )}

          {checkoutStep === "upi_wait" && (
            <div className="bg-white shadow-lg rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-2xl font-bold">UPI Payment Request</h2>
                <div className="flex items-center gap-2">
                  <img
                    src={UPI_APPS.find((a) => a.name === upiApp)?.logo}
                    alt={upiApp}
                    className="h-8 w-8 rounded-full border bg-white object-cover"
                  />
                  <span className="text-sm font-medium">{upiApp}</span>
                </div>
              </div>
              <p className="text-gray-600">
                A collect request has been sent to <span className="font-semibold">{upiId}</span>. Approve it in your app within 10 minutes.
              </p>
              <div className="bg-gray-50 border rounded-lg p-4">
                <p className="text-sm text-gray-600">Request ID</p>
                <p className="font-semibold">{paymentFlow.requestId}</p>
                <p className="mt-2 text-sm text-gray-600">Time remaining</p>
                <p className="text-xl font-bold">{formattedUpiTime}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={approveUpiPayment}
                  className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700"
                  disabled={paymentFlow.status === "expired"}
                >
                  I have completed payment
                </button>
                <button
                  type="button"
                  onClick={() => setCheckoutStep("payment")}
                  className="flex-1 border border-black py-3 rounded-lg hover:bg-gray-50"
                >
                  Back to Checkout
                </button>
              </div>
              {paymentFlow.status === "expired" && (
                <p className="text-red-600 font-medium">
                  Payment request expired. Go back and place order again.
                </p>
              )}
            </div>
          )}
        </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default CheckoutPage;