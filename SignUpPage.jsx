import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiMail, FiLock, FiUser, FiEye, FiEyeOff } from "react-icons/fi";
import NavBar from "../layout/NavBar";
import Footer from "../layout/Footer";
import { api } from "../lib/api";

const SignUpPage = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [otpStep, setOtpStep] = useState("form");
  const [emailOtp, setEmailOtp] = useState("");
  const [otpSessionId, setOtpSessionId] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const otpRes = await api.sendOtp({
        email: email.trim(),
        purpose: "signup",
      });
      if (otpRes.skipped && !otpRes.sessionId) {
        const { user } = await api.signup({
          name,
          email: email.trim(),
          password,
        });
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("userName", user?.name || name);
        localStorage.setItem("userEmail", user?.email || email.trim());
        localStorage.setItem("emailVerified", "true");
        localStorage.setItem("phoneVerified", "false");
        navigate("/");
        return;
      }
      if (!otpRes.sessionId) {
        alert("Could not send a verification code. Check your backend mail settings.");
        return;
      }
      setOtpSessionId(otpRes.sessionId);
      setOtpStep("verify");
    } catch (error) {
      alert(error.message || "Could not send verification email.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const verifyAndCreateAccount = async () => {
    if (!otpSessionId) {
      alert("No verification session. Request a new code from the first step.");
      return;
    }
    if (!/^\d{6}$/.test(emailOtp)) {
      alert("Enter the 6-digit code from your email.");
      return;
    }
    setIsSubmitting(true);
    try {
      await api.verifyOtp({
        sessionId: otpSessionId,
        emailOtp,
      });
      const { user } = await api.signup({ name, email, password });
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("userName", user?.name || name);
      localStorage.setItem("userEmail", user?.email || email);
      localStorage.setItem("emailVerified", "true");
      localStorage.setItem("phoneVerified", "false");
      navigate("/");
    } catch (error) {
      alert(error.message || "Unable to sign up");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <NavBar />
      <section className="min-h-screen flex items-center justify-center bg-cream-50 px-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-10 border border-cream-200">
          <h2 className="text-center text-3xl font-bold text-black mb-2">Create Your Account</h2>
          <p className="text-center text-gray-600 mb-8 text-sm">
            Join us and start your fashion journey today!
          </p>

          {otpStep === "form" ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full rounded-xl border border-gray-300 pl-10 pr-3 py-3 text-sm text-black focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
                  />
                </div>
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

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-xl transition text-sm shadow-md"
              >
                {isSubmitting ? "Sending code…" : "Send email code"}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-black">Verify your email</h3>
              <p className="text-xs text-gray-500">
                Enter the 6-digit code we sent to <span className="font-medium text-black">{email}</span>.
              </p>
              <input
                type="text"
                inputMode="numeric"
                placeholder="6-digit code from email"
                value={emailOtp}
                onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="w-full rounded-xl border border-gray-300 px-3 py-3 text-sm text-black focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={verifyAndCreateAccount}
                  disabled={isSubmitting}
                  className="flex-1 bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-xl transition text-sm shadow-md"
                >
                  {isSubmitting ? "Creating account…" : "Verify & create account"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOtpStep("form");
                    setEmailOtp("");
                    setOtpSessionId("");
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
            Already have an account?{" "}
            <Link to="/signin" className="text-orange-600 font-medium hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </section>
      <Footer />
    </>
  );
};

export default SignUpPage;
