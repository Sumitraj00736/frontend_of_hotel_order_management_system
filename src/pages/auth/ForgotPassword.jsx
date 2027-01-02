import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { getFriendlyErrorMessage } from "../../utils/errorMessages.js";

const ForgotPassword = () => {
  const { resetPassword } = useAuth();

  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 450);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setError("Please enter your email address.");
      triggerShake();
      return;
    }

    try {
      setLoading(true);
      setError("");
      await resetPassword(trimmed);
      setSent(true);
    } catch (err) {
      console.error("Password reset link error:", err);
      setError(getFriendlyErrorMessage(err, "Could not send reset link. Please check your email address."));
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-8">
      <motion.div
        animate={shake ? { x: [-8, 8, -6, 6, -3, 3, 0] } : {}}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md bg-white border border-slate-200 rounded-md shadow-sm p-6 sm:p-7"
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded bg-orange-600 text-white font-extrabold text-xl flex items-center justify-center shrink-0">
            R
          </div>
          <div>
            <h2 className="m-0 text-lg font-bold text-slate-900 leading-tight">RestroBos</h2>
            <p className="m-0 text-xs text-slate-500">
              {sent ? "Check your inbox for the reset link" : "Reset your account password via email link"}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 px-3 py-2 rounded border border-amber-200 bg-amber-50 text-xs font-semibold text-amber-800">
            {error}
          </div>
        )}

        {sent ? (
          <div className="text-center py-2">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded bg-emerald-50 border border-emerald-200 text-emerald-600 mb-3">
              <CheckCircle2 size={24} />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">Reset Link Sent</h3>
            <p className="text-xs text-slate-600 mb-5 leading-relaxed">
              We sent a password reset link to <span className="font-semibold text-slate-900">{email.trim()}</span>.
              Open the link in your email to set a new password.
            </p>
            <div className="space-y-2.5">
              <Link
                to="/login"
                className="w-full h-10 rounded bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold flex items-center justify-center transition-colors"
              >
                Back to Sign In
              </Link>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleSubmit()}
                className="w-full h-9 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors disabled:opacity-50"
              >
                {loading ? "Sending..." : "Resend Reset Link"}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="name@restaurant.com"
                  className="w-full h-10 pl-9 pr-3 rounded border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
                  autoComplete="email"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {loading ? <Loader2 size={17} className="animate-spin" /> : "Send Reset Link"}
            </button>
          </form>
        )}

        {!sent && (
          <div className="mt-5 pt-4 border-t border-slate-100 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-orange-600 transition-colors"
            >
              <ArrowLeft size={14} /> Back to Sign In
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
