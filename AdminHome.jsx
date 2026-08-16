import React, { useMemo, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import NavBar from "../layout/NavBar";
import Footer from "../layout/Footer";
import { api } from "../lib/api";
import { FiClock, FiBox, FiTruck, FiCheckCircle, FiRotateCcw } from "react-icons/fi";
import { calculateLoyalty } from "../utils/loyalty";

const formatMoney = (n) => `₹${Number(n || 0).toFixed(0)}`;

const firstNameOnly = (raw) =>
  (raw || "")
    .replace(/[0-9]+/g, " ")
    .replace(/[._-]+/g, " ")
    .trim()
    .split(/\s+/)[0]
    ?.replace(/\b\w/g, (c) => c.toUpperCase());

const getDisplayName = () => {
  const storedUserName = localStorage.getItem("userName") || "";
  const userEmail = localStorage.getItem("userEmail") || "";
  const normalized = firstNameOnly(storedUserName);
  const derived = firstNameOnly((userEmail || "").split("@")[0]);
  const name = normalized || derived || "User";
  if (!storedUserName && derived) localStorage.setItem("userName", derived);
  if (storedUserName && normalized && storedUserName !== normalized)
    localStorage.setItem("userName", normalized);
  return name;
};

const StatTile = ({ label, value, to }) => {
  const content = (
    <div className="border rounded-2xl bg-white p-4 shadow-sm hover:shadow transition">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-lg font-bold mt-1">{value}</p>
    </div>
  );
  return to ? <Link to={to}>{content}</Link> : content;
};

const GroupTitle = ({ children }) => (
  <div className="flex items-center justify-between">
    <h2 className="text-sm font-semibold text-gray-700">{children}</h2>
  </div>
);

const RowLink = ({ to, children }) => (
  <Link
    to={to}
    className="flex items-center justify-between py-3 border-b last:border-b-0 hover:bg-gray-50 px-3 rounded-xl transition"
  >
    <span className="text-sm text-gray-800">{children}</span>
    <span className="text-gray-400">›</span>
  </Link>
);

const AdminHome = () => {
  const navigate = useNavigate();
  const userName = getDisplayName();
  const userEmail = localStorage.getItem("userEmail") || "";

  const [orders, setOrders] = useState([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const wishlist = (() => {
    try {
      return JSON.parse(localStorage.getItem("wishlist") || "[]");
    } catch {
      return [];
    }
  })();

  useEffect(() => {
    const load = async () => {
      if (!userEmail) return;
      try {
        const [ordersRes, walletRes] = await Promise.all([
          api.getOrders(userEmail),
          api.getWallet(userEmail),
        ]);
        setOrders(ordersRes.orders || []);
        setWalletBalance(Number(walletRes.balance || 0));
        localStorage.setItem("orders", JSON.stringify(ordersRes.orders || []));
        localStorage.setItem("walletBalance", String(walletRes.balance || 0));
      } catch {
        // fallback to existing local storage data
        try {
          setOrders(JSON.parse(localStorage.getItem("orders") || "[]"));
        } catch {
          setOrders([]);
        }
        setWalletBalance(Number(localStorage.getItem("walletBalance") || 0));
      }
    };
    load();
  }, [userEmail]);

  const counts = useMemo(() => {
    const unpaid = orders.filter((o) => o.status === "unpaid").length;
    const processing = orders.filter((o) => o.status === "processing").length;
    const shipped = orders.filter((o) => o.status === "shipped").length;
    const delivered = orders.filter((o) => o.status === "delivered").length;
    const returns = orders.filter((o) => o.status === "return").length;
    return { unpaid, processing, shipped, delivered, returns };
  }, [orders]);

  const loyalty = useMemo(() => calculateLoyalty(orders), [orders]);
  const points = loyalty.points;
  const totalSpent = loyalty.totalSpend;
  const currentLevel = loyalty.level;

  return (
    <>
      <NavBar />
      <div className="bg-linear-to-b from-gray-50 to-white">
        <div className="max-w-5xl mx-auto px-4 py-8">
          {/* Profile card */}
          <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="h-12 w-12 rounded-2xl bg-black text-white flex items-center justify-center font-bold">
                {userName?.[0] || "U"}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-gray-900 truncate">{userName}</p>
                {userEmail && (
                  <p className="text-xs text-gray-500 truncate">{userEmail}</p>
                )}
              </div>
            </div>
            <Link
              to="/admin/profile"
              className="text-xs border px-3 py-2 rounded-xl hover:bg-gray-50"
            >
              View Profile
            </Link>
          </div>

          {/* Promo strip */}
          <div className="mt-5 bg-linear-to-r from-orange-50 to-yellow-50 border border-orange-100 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Maison Exclusive Club
              </p>
              <p className="text-xs text-gray-600 mt-1">
                Level {currentLevel} • {points} points • Total spend {formatMoney(totalSpent)}
              </p>
            </div>
            <Link
              to="/admin/club-levels"
              className="bg-black text-white px-4 py-2 rounded-xl text-sm w-full sm:w-auto text-center"
            >
              View all &gt;
            </Link>
          </div>

          {/* My Orders */}
          <div className="mt-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <p className="font-bold text-gray-900">My Orders</p>
              <Link to="/admin/processing" className="text-sm text-gray-600">
                View More
              </Link>
            </div>
            <div className="grid grid-cols-5 divide-x">
              <Link
                to="/admin/unpaid"
                className="p-4 text-center hover:bg-gray-50 transition"
              >
                <FiClock className="mx-auto mb-1 text-gray-500" />
                <p className="text-xs text-gray-500">Unpaid</p>
                <p className="font-bold mt-1">{counts.unpaid}</p>
              </Link>
              <Link
                to="/admin/processing"
                className="p-4 text-center hover:bg-gray-50 transition"
              >
                <FiBox className="mx-auto mb-1 text-gray-500" />
                <p className="text-xs text-gray-500">Processing</p>
                <p className="font-bold mt-1">{counts.processing}</p>
              </Link>
              <Link
                to="/admin/shipped"
                className="p-4 text-center hover:bg-gray-50 transition"
              >
                <FiTruck className="mx-auto mb-1 text-gray-500" />
                <p className="text-xs text-gray-500">Shipped</p>
                <p className="font-bold mt-1">{counts.shipped}</p>
              </Link>
              <Link
                to="/admin/delivered"
                className="p-4 text-center hover:bg-gray-50 transition"
              >
                <FiCheckCircle className="mx-auto mb-1 text-gray-500" />
                <p className="text-xs text-gray-500">Delivered</p>
                <p className="font-bold mt-1">{counts.delivered}</p>
              </Link>
              <Link
                to="/admin/return"
                className="p-4 text-center hover:bg-gray-50 transition"
              >
                <FiRotateCcw className="mx-auto mb-1 text-gray-500" />
                <p className="text-xs text-gray-500">Returns</p>
                <p className="font-bold mt-1">{counts.returns}</p>
              </Link>
            </div>
          </div>

          {/* Stats row */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatTile label="Points" value={points} to="/admin/wallet" />
            <StatTile label="Coupons" value={0} to="/admin/more" />
            <StatTile label="Wallet" value={formatMoney(walletBalance)} to="/admin/wallet" />
            <StatTile label="Wishlist" value={wishlist.length} to="/wishlist" />
          </div>

          {/* Groups */}
          <div className="mt-7 space-y-6">
            <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-4">
              <GroupTitle>My Account</GroupTitle>
              <div className="mt-2">
                <RowLink to="/admin/address">Address</RowLink>
                <RowLink to="/admin/profile">My Profile</RowLink>
                <RowLink to="/admin/reviews">My Reviews</RowLink>
                <RowLink to="/admin/settings">Settings</RowLink>
                <RowLink to="/admin/wallet">Wallet</RowLink>
              </div>
            </div>

            <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-4">
              <GroupTitle>Help Center</GroupTitle>
              <div className="mt-2">
                <RowLink to="/admin/support">Customer Service</RowLink>
                <RowLink to="/admin/return-policy">Return Policy</RowLink>
                <RowLink to="/admin/refund-policy">Refund Policy</RowLink>
                <RowLink to="/admin/shipping-policy">Shipping & Delivery</RowLink>
                <RowLink to="/admin/more">More</RowLink>
              </div>
            </div>

            <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-4">
              <GroupTitle>About</GroupTitle>
              <div className="mt-2">
                <RowLink to="/admin/about">About Us</RowLink>
              </div>
            </div>

            <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-4">
              <button
                onClick={() => {
                  localStorage.removeItem("isLoggedIn");
                  localStorage.removeItem("userEmail");
                  localStorage.removeItem("userName");
                  navigate("/signin");
                }}
                className="w-full text-left px-3 py-3 rounded-xl text-sm text-red-600 hover:bg-red-50 transition"
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default AdminHome;

