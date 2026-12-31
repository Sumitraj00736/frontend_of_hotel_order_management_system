import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../contexts/AuthContext.jsx";
import { setBranchId } from "../api/session.js";
import { getFriendlyErrorMessage } from "../utils/errorMessages.js";
import { COUNTRY_CODES, DEFAULT_COUNTRY_ISO, getCountryByIso, combinePhoneWithCountryCode } from "../utils/countryCodes.js";
import CountryCodeDropdown from "../components/ui/CountryCodeDropdown.jsx";
import {
  Mail,
  Lock,
  Phone,
  User,
  Store,
  ArrowRight,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck
} from "lucide-react";

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

const RegisterPage = () => {
  const navigate = useNavigate();
  const {
    register,
    sendSignupOtp,
    verifySignupOtp,
    signUpWithGoogle,
    completeGoogleRegistration,
    isAuthenticated,
    userData
  } = useAuth();

  React.useEffect(() => {
    if (isAuthenticated && userData) {
      const role = userData?.user?.role?.toLowerCase();
      navigate(role === "superadmin" || role === "admin" ? "/admin" : "/");
    }
  }, [isAuthenticated, userData, navigate]);

  // step: 1 = Account details, 2 = Email OTP verify (non-Google), 3 = Restaurant setup
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [shake, setShake] = useState(false);
  const [googleAuthData, setGoogleAuthData] = useState(null);
  const [emailVerificationToken, setEmailVerificationToken] = useState("");
  const [otp, setOtp] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [countryIso, setCountryIso] = useState(DEFAULT_COUNTRY_ISO);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    cafeName: "",
    branchName: ""
  });

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError("");
  };

  const finalizeRedirect = (data) => {
    const branches = data?.branches || [];
    if (branches.length > 0 && branches[0].branchId) {
      setBranchId(branches[0].branchId);
    }
    const role = data?.user?.role?.toLowerCase() || "admin";
    navigate(role === "superadmin" || role === "admin" ? "/admin" : "/");
  };

  const handleSendOtpStep = async () => {
    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim() || !formData.password) {
      setError("Please fill in your name, email, phone number, and password.");
      triggerShake();
      return;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      triggerShake();
      return;
    }
    try {
      setLoading(true);
      setError("");
      setInfo("");
      await sendSignupOtp(formData.email.trim());
      setStep(2);
      setInfo(`We sent a 6-digit verification code to ${formData.email.trim()}.`);
    } catch (err) {
      setError(getFriendlyErrorMessage(err, "Could not send verification email."));
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp.trim())) {
      setError("Please enter the 6-digit OTP code from your email.");
      triggerShake();
      return;
    }
    try {
      setLoading(true);
      setError("");
      const res = await verifySignupOtp(formData.email.trim(), otp.trim());
      setEmailVerificationToken(res.emailVerificationToken);
      setInfo("");
      setStep(3);
    } catch (err) {
      setError(getFriendlyErrorMessage(err, "Invalid or expired OTP code."));
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      setLoading(true);
      setError("");
      setInfo("");
      const res = await signUpWithGoogle();
      if (res?.alreadyRegistered) {
        finalizeRedirect(res.payload);
        return;
      }
      if (res?.needsRegistration) {
        setGoogleAuthData({
          idToken: res.idToken,
          email: res.firebaseUser.email,
          name: res.firebaseUser.name
        });
        setFormData((prev) => ({
          ...prev,
          name: prev.name || res.firebaseUser.name || "",
          email: res.firebaseUser.email || prev.email
        }));
        setStep(3);
      }
    } catch (err) {
      console.error("Google signup error:", err);
      setError(getFriendlyErrorMessage(err, "Google sign-up failed. Please try again."));
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!formData.cafeName.trim()) {
      setError("Please provide your Restaurant / Cafe Name.");
      triggerShake();
      return;
    }

    if (googleAuthData?.idToken) {
      if (!formData.phone.trim()) {
        setError("Please enter your phone number.");
        triggerShake();
        return;
      }
      if (!formData.password || formData.password.length < 6) {
        setError("Please create a password (at least 6 characters).");
        triggerShake();
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError("Passwords do not match.");
        triggerShake();
        return;
      }
    }

    try {
      setLoading(true);
      setError("");

      const selectedCountry = getCountryByIso(countryIso);
      const formattedPhone = combinePhoneWithCountryCode(selectedCountry.dialCode, formData.phone);
      let data;
      if (googleAuthData?.idToken) {
        data = await completeGoogleRegistration({
          idToken: googleAuthData.idToken,
          name: formData.name.trim() || googleAuthData.name || "Owner",
          email: googleAuthData.email || formData.email.trim(),
          phone: formattedPhone,
          password: formData.password,
          cafeName: formData.cafeName.trim(),
          branchName: formData.branchName.trim() || formData.cafeName.trim()
        });
      } else {
        const extraData = {
          name: formData.name.trim(),
          phone: formattedPhone,
          cafeName: formData.cafeName.trim(),
          branchName: formData.branchName.trim() || formData.cafeName.trim(),
          role: "admin",
          emailVerificationToken
        };
        data = await register(formData.email.trim(), formData.password, extraData);
      }

      finalizeRedirect(data);
    } catch (err) {
      console.error("Registration error:", err);
      setError(getFriendlyErrorMessage(err, "Registration failed. Please try again."));
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const visualStep = googleAuthData ? (step === 3 ? 2 : 1) : step;
  const totalVisualSteps = googleAuthData ? 2 : 3;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{
          opacity: 1,
          y: 0,
          x: shake ? [-8, 8, -8, 8, 0] : 0
        }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-md bg-white border border-slate-200 rounded-md shadow-sm p-6 sm:p-7"
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded bg-orange-600 text-white font-extrabold text-xl flex items-center justify-center shrink-0">
            R
          </div>
          <div>
            <h2 className="m-0 text-lg font-bold text-slate-900 leading-tight">RestroBos</h2>
            <p className="m-0 text-xs text-slate-500">
              {step === 1
                ? "Create your owner account"
                : step === 2
                  ? "Verify your email address"
                  : "Set up your restaurant"}
            </p>
          </div>
        </div>

        {/* Crisp Step Bar */}
        <div className="flex items-center gap-1.5 mb-5">
          {Array.from({ length: totalVisualSteps }, (_, idx) => idx + 1).map((i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-sm transition-colors ${
                visualStep >= i ? "bg-orange-600" : "bg-slate-200"
              }`}
            />
          ))}
        </div>

        {error && (
          <div className="mb-4 px-3 py-2 rounded border border-amber-200 bg-amber-50 text-xs font-semibold text-amber-800">
            {error}
          </div>
        )}

        {info && (
          <div className="mb-4 px-3 py-2 rounded border border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-800">
            {info}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Full Name *
              </label>
              <div className="relative">
                <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full h-10 pl-9 pr-3 rounded border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Email Address *
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  name="email"
                  placeholder="owner@restaurant.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full h-10 pl-9 pr-3 rounded border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Phone Number *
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
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    placeholder="98XXXXXXXX"
                    value={formData.phone}
                    onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value.replace(/[^\d\s-]/g, '') }))}
                    required
                    className="w-full h-10 pl-9 pr-3 rounded border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Create Password *
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Minimum 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full h-10 pl-9 pr-10 rounded border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSendOtpStep}
              disabled={loading}
              className="w-full h-10 rounded bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : (
                <>Verify Email &amp; Continue <ArrowRight size={16} /></>
              )}
            </button>

            <div className="flex items-center gap-3 my-4">
              <div className="h-px bg-slate-200 flex-1" />
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Or sign up with</span>
              <div className="h-px bg-slate-200 flex-1" />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignUp}
              disabled={loading}
              className="w-full h-10 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center justify-center gap-2.5 disabled:opacity-50 transition-colors"
            >
              <GoogleIcon />
              <span>Continue with Google</span>
            </button>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                6-Digit Email Verification Code *
              </label>
              <div className="relative">
                <ShieldCheck size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                    if (error) setError("");
                  }}
                  required
                  className="w-full h-10 pl-9 pr-3 rounded border border-slate-300 bg-white text-sm font-semibold tracking-widest text-slate-900 placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => { setStep(1); setError(""); setInfo(""); }}
                className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900"
              >
                <ArrowLeft size={14} /> Edit Email
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleSendOtpStep}
                className="font-semibold text-orange-600 hover:underline disabled:opacity-50"
              >
                Resend Code
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : (
                <>Verify &amp; Continue <ArrowRight size={16} /></>
              )}
            </button>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleRegister} className="space-y-3.5">
            {googleAuthData && (
              <div className="px-3 py-2 rounded border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-semibold">
                Google account connected: {googleAuthData.email}
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Restaurant / Cafe Name *
              </label>
              <div className="relative">
                <Store size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  name="cafeName"
                  placeholder="e.g. Apan Dalaan"
                  value={formData.cafeName}
                  onChange={handleChange}
                  required
                  className="w-full h-10 pl-9 pr-3 rounded border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Branch Name (Optional)
              </label>
              <div className="relative">
                <Store size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  name="branchName"
                  placeholder="e.g. Main Branch"
                  value={formData.branchName}
                  onChange={handleChange}
                  className="w-full h-10 pl-9 pr-3 rounded border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            {googleAuthData && (
              <>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Phone Number *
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
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        placeholder="98XXXXXXXX"
                        value={formData.phone}
                        onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value.replace(/[^\d\s-]/g, '') }))}
                        required
                        className="w-full h-10 pl-9 pr-3 rounded border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Create Password *
                  </label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Set a login password (min 6 chars)"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      className="w-full h-10 pl-9 pr-10 rounded border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="Re-enter password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      className={`w-full h-10 pl-9 pr-10 rounded border bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                        formData.confirmPassword
                          ? formData.password === formData.confirmPassword
                            ? "border-emerald-500 focus:border-emerald-600"
                            : "border-amber-500 focus:border-amber-600"
                          : "border-slate-300 focus:border-orange-500"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {formData.confirmPassword && (
                    <p
                      className={`mt-1 mb-0 text-[11px] font-semibold ${
                        formData.password === formData.confirmPassword
                          ? "text-emerald-600"
                          : "text-amber-700"
                      }`}
                    >
                      {formData.password === formData.confirmPassword
                        ? "Passwords match"
                        : "Passwords do not match"}
                    </p>
                  )}
                </div>
              </>
            )}

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                className="flex-1 h-10 rounded border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center justify-center gap-1.5"
                onClick={() => {
                  setGoogleAuthData(null);
                  setStep(1);
                  setError("");
                }}
                disabled={loading}
              >
                <ArrowLeft size={15} /> Back
              </button>
              <button
                type="submit"
                disabled={
                  loading ||
                  (Boolean(googleAuthData) &&
                    Boolean(formData.confirmPassword) &&
                    formData.password !== formData.confirmPassword)
                }
                className="flex-[2] h-10 rounded bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
              >
                {loading ? <Loader2 className="animate-spin" size={17} /> : (
                  <>Complete Setup <CheckCircle2 size={16} /></>
                )}
              </button>
            </div>
          </form>
        )}

        <p className="mt-5 mb-0 text-center text-xs text-slate-500">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-orange-600 hover:underline">
            Login here
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default RegisterPage;
