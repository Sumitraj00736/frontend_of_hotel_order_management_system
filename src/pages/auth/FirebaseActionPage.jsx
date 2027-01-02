import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  verifyPasswordResetCode,
  confirmPasswordReset,
  applyActionCode
} from "firebase/auth";
import { Lock, Eye, EyeOff, Loader2, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import { auth } from "../../utils/firebase";
import { getFriendlyErrorMessage } from "../../utils/errorMessages.js";

const FirebaseActionPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const mode = searchParams.get("mode") || "";
  const oobCode = searchParams.get("oobCode") || "";

  const [status, setStatus] = useState("checking"); // checking | ready | success | error
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 400);
  };

  useEffect(() => {
    let active = true;

    const handleAction = async () => {
      if (!oobCode || !mode) {
        if (!active) return;
        setStatus("error");
        setError("This link is invalid or incomplete. Please request a new one.");
        return;
      }

      if (mode === "resetPassword") {
        try {
          const userEmail = await verifyPasswordResetCode(auth, oobCode);
          if (!active) return;
          setEmail(userEmail || "");
          setStatus("ready");
        } catch (err) {
          if (!active) return;
          setStatus("error");
          setError(getFriendlyErrorMessage(err, "This password reset link is invalid or has expired."));
        }
        return;
      }

      if (mode === "verifyEmail") {
        try {
          await applyActionCode(auth, oobCode);
          if (!active) return;
          setStatus("success");
        } catch (err) {
          if (!active) return;
          setStatus("error");
          setError(getFriendlyErrorMessage(err, "This email verification link is invalid or has expired."));
        }
        return;
      }

      if (!active) return;
      setStatus("error");
      setError("Unsupported action link.");
    };

    handleAction();
    return () => {
      active = false;
    };
  }, [mode, oobCode]);

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (!password || password.length < 6) {
      setError("Password must be at least 6 characters.");
      triggerShake();
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      triggerShake();
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      await confirmPasswordReset(auth, oobCode, password);
      setStatus("success");
    } catch (err) {
      setError(getFriendlyErrorMessage(err, "Could not update password. Please request a new reset link."));
      triggerShake();
    } finally {
      setSubmitting(false);
    }
  };

  const hasTypedConfirm = confirmPassword.length > 0;
  const passwordsMatch = password === confirmPassword;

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
              {mode === "verifyEmail" ? "Email Verification" : "Password Reset"}
            </p>
          </div>
        </div>

        {status === "checking" && (
          <div className="py-8 text-center">
            <Loader2 size={28} className="animate-spin text-orange-600 mx-auto mb-3" />
            <p className="text-xs font-medium text-slate-600">Verifying your link...</p>
          </div>
        )}

        {status === "error" && (
          <div className="text-center py-3">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded bg-amber-50 border border-amber-200 text-amber-700 mb-3">
              <AlertCircle size={24} />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">Link Invalid or Expired</h3>
            <p className="text-xs text-slate-600 mb-5 leading-relaxed">{error}</p>
            <div className="space-y-2.5">
              {mode === "resetPassword" && (
                <Link
                  to="/forgot-password"
                  className="w-full h-10 rounded bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold flex items-center justify-center transition-colors"
                >
                  Request New Reset Link
                </Link>
              )}
              <Link
                to="/login"
                className="w-full h-10 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <ArrowLeft size={14} /> Back to Sign In
              </Link>
            </div>
          </div>
        )}

        {status === "ready" && mode === "resetPassword" && (
          <form onSubmit={handleResetSubmit} className="space-y-3.5">
            {email && (
              <div className="px-3 py-2 rounded border border-slate-200 bg-slate-50 text-xs text-slate-600">
                Resetting password for <span className="font-semibold text-slate-900">{email}</span>
              </div>
            )}

            {error && (
              <div className="px-3 py-2 rounded border border-amber-200 bg-amber-50 text-xs font-semibold text-amber-800">
                {error}
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                New Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="At least 6 characters"
                  className="w-full h-10 pl-9 pr-10 rounded border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="Re-enter your new password"
                  className={`w-full h-10 pl-9 pr-10 rounded border bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                    hasTypedConfirm
                      ? passwordsMatch
                        ? "border-emerald-500 focus:border-emerald-600"
                        : "border-amber-500 focus:border-amber-600"
                      : "border-slate-300 focus:border-orange-500"
                  }`}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {hasTypedConfirm && (
                <p className={`mt-1 text-xs font-medium ${passwordsMatch ? "text-emerald-600" : "text-amber-600"}`}>
                  {passwordsMatch ? "Passwords match" : "Passwords do not match"}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || !password || !confirmPassword || !passwordsMatch}
              className="w-full h-10 rounded bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {submitting ? <Loader2 size={17} className="animate-spin" /> : "Update Password"}
            </button>
          </form>
        )}

        {status === "success" && (
          <div className="text-center py-3">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded bg-emerald-50 border border-emerald-200 text-emerald-600 mb-3">
              <CheckCircle2 size={24} />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {mode === "verifyEmail" ? "Email Verified" : "Password Updated"}
            </h3>
            <p className="text-xs text-slate-600 mb-5">
              {mode === "verifyEmail"
                ? "Your email address has been verified. You can now sign in to RestroBos."
                : "Your password has been reset. You can now sign in with your new password."}
            </p>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="w-full h-10 rounded bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold flex items-center justify-center transition-colors"
            >
              Go to Sign In
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default FirebaseActionPage;
