import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiMail } from "react-icons/fi";
import NavBar from "../layout/NavBar";
import Footer from "../layout/Footer";
import { api } from "../lib/api";

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [step, setStep] = useState("details");
  const [emailOtp, setEmailOtp] = useState("");
  const [otpSessionId, setOtpSessionId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sendOtp = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const otpRes = await api.sendOtp({
        email,
        purpose: "forgot_password",
      });
      if (otpRes.skipped) {
        alert(
          otpRes.reason || "Email OTP is not available. Configure SMTP in the backend."
        );
        return;
      }
      if (!otpRes.sessionId) {
        alert("Could not send a code. Try again.");
        return;
      }
      setOtpSessionId(otpRes.sessionId);
      setStep("verify");
    } catch (err) {
      alert(err.message || "Could not send OTP");
    } finally {
      setIsSubmitting(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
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
      navigate("/changepassword", {
        replace: true,
        state: { email, sessionId: otpSessionId, fromForgot: true },
      });
    } catch (err) {
      alert(err.message || "Invalid or expired code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <NavBar />
      <section className="min-h-screen flex items-center justify-center bg-cream-50 px-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-10 border border-cream-200">
          <h2 className="text-center text-3xl font-bold text-black mb-2">Forgot password</h2>
          <p className="text-center text-gray-600 mb-8 text-sm">
            {step === "details"
              ? "We’ll email you a 6-digit code. After you confirm it, you can set a new password."
              : `Enter the code we sent to ${email}. Then you’ll create a new password.`}
          </p>

          {step === "details" ? (
            <form onSubmit={sendOtp} className="space-y-5">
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
                    autoComplete="email"
                    className="w-full rounded-xl border border-gray-300 pl-10 pr-3 py-3 text-sm text-black focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl text-sm shadow-md"
              >
                {isSubmitting ? "Sending…" : "Send code"}
              </button>
            </form>
          ) : (
            <form onSubmit={verifyOtp} className="space-y-5">
              <input
                type="text"
                inputMode="numeric"
                placeholder="6-digit code from email"
                value={emailOtp}
                onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="w-full rounded-xl border border-gray-300 px-3 py-3 text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-xl text-sm"
                >
                  {isSubmitting ? "Checking…" : "Submit"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep("details");
                    setEmailOtp("");
                    setOtpSessionId("");
                  }}
                  className="px-4 py-3 border rounded-xl text-sm"
                >
                  Back
                </button>
              </div>
            </form>
          )}

          <div className="my-6 border-t border-cream-200" />
          <p className="text-center text-sm text-gray-600">
            <Link to="/signin" className="text-orange-600 font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </section>
      <Footer />
    </>
  );
};

export default ForgotPasswordPage;
