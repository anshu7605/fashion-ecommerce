import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { FiLock, FiEye, FiEyeOff } from "react-icons/fi";
import NavBar from "../layout/NavBar";
import Footer from "../layout/Footer";
import { api } from "../lib/api";

const ChangePassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { email, sessionId, fromForgot } = location.state || {};

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!fromForgot || !email || !sessionId) {
      navigate("/forgot-password", { replace: true });
    }
  }, [fromForgot, email, sessionId, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 4) {
      alert("Password must be at least 4 characters.");
      return;
    }
    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }
    setIsSubmitting(true);
    try {
      await api.resetPassword({ email, sessionId, newPassword: password });
      alert("Password updated. Sign in with your new password.");
      navigate("/signin", { replace: true, state: { passwordReset: true } });
    } catch (err) {
      alert(err.message || "Could not update password. Request a new code from Forgot password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!fromForgot || !email || !sessionId) {
    return null;
  }

  return (
    <>
      <NavBar />
      <section className="min-h-screen flex items-center justify-center bg-cream-50 px-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-10 border border-cream-200">
          <h2 className="text-center text-3xl font-bold text-black mb-2">Create new password</h2>
          <p className="text-center text-gray-600 mb-8 text-sm">
            For <span className="font-medium text-black">{email}</span>
          </p>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New password</label>
              <div className="relative">
                <FiLock className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 4 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-xl border border-gray-300 pl-10 pr-10 py-3 text-sm text-black focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400"
                >
                  {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm password</label>
              <div className="relative">
                <FiLock className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Repeat new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full rounded-xl border border-gray-300 pl-10 pr-3 py-3 text-sm text-black focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-xl text-sm shadow-md"
            >
              {isSubmitting ? "Saving…" : "Save password"}
            </button>
          </form>
          <div className="my-6 border-t border-cream-200" />
          <p className="text-center text-sm text-gray-600">
            <Link to="/forgot-password" className="text-orange-600 hover:underline">
              Back to email step
            </Link>
            {" · "}
            <Link to="/signin" className="text-orange-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </section>
      <Footer />
    </>
  );
};

export default ChangePassword;
