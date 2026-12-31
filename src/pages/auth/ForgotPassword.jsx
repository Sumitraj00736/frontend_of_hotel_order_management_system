import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, ArrowLeft, Loader2, CheckCircle2, KeyRound } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { getFriendlyErrorMessage } from "../../utils/errorMessages.js";

const STEPS = [
  { id: 1, label: "Email" },
  { id: 2, label: "Verify OTP" },
  { id: 3, label: "New Password" }
];

const ForgotPassword = () => {
  const navigate = useNavigate();
  const { sendPasswordResetOtp, verifyPasswordResetOtp, completePasswordReset } = useAuth();

  const [step, setStep] = useState(1); // 1: email, 2: otp, 3: new password, 4: done
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [shake, setShake] = useState(false);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 450);
  };

  const handleSendOtp = async (e) => {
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
      setInfo("");
      const data = await sendPasswordResetOtp(trimmed);
      setInfo(data?.message || "A 6-digit verification code has been sent to your email.");
      setStep(2);
    } catch (err) {
      console.error("Send reset OTP error:", err);
      setError(getFriendlyErrorMessage(err, "Could not send verification code. Please try again."));
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const cleanedOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanedOtp)) {
      setError("Please enter the 6-digit verification code sent to your email.");
      triggerShake();
      return;
    }

    try {
      setLoading(true);
      setError("");
      setInfo("");
      const data = await verifyPasswordResetOtp(email.trim(), cleanedOtp);
      if (!data?.resetToken) {
        throw new Error("Verification failed. Please request a new code.");
      }
      setResetToken(data.resetToken);
      setStep(3);
    } catch (err) {
      console.error("Verify reset OTP error:", err);
      setError(getFriendlyErrorMessage(err, "Invalid or expired verification code."));
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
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
      setLoading(true);
      setError("");
      setInfo("");
      await completePasswordReset({ resetToken, password });
      setStep(4);
    } catch (err) {
      console.error("Complete password reset error:", err);
      setError(getFriendlyErrorMessage(err, "Could not reset password. Please try again."));
      triggerShake();
    } finally {
      setLoading(false);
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
              {step === 1 && "Reset your password using an email verification code"}
              {step === 2 && "Verify the 6-digit code sent to your inbox"}
              {step === 3 && "Set a strong new password for your account"}
              {step === 4 && "Password updated successfully"}
            </p>
          </div>
        </div>

        {step < 4 && (
          <div className="grid grid-cols-3 gap-2 mb-5">
            {STEPS.map((item) => {
              const active = step === item.id;
              const completed = step > item.id;
              return (
                <div key={item.id} className="flex flex-col gap-1">
                  <div
                    className={`h-1 rounded-sm transition-colors ${
                      completed || active ? "bg-orange-600" : "bg-slate-200"
                    }`}
                  />
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-wider ${
                      active ? "text-orange-600" : completed ? "text-slate-700" : "text-slate-400"
                    }`}
                  >
                    {item.id}. {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {error && (
          <div className="mb-4 px-3 py-2 rounded border border-amber-200 bg-amber-50 text-xs font-semibold text-amber-800">
            {error}
          </div>
        )}

        {info && !error && (
          <div className="mb-4 px-3 py-2 rounded border border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-800">
            {info}
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleSendOtp} className="space-y-3.5">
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
              {loading ? <Loader2 size={17} className="animate-spin" /> : "Send Verification Code"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                6-Digit Verification Code
              </label>
              <div className="relative">
                <KeyRound size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                    if (error) setError("");
                  }}
                  placeholder="000000"
                  className="w-full h-10 pl-9 pr-3 rounded border border-slate-300 bg-white text-sm font-bold tracking-[0.3em] text-slate-900 placeholder:text-slate-400 placeholder:tracking-normal placeholder:font-normal focus:outline-none focus:border-orange-500"
                  autoFocus
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Sent to <span className="font-semibold text-slate-700">{email.trim()}</span>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full h-10 rounded bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {loading ? <Loader2 size={17} className="animate-spin" /> : "Verify Code"}
            </button>

            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setOtp("");
                  setError("");
                  setInfo("");
                }}
                className="font-semibold text-slate-600 hover:text-slate-900"
              >
                Change Email
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleSendOtp()}
                className="font-semibold text-orange-600 hover:underline disabled:opacity-50"
              >
                Resend Code
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleResetPassword} className="space-y-3.5">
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
              disabled={loading || !password || !confirmPassword || !passwordsMatch}
              className="w-full h-10 rounded bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {loading ? <Loader2 size={17} className="animate-spin" /> : "Reset Password"}
            </button>
          </form>
        )}

        {step === 4 && (
          <div className="text-center py-3">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded bg-emerald-50 border border-emerald-200 text-emerald-600 mb-3">
              <CheckCircle2 size={24} />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">Password Reset Successful</h3>
            <p className="text-xs text-slate-600 mb-5">
              You can now sign in to your RestroBos workspace with your new password.
            </p>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="w-full h-10 rounded bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              Go to Sign In
            </button>
          </div>
        )}

        {step < 4 && (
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
