import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { createSocket } from "../lib/socket";

const formatMoney = (n) => `₹${Number(n || 0).toFixed(0)}`;

const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("adminToken") || "";

  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [adminDetails, setAdminDetails] = useState([]);
  const [tab, setTab] = useState("orders");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [newProduct, setNewProduct] = useState({
    id: "",
    name: "",
    price: "",
    category: "",
    description: "",
    image: "",
  });

  const loadAll = async () => {
    setError("");
    setLoading(true);
    try {
      const [ordersRes, productsRes, detailsRes] = await Promise.allSettled([
        api.adminGetOrders(token),
        api.adminGetProducts(token),
        api.adminGetDetails(token),
      ]);

      if (ordersRes.status === "fulfilled") {
        setOrders(ordersRes.value?.orders || []);
      }
      if (productsRes.status === "fulfilled") {
        setProducts(productsRes.value?.products || []);
      }
      if (detailsRes.status === "fulfilled") {
        setAdminDetails(detailsRes.value?.details || []);
      }

      const primaryError =
        ordersRes.status === "rejected"
          ? ordersRes.reason
          : productsRes.status === "rejected"
          ? productsRes.reason
          : null;

      if (primaryError) {
        throw primaryError;
      }
    } catch (e) {
      setError(e.message || "Failed to load admin data");
      if (/token/i.test(String(e.message || ""))) {
        localStorage.removeItem("adminToken");
        navigate("/admin-login", { replace: true });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/admin-login", { replace: true });
      return;
    }
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    if (!token) return;
    const socket = createSocket();
    const reload = () => loadAll();
    socket.on("orders:created", reload);
    socket.on("orders:updated", reload);
    socket.on("products:created", reload);
    socket.on("products:updated", reload);
    socket.on("products:deleted", reload);
    return () => socket.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const counts = useMemo(() => {
    const by = (s) => orders.filter((o) => o.status === s).length;
    return {
      unpaid: by("unpaid"),
      processing: by("processing"),
      shipped: by("shipped"),
      delivered: by("delivered"),
      return: by("return"),
      refunded: by("refunded"),
    };
  }, [orders]);

  const updateStatus = async (orderId, status) => {
    try {
      await api.adminUpdateOrderStatus(token, orderId, status);
    } catch (e) {
      alert(e.message || "Failed to update order");
    }
  };

  const createProduct = async (e) => {
    e.preventDefault();
    try {
      await api.adminCreateProduct(token, {
        ...(newProduct.id ? { id: newProduct.id } : {}),
        name: newProduct.name,
        price: Number(newProduct.price || 0),
        category: newProduct.category,
        description: newProduct.description,
        image: newProduct.image,
        images: newProduct.image ? [newProduct.image] : [],
      });
      setNewProduct({ id: "", name: "", price: "", category: "", description: "", image: "" });
    } catch (e2) {
      alert(e2.message || "Failed to create product");
    }
  };

  const deleteProduct = async (productId) => {
    const ok = window.confirm("Delete this product?");
    if (!ok) return;
    try {
      await api.adminDeleteProduct(token, productId);
    } catch (e) {
      alert(e.message || "Failed to delete product");
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-gray-50 to-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold">Admin Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">Real-time orders and products (MongoDB-backed).</p>
            {adminDetails[0] ? (
              <p className="text-xs text-gray-500 mt-1">
                Admin in MongoDB: {adminDetails[0].adminId} ({adminDetails[0].role})
              </p>
            ) : null}
          </div>
          <div className="flex gap-2">
            <button
              className={`border rounded-xl px-4 py-2 text-sm ${tab === "orders" ? "bg-black text-white border-black" : "bg-white"}`}
              onClick={() => setTab("orders")}
            >
              Orders
            </button>
            <button
              className={`border rounded-xl px-4 py-2 text-sm ${tab === "products" ? "bg-black text-white border-black" : "bg-white"}`}
              onClick={() => setTab("products")}
            >
              Products
            </button>
            <button
              className="border rounded-xl px-4 py-2 text-sm bg-white hover:bg-gray-50"
              onClick={() => {
                localStorage.removeItem("adminToken");
                navigate("/admin-login", { replace: true });
              }}
            >
              Log out
            </button>
          </div>
        </div>

        {error ? (
          <div className="mt-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="mt-6 text-gray-600">Loading...</div>
        ) : (
          <>
            {tab === "orders" && (
              <div className="mt-6 space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                  {Object.entries(counts).map(([k, v]) => (
                    <div key={k} className="bg-white border rounded-2xl p-4 shadow-sm">
                      <p className="text-xs text-gray-500 capitalize">{k}</p>
                      <p className="text-lg font-bold mt-1">{v}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b">
                    <p className="font-bold">All Orders</p>
                  </div>
                  <div className="divide-y">
                    {orders.length === 0 ? (
                      <div className="p-5 text-gray-600">No orders yet.</div>
                    ) : (
                      orders.map((o) => (
                        <div key={o.id} className="p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-semibold">#{o.id}</p>
                            <p className="text-xs text-gray-500 truncate">{o.userEmail}</p>
                            <p className="text-xs text-gray-500">
                              {new Date(o.createdAt).toLocaleString()} • Total {formatMoney(o.total)} • {o.paymentMethod}
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <span className="text-xs border rounded-full px-3 py-1 bg-gray-50">{o.status}</span>
                            {["processing", "shipped", "delivered", "return", "refunded"].map((s) => (
                              <button
                                key={s}
                                className="text-xs border rounded-full px-3 py-1 hover:bg-gray-50"
                                onClick={() => updateStatus(o.id, s)}
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {tab === "products" && (
              <div className="mt-6 grid lg:grid-cols-[1fr,420px] gap-6">
                <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b">
                    <p className="font-bold">Products</p>
                  </div>
                  <div className="divide-y">
                    {products.length === 0 ? (
                      <div className="p-5 text-gray-600">No products yet.</div>
                    ) : (
                      products.map((p) => (
                        <div key={p.id} className="p-5 flex items-start justify-between gap-4">
                          <div className="flex gap-3 min-w-0">
                            {p.image ? (
                              <img src={p.image} alt={p.name} className="w-12 h-12 rounded-xl object-cover border" />
                            ) : (
                              <div className="w-12 h-12 rounded-xl border bg-gray-100" />
                            )}
                            <div className="min-w-0">
                              <p className="font-semibold truncate">{p.name}</p>
                              <p className="text-xs text-gray-500 truncate">
                                #{p.id} • {p.category || "uncategorized"} • {formatMoney(p.price)}
                              </p>
                            </div>
                          </div>
                          <button
                            className="text-xs border border-red-200 text-red-700 rounded-full px-3 py-1 hover:bg-red-50"
                            onClick={() => deleteProduct(p.id)}
                          >
                            Delete
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="bg-white border rounded-2xl shadow-sm p-5">
                  <p className="font-bold">Add Product</p>
                  <form className="mt-4 space-y-3" onSubmit={createProduct}>
                    <input
                      className="w-full border rounded-xl p-3"
                      placeholder="ID (optional)"
                      value={newProduct.id}
                      onChange={(e) => setNewProduct((p) => ({ ...p, id: e.target.value }))}
                    />
                    <input
                      className="w-full border rounded-xl p-3"
                      placeholder="Name"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct((p) => ({ ...p, name: e.target.value }))}
                      required
                    />
                    <input
                      className="w-full border rounded-xl p-3"
                      placeholder="Price"
                      type="number"
                      min="0"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct((p) => ({ ...p, price: e.target.value }))}
                      required
                    />
                    <input
                      className="w-full border rounded-xl p-3"
                      placeholder="Category (optional)"
                      value={newProduct.category}
                      onChange={(e) => setNewProduct((p) => ({ ...p, category: e.target.value }))}
                    />
                    <input
                      className="w-full border rounded-xl p-3"
                      placeholder="Image URL (optional)"
                      value={newProduct.image}
                      onChange={(e) => setNewProduct((p) => ({ ...p, image: e.target.value }))}
                    />
                    <textarea
                      className="w-full border rounded-xl p-3 min-h-24"
                      placeholder="Description (optional)"
                      value={newProduct.description}
                      onChange={(e) => setNewProduct((p) => ({ ...p, description: e.target.value }))}
                    />
                    <button className="w-full bg-black text-white rounded-xl py-3 font-semibold hover:bg-gray-800">
                      Create
                    </button>
                  </form>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;

