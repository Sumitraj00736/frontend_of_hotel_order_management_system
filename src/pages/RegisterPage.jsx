import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../contexts/AuthContext.jsx";
import { Mail, Lock, Phone, User, Store, ArrowRight, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import "../common/css/Login.css";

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
  const { register, signUpWithGoogle, completeGoogleRegistration, isAuthenticated, userData } = useAuth();

  React.useEffect(() => {
    if (isAuthenticated && userData) {
      const role = userData?.user?.role?.toLowerCase();
      navigate(role === 'superadmin' || role === 'admin' ? "/admin" : "/");
    }
  }, [isAuthenticated, userData, navigate]);

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const [googleAuthData, setGoogleAuthData] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    cafeName: "",
    branchName: ""
  });

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const nextStep = () => {
    if (step === 1) {
      if (!formData.name || !formData.email || !formData.phone || !formData.password) {
        setError("Please fill in all personal details");
        triggerShake();
        return;
      }
      if (formData.password.length < 6) {
        setError("Password must be at least 6 characters");
        triggerShake();
        return;
      }
    }
    setError("");
    setStep(step + 1);
  };

  const handleGoogleSignUp = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await signUpWithGoogle();
      if (res?.alreadyRegistered) {
        const role = res.payload?.user?.role?.toLowerCase() || 'admin';
        navigate(role === 'superadmin' || role === 'admin' ? "/admin" : "/");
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
          name: prev.name || res.firebaseUser.name || '',
          email: res.firebaseUser.email || prev.email
        }));
        setStep(2);
      }
    } catch (err) {
      console.error("Google signup error:", err);
      setError(err.response?.data?.message || err.message || "Google sign-up failed");
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!formData.cafeName) {
      setError("Please provide your Cafe Name");
      triggerShake();
      return;
    }

    try {
      setLoading(true);
      setError("");

      let data;
      if (googleAuthData?.idToken) {
        data = await completeGoogleRegistration({
          idToken: googleAuthData.idToken,
          name: formData.name || googleAuthData.name || 'Owner',
          email: googleAuthData.email || formData.email,
          phone: formData.phone,
          cafeName: formData.cafeName,
          branchName: formData.branchName || formData.cafeName
        });
      } else {
        const extraData = {
          name: formData.name,
          phone: formData.phone,
          cafeName: formData.cafeName,
          branchName: formData.branchName || formData.cafeName,
          role: 'admin'
        };
        data = await register(formData.email, formData.password, extraData);
      }

      // Success Redirect
      const role = data.user?.role?.toLowerCase() || 'admin';
      navigate(role === 'superadmin' || role === 'admin' ? "/admin" : "/");
      
    } catch (err) {
      console.error("Registration error:", err);
      let msg = err.response?.data?.message || err.message || "Registration failed";
      
      if (msg.includes("auth/email-already-in-use")) {
        msg = "This email is already registered. Please go back to the login page.";
      }
      
      setError(msg);
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-bg">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{
          opacity: 1,
          scale: 1,
          x: shake ? [-10, 10, -10, 10, 0] : 0,
        }}
        className="login-card-v2"
        style={{ maxWidth: '460px' }}
      >
        <div className="login-header">
          <div className="logo-box" style={{ 
            background: 'var(--primary-orange)', 
            color: 'white', 
            fontWeight: '900',
            fontSize: '36px',
            border: '4px solid rgba(255,255,255,0.1)'
          }}>M</div>
          <h2 className="brand">MeroRestro</h2>
          <p className="subtitle">
            {step === 1 ? "Create your owner account" : "Set up your restaurant empire"}
          </p>
        </div>

        {/* Step Indicator */}
        <div className="step-indicator" style={{ display: 'flex', gap: '8px', marginBottom: '32px' }}>
          {[1, 2].map(i => (
            <div key={i} style={{ 
              flex: 1, 
              height: '4px', 
              borderRadius: '2px', 
              background: step >= i ? 'var(--primary-gradient)' : 'var(--slate-200)',
              transition: 'all 0.3s'
            }} />
          ))}
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleRegister}>
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
              >
                <div className="input-group-v2">
                  <User size={18} className="icon" />
                  <input name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required />
                </div>
                <div className="input-group-v2">
                  <Mail size={18} className="icon" />
                  <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} required />
                </div>
                <div className="input-group-v2">
                  <Phone size={18} className="icon" />
                  <input name="phone" placeholder="Phone Number" value={formData.phone} onChange={handleChange} required />
                </div>
                <div className="input-group-v2">
                  <Lock size={18} className="icon" />
                  <input type="password" name="password" placeholder="Create Password" value={formData.password} onChange={handleChange} required />
                </div>
                
                <button type="button" className="submit-btn" onClick={nextStep} style={{ marginTop: '12px' }}>
                  Next Details <ArrowRight size={18} />
                </button>

                <div className="divider"><span>Or sign up with</span></div>

                <button type="button" className="google-btn" onClick={handleGoogleSignUp} disabled={loading}>
                  <GoogleIcon />
                  <span>Sign up with Google</span>
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="step2"
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
              >
                {googleAuthData && (
                  <div style={{ marginBottom: '14px', padding: '10px 14px', borderRadius: '12px', background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', fontSize: '13px', fontWeight: 600 }}>
                    Google account connected: {googleAuthData.email}
                  </div>
                )}
                <div className="input-group-v2">
                  <Store size={18} className="icon" />
                  <input name="cafeName" placeholder="Restaurant Name" value={formData.cafeName} onChange={handleChange} required />
                </div>
                <div className="input-group-v2">
                  <Store size={18} className="icon" style={{ opacity: 0.5 }} />
                  <input name="branchName" placeholder="Branch Name (Optional)" value={formData.branchName} onChange={handleChange} />
                </div>
                {googleAuthData && (
                  <div className="input-group-v2">
                    <Phone size={18} className="icon" />
                    <input name="phone" placeholder="Phone Number (Optional)" value={formData.phone} onChange={handleChange} />
                  </div>
                )}

                <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                  <button
                    type="button"
                    className="google-btn"
                    style={{ flex: 1 }}
                    onClick={() => {
                      setGoogleAuthData(null);
                      setStep(1);
                    }}
                    disabled={loading}
                  >
                    <ArrowLeft size={18} /> Back
                  </button>
                  <button type="submit" className="submit-btn" style={{ flex: 2 }} disabled={loading}>
                    {loading ? <Loader2 className="spinner" size={20} /> : (
                      <>Complete Setup <CheckCircle2 size={18} /></>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        <p className="footer-note">
          Already have an account? <Link to="/login"><span>Login here</span></Link>
        </p>
      </motion.div>
    </div>
  );
};

export default RegisterPage;
