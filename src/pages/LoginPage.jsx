import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../contexts/AuthContext.jsx";
import { setBranchId } from "../api/session.js";
import { getFriendlyErrorMessage } from "../utils/errorMessages.js";
import { COUNTRY_CODES, DEFAULT_COUNTRY_ISO, getCountryByIso, combinePhoneWithCountryCode } from "../utils/countryCodes.js";
import CountryCodeDropdown from "../components/ui/CountryCodeDropdown.jsx";
import { Mail, Lock, Phone, User, Store, Eye, EyeOff, Loader2 } from "lucide-react";
import axios from "axios";
import "../common/css/Login.css";

const GoogleIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-1 .67-2.28 1.07-3.71 1.07-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.11c-.22-.66-.35-1.36-.35-2.11s.13-1.45.35-2.11V7.05H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.95l3.66-2.84z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.05l3.66 2.84c.87-2.6 3.3-4.51 6.16-4.51z" />
  </svg>
);

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, loginWithGoogle, sendWhatsappOtp, verifyWhatsappOtp, isAuthenticated, userData } = useAuth();

  const [loginMethod, setLoginMethod] = useState("email"); // "email" or "phone"
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [countryIso, setCountryIso] = useState(DEFAULT_COUNTRY_ISO);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [formattedPhone, setFormattedPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [showOtpField, setShowOtpField] = useState(false);

  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const roleRedirectMap = {
    superadmin: "/admin",
    admin: "/admin",
    waiter: "/waiter",
    kitchen: "/kitchen",
  };

  React.useEffect(() => {
    if (isAuthenticated && userData) {
      const role = userData?.user?.role?.toLowerCase();
      navigate(roleRedirectMap[role] || "/admin");
    }
  }, [isAuthenticated, userData, navigate]);

  const finalizeLogin = (data) => {
    const { user, branches = [] } = data;

    if (branches.length > 0) {
      setBranchId(branches[0].branchId);
    }

    const role = user?.role?.toLowerCase();
    navigate(roleRedirectMap[role] || "/");
  };

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await loginWithGoogle();
      finalizeLogin(data);
    } catch (err) {
      console.error("Google login error:", err);
      setError(getFriendlyErrorMessage(err, "Google login failed. Please try again."));
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await login(identifier.trim(), password);
      finalizeLogin(data);
    } catch (err) {
      console.error("Auth error:", err);
      triggerShake();
      setError(getFriendlyErrorMessage(err, "Invalid credentials. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const selectedCountry = getCountryByIso(countryIso);

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    const digits = String(phoneNumber || '').replace(/\D/g, '');
    if (!digits || digits.length < 6) {
      setError("Please enter a valid phone number.");
      triggerShake();
      return;
    }

    setLoading(true);
    setError("");
    setInfo("");
    try {
      const normalized = combinePhoneWithCountryCode(selectedCountry.dialCode, digits);
      const data = await sendWhatsappOtp(normalized);
      setFormattedPhone(normalized);
      setShowOtpField(true);
      setInfo(data?.message || "Verification code sent to your WhatsApp number.");
    } catch (err) {
      console.error("WhatsApp OTP Send Error:", err);
      setError(getFriendlyErrorMessage(err, "Could not send WhatsApp verification code. Please check your number."));
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const cleanedOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanedOtp)) {
      setError("Please enter the 6-digit WhatsApp verification code.");
      triggerShake();
      return;
    }

    setLoading(true);
    setError("");
    try {
      const targetPhone = formattedPhone || combinePhoneWithCountryCode(selectedCountry.dialCode, phoneNumber);
      const data = await verifyWhatsappOtp(targetPhone, cleanedOtp);
      finalizeLogin(data);
    } catch (err) {
      console.error("WhatsApp OTP Verify Error:", err);
      setError(getFriendlyErrorMessage(err, "Invalid or expired WhatsApp OTP code."));
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{
          opacity: 1,
          y: 0,
          x: shake ? [-8, 8, -8, 8, 0] : 0,
        }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-md bg-white border border-slate-200 rounded-md shadow-sm p-6 sm:p-7"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded bg-orange-600 text-white font-extrabold text-xl flex items-center justify-center shrink-0">
            R
          </div>
          <div>
            <h2 className="m-0 text-lg font-bold text-slate-900 leading-tight">RestroBos</h2>
            <p className="m-0 text-xs text-slate-500">Sign in to your restaurant workspace</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 border border-slate-200 rounded mb-5">
          <button
            type="button"
            className={`py-1.5 rounded text-xs font-semibold transition-colors ${
              loginMethod === 'email'
                ? 'bg-orange-600 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
            onClick={() => { setLoginMethod('email'); setError(""); }}
          >
            Email Login
          </button>
          <button
            type="button"
            className={`py-1.5 rounded text-xs font-semibold transition-colors ${
              loginMethod === 'phone'
                ? 'bg-orange-600 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
            onClick={() => { setLoginMethod('phone'); setError(""); }}
          >
            Phone Login
          </button>
        </div>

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

        {loginMethod === "email" ? (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Email or Phone
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  placeholder="Enter email or phone"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                  className="w-full h-10 pl-9 pr-3 rounded border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                  Password
                </label>
                <Link to="/forgot-password" className="text-xs font-semibold text-orange-600 hover:underline">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full h-10 pl-9 pr-10 rounded border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : "Sign In"}
            </button>
          </form>
        ) : (
          <div>
            {!showOtpField ? (
              <form onSubmit={handleSendOtp} className="space-y-3.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    WhatsApp Phone Number *
                  </label>
                  <div className="flex gap-2">
                    <CountryCodeDropdown
                      value={countryIso}
                      onChange={setCountryIso}
                      disabled={loading}
                    />
                    <div className="relative flex-1">
                      <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        placeholder="98XXXXXXXX"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value.replace(/[^\d\s-]/g, ''))}
                        required
                        type="tel"
                        inputMode="tel"
                        className="w-full h-10 pl-9 pr-3 rounded border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-10 rounded bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : "Send WhatsApp OTP"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    6-Digit WhatsApp OTP
                  </label>
                  <div className="relative">
                    <Store size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      placeholder="Enter 6-digit code"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      required
                      inputMode="numeric"
                      maxLength={6}
                      className="w-full h-10 pl-9 pr-3 rounded border border-slate-300 bg-white text-sm font-bold tracking-[0.25em] text-slate-900 placeholder:text-slate-400 placeholder:tracking-normal placeholder:font-normal focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full h-10 rounded bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : "Verify & Login"}
                </button>
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                    onClick={() => { setShowOtpField(false); setOtp(""); setInfo(""); setError(""); }}
                  >
                    Change Phone Number
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    className="text-xs font-semibold text-orange-600 hover:underline disabled:opacity-50"
                    onClick={() => handleSendOtp()}
                  >
                    Resend WhatsApp OTP
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        <div className="flex items-center gap-3 my-5">
          <div className="h-px bg-slate-200 flex-1" />
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Or continue with</span>
          <div className="h-px bg-slate-200 flex-1" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full h-10 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center justify-center gap-2.5 disabled:opacity-50 transition-colors"
        >
          <GoogleIcon />
          <span>Continue with Google</span>
        </button>

        <p className="mt-5 mb-0 text-center text-xs text-slate-500">
          New here?{' '}
          <Link to="/register" className="font-semibold text-orange-600 hover:underline">
            Create your account
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default LoginPage;

