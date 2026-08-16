import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FiMail, FiLock, FiEye, FiEyeOff, FiUser } from "react-icons/fi";
import NavBar from "../layout/NavBar";
import Footer from "../layout/Footer";
import { api } from "../lib/api";

const SigninPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const passwordJustReset = location.state?.passwordReset === true;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [otpStep, setOtpStep] = useState("form");
  const [emailOtp, setEmailOtp] = useState("");
  const [otpSessionId, setOtpSessionId] = useState("");
  const [pendingUser, setPendingUser] = useState(null);

  const cleanedFirstName = (raw) =>
    (raw || "")
      .replace(/[0-9]+/g, " ")
      .replace(/[._-]+/g, " ")
      .trim()
      .split(/\s+/)[0]
      ?.replace(/\b\w/g, (c) => c.toUpperCase());

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { user } = await api.login({ email, password });
      const nameFromInput = cleanedFirstName(name);
      const nameFromApi = cleanedFirstName(user?.name);
      const nameFromEmail = cleanedFirstName((email || "").split("@")[0]);
      const finalName = nameFromInput || nameFromApi || nameFromEmail;
      const userEmail = user?.email || email.trim();

      const otpRes = await api.sendOtp({
        email: userEmail,
        purpose: "signin",
      });
      if (otpRes.skipped && !otpRes.sessionId) {
        // Password is already verified by api.login. No SMTP = no email code; allow sign-in (local/dev).
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("userEmail", userEmail);
        localStorage.setItem("emailVerified", "true");
        if (finalName) localStorage.setItem("userName", finalName);
        navigate("/");
        return;
      }
      if (!otpRes.sessionId) {
        alert("Could not send a verification code. Check your backend mail settings.");
        return;
      }

      setOtpSessionId(otpRes.sessionId);
      setPendingUser({
        email: userEmail,
        name: finalName,
      });
      setOtpStep("verify");
    } catch (error) {
      alert(error.message || "Invalid email or password, or could not send email code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const verifyOtpAndLogin = () => {
    if (!pendingUser || !otpSessionId) {
      alert("Session expired. Please sign in again.");
      return;
    }
    if (!/^\d{6}$/.test(emailOtp)) {
      alert("Enter the 6-digit code from your email.");
      return;
    }
    setIsSubmitting(true);
    api
      .verifyOtp({
        sessionId: otpSessionId,
        emailOtp,
      })
      .then(() => {
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("userEmail", pendingUser.email);
        localStorage.setItem("emailVerified", "true");
        if (pendingUser.name) localStorage.setItem("userName", pendingUser.name);
        navigate("/");
      })
      .catch((error) => {
        alert(error.message || "Invalid or expired code.");
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  return (
    <>
      <NavBar />
      <section className="min-h-screen flex items-center justify-center bg-cream-50 px-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-10 border border-cream-200">
          <h2 className="text-center text-3xl font-bold text-black mb-2">Welcome Back</h2>
          <p className="text-center text-gray-600 mb-8 text-sm">
            Sign in to continue your fashion journey
          </p>
          {passwordJustReset && otpStep === "form" && (
            <p className="text-center text-sm text-green-800 bg-green-50 border border-green-200 rounded-xl py-2 px-3 mb-4">
              Password updated. Sign in with your new password, then use the code we email you.
            </p>
          )}

          {otpStep === "form" ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 pl-10 pr-3 py-3 text-sm text-black focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">This name will be shown in your Admin page.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <div className="relative">
                  <FiMail className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full rounded-xl border border-gray-300 pl-10 pr-3 py-3 text-sm text-black focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <div className="relative">
                  <FiLock className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-xl border border-gray-300 pl-10 pr-10 py-3 text-sm text-black focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                </div>
              </div>

              <div className="text-right">
                <Link to="/forgot-password" className="text-sm text-orange-600 hover:underline">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-xl transition text-sm shadow-md"
              >
                {isSubmitting ? "Signing In..." : "Sign In"}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-black">Check your email</h3>
              <p className="text-xs text-gray-500">
                We sent a 6-digit code to <span className="font-medium text-black">{pendingUser?.email}</span>. Enter
                it below to finish signing in.
              </p>
              <input
                type="text"
                inputMode="numeric"
                placeholder="Enter 6-digit code from email"
                value={emailOtp}
                onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="w-full rounded-xl border border-gray-300 px-3 py-3 text-sm text-black focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={verifyOtpAndLogin}
                  disabled={isSubmitting}
                  className="flex-1 bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-xl transition text-sm shadow-md"
                >
                  {isSubmitting ? "Verifying…" : "Verify & continue"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOtpStep("form");
                    setEmailOtp("");
                    setOtpSessionId("");
                    setPendingUser(null);
                  }}
                  className="px-4 py-3 border rounded-xl text-sm hover:bg-gray-50"
                >
                  Back
                </button>
              </div>
            </div>
          )}

          <div className="my-6 border-t border-cream-200" />
          <p className="text-center text-sm text-gray-600">
            Don’t have an account?{" "}
            <Link to="/signup" className="text-orange-600 font-medium hover:underline">
              Sign Up
            </Link>
          </p>
        </div>
      </section>
      <Footer />
    </>
  );
};

export default SigninPage;
