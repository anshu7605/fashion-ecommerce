import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";

const AdminLoginPage = () => {
  const navigate = useNavigate();
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token } = await api.adminLogin({ id, password });
      localStorage.setItem("adminToken", token);
      navigate("/admin-dashboard", { replace: true });
    } catch (e2) {
      setError(e2.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-gray-50 to-white flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white border border-gray-100 rounded-3xl shadow-xl p-8">
        <h1 className="text-2xl font-extrabold">Admin Login</h1>
        <p className="text-sm text-gray-500 mt-1">Use your admin credentials to manage orders and products.</p>

        {error ? (
          <div className="mt-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            {error}
          </div>
        ) : null}

        <form onSubmit={submit} className="mt-6 space-y-3">
          <input
            className="w-full border rounded-xl p-3"
            placeholder="Admin ID"
            value={id}
            onChange={(e) => setId(e.target.value)}
            autoComplete="username"
            required
          />
          <input
            className="w-full border rounded-xl p-3"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            autoComplete="current-password"
            required
          />
          <button
            className="w-full bg-black text-white rounded-xl py-3 font-semibold hover:bg-gray-800 disabled:opacity-60"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLoginPage;

