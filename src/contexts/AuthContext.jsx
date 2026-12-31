import React, { createContext, useContext, useState, useEffect, useRef, useMemo } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithPopup,
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber
} from 'firebase/auth';
import { auth } from '../utils/firebase';
import axios from 'axios';
import {
  clearSession,
  getAuthProvider,
  getBranchId,
  getBranches,
  getCurrentUser,
  getToken,
  saveSession
} from '../api/session.js';

const AuthContext = createContext();
const API_BASE_URL = import.meta.env.VITE_API_URL;

export const useAuth = () => useContext(AuthContext);

/**
 * Helper to determine if user has owner privileges for current branch
 */
const checkIsOwner = (branches = [], branchId = null) => {
  const activeBranch = branches?.find(b => (b.branchId || b._id) === branchId) || branches?.[0];
  return activeBranch?.isOwner === true;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null); // MongoDB data (branches, roles)
  const isRegistering = useRef(false);

  // Memoize isOwner check to avoid recalculating on every render
  const isOwner = useMemo(() => {
    const branches = userData?.branches || getBranches();
    const activeBranchId = getBranches().find(b => (b.branchId || b._id) === getBranchId())?.branchId || getBranches()[0]?._id;
    return checkIsOwner(branches, activeBranchId);
  }, [userData?.branches]);

  // Helper to get effective role (isOwner gets elevated permissions)
  const getEffectiveRole = (baseRole) => {
    if (isOwner && baseRole !== 'superadmin') {
      return 'superadmin'; // Owner gets superadmin-like access
    }
    return baseRole;
  };

  const login = async (email, password) => {
    const trimmedIdentifier = String(email || '').trim();
    // Production-friendly: support BOTH legacy (Mongo/JWT) and Firebase auth.
    // 1) Try backend login first (works for all Mongo users, including pre-Firebase accounts).
    try {
      const response = await axios.post(`${API_BASE_URL}/api/auth/login`, {
        identifier: trimmedIdentifier,
        password
      }, { withCredentials: true });
      const payload = response.data;
      setUserData(payload);
      saveSession(payload.token, payload.user, payload.branches, 'backend');
      return payload;
    } catch (err) {
      // Only fall back to Firebase email/password if it's an email identifier and backend returned 401.
      const status = err?.response?.status;
      if (!trimmedIdentifier.includes('@') || (status && status !== 401)) {
        throw err;
      }
    }

    // 2) Firebase login (email/password or Google) + backend session hydration via firebase-login.
    const userCredential = await signInWithEmailAndPassword(auth, trimmedIdentifier, password);
    const idToken = await userCredential.user.getIdToken();
    const response = await axios.post(`${API_BASE_URL}/api/auth/firebase-login`, { idToken });
    const payload = { ...response.data, token: idToken };
    setUserData(payload);
    saveSession(idToken, payload.user, payload.branches, 'firebase');
    return payload;
  };

  const register = async (email, password, extraData) => {
    try {
      isRegistering.current = true;
      const { user: firebaseUser } = await createUserWithEmailAndPassword(auth, email, password);
      const idToken = await firebaseUser.getIdToken();
      
      // Create staff/user in MongoDB via our API
      const response = await axios.post(`${API_BASE_URL}/api/auth/register`, {
        ...extraData,
        email,
        password, // Added this field
        firebaseUid: firebaseUser.uid
      }, {
        headers: { Authorization: `Bearer ${idToken}` },
        withCredentials: true
      });

      const payload = { ...response.data, token: idToken };
      setUserData(payload);
      saveSession(idToken, payload.user, payload.branches, 'firebase');
      return payload;
    } finally {
      isRegistering.current = false;
    }
  };

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const userCredential = await signInWithPopup(auth, provider);
    const idToken = await userCredential.user.getIdToken();
    const response = await axios.post(`${API_BASE_URL}/api/auth/firebase-login`, { idToken });
    const payload = { ...response.data, token: idToken };
    setUserData(payload);
    saveSession(idToken, payload.user, payload.branches, 'firebase');
    return payload;
  };

  const signUpWithGoogle = async () => {
    isRegistering.current = true;
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      const firebaseUser = userCredential.user;
      const idToken = await firebaseUser.getIdToken();

      try {
        const response = await axios.post(`${API_BASE_URL}/api/auth/firebase-login`, { idToken });
        const payload = { ...response.data, token: idToken };
        setUserData(payload);
        saveSession(idToken, payload.user, payload.branches, 'firebase');
        return { alreadyRegistered: true, payload };
      } catch (err) {
        if (err?.response?.status === 401 && err?.response?.data?.code === 'USER_NOT_LINKED') {
          return {
            needsRegistration: true,
            idToken,
            firebaseUser: {
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || '',
              email: firebaseUser.email || ''
            }
          };
        }
        throw err;
      }
    } finally {
      isRegistering.current = false;
    }
  };

  const sendSignupOtp = async (email) => {
    const response = await axios.post(`${API_BASE_URL}/api/v1/auth/send-signup-otp`, { email });
    return response.data;
  };

  const verifySignupOtp = async (email, otp) => {
    const response = await axios.post(`${API_BASE_URL}/api/v1/auth/verify-signup-otp`, { email, otp });
    return response.data;
  };

  const completeGoogleRegistration = async ({ idToken, name, email, phone, password, cafeName, branchName }) => {
    isRegistering.current = true;
    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/v1/auth/register`,
        {
          name,
          email,
          phone,
          ...(password ? { password } : {}),
          cafeName,
          branchName: branchName || cafeName,
          role: 'admin'
        },
        {
          headers: { Authorization: `Bearer ${idToken}` },
          withCredentials: true
        }
      );
      const payload = { ...response.data, token: idToken };
      setUserData(payload);
      saveSession(idToken, payload.user, payload.branches, 'firebase');
      return payload;
    } finally {
      isRegistering.current = false;
    }
  };

  const logout = async () => {
    clearSession();
    setUserData(null);
    return signOut(auth);
  };

  const sendPasswordResetOtp = async (email) => {
    const resp = await axios.post(`${API_BASE_URL}/api/v1/auth/forgot-password`, { email });
    return resp.data;
  };

  const verifyPasswordResetOtp = async (email, otp) => {
    const resp = await axios.post(`${API_BASE_URL}/api/v1/auth/verify-reset-otp`, { email, otp });
    return resp.data;
  };

  const completePasswordReset = async ({ resetToken, password }) => {
    const resp = await axios.post(`${API_BASE_URL}/api/v1/auth/reset-password`, { resetToken, password });
    return resp.data;
  };

  const resetPassword = sendPasswordResetOtp;

  const resetRecaptcha = () => {
    if (window.recaptchaVerifier) {
      try {
        window.recaptchaVerifier.clear();
      } catch (_) {
        // ignore clear errors
      }
      window.recaptchaVerifier = null;
    }
  };

  const sendWhatsappOtp = async (phone) => {
    const response = await axios.post(`${API_BASE_URL}/api/v1/auth/send-whatsapp-otp`, { phone });
    return response.data;
  };

  const verifyWhatsappOtp = async (phone, otp) => {
    const response = await axios.post(
      `${API_BASE_URL}/api/v1/auth/verify-whatsapp-otp`,
      { phone, otp },
      { withCredentials: true }
    );
    const payload = response.data;
    setUserData(payload);
    saveSession(payload.token, payload.user, payload.branches, 'backend');
    return payload;
  };

  const setupRecaptcha = (containerId) => {
    if (!containerId) return null;
    if (window.recaptchaVerifier) return window.recaptchaVerifier;

    try {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
        size: 'invisible',
        callback: () => {
          // reCAPTCHA solved
        },
        'expired-callback': () => {
          resetRecaptcha();
        }
      });
      return window.recaptchaVerifier;
    } catch (err) {
      console.error('[Auth] Recaptcha setup failed:', err);
      resetRecaptcha();
      return null;
    }
  };

  const signInWithPhone = async (phoneNumber, verifier) => {
    try {
      const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, verifier);
      return confirmationResult;
    } catch (err) {
      console.error('[Auth] Phone sign-in failed:', err);
      throw err;
    }
  };

  const verifyOtp = async (confirmationResult, code) => {
    try {
      const result = await confirmationResult.confirm(code);
      const user = result.user;
      const idToken = await user.getIdToken();
      const response = await axios.post(`${API_BASE_URL}/api/auth/firebase-login`, { idToken });
      const payload = { ...response.data, token: idToken };
      
      setUserData(payload);
      saveSession(idToken, payload.user, payload.branches, 'firebase');
      
      return payload;
    } catch (err) {
      console.error('[Auth] OTP verification failed:', err);
      throw err;
    }
  };

  useEffect(() => {
    // 1. Initial check: Try to restore session from localStorage for legacy users or fast-boot
    const restoreSession = () => {
      const token = getToken();
      const user = getCurrentUser();
      const branches = getBranches();
      const provider = getAuthProvider();

      if (token && user) {
        setUserData({ user, branches, token });
        // Only stop loading if it's NOT a firebase session. 
        // Firebase sessions must wait for the onAuthStateChanged listener to verify/refresh.
        if (provider !== 'firebase') {
          setLoading(false);
        }
      } else {
        // No session at all, we can stop loading (unless we expect a firebase redirect/sync)
        if (provider !== 'firebase') {
          setLoading(false);
        }
      }
    };

    restoreSession();

    // 2. Firebase Listener: Keeps Firebase state in sync
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);

      if (user && !isRegistering.current) {
        try {
          const idToken = await user.getIdToken();
          // Auto-sync session with backend on reload
          const response = await axios.post(`${API_BASE_URL}/api/auth/firebase-login`, { idToken });
          const payload = { ...response.data, token: idToken };
          setUserData(payload);
          // Sync with localStorage for the API client
          saveSession(idToken, payload.user, payload.branches, 'firebase');
        } catch (err) {
          console.error('[AuthContext] Session sync failed:', err);
          if (getAuthProvider() === 'firebase') {
            clearSession();
            setUserData(null);
          }
        }
      } else if (!user && !getToken()) {
        setUserData(null);
      }

      // Always stop loading after the first firebase auth event
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Listen for permission denied popup events
  useEffect(() => {
    const handlePermissionDenied = (e) => {
      const { required, message } = e.detail || {};
      // Show a toast or modal with permission details
      console.log('[Permission Denied]', message, 'Required:', required);
      // You can import and use your toast system here
      // pushToast?.({ title: 'Permission Required', message, type: 'warning' });
    };

    window.addEventListener('app:permission-denied', handlePermissionDenied);
    return () => window.removeEventListener('app:permission-denied', handlePermissionDenied);
  }, []);

  // Derive effective role (owner gets superadmin-like access)
  const effectiveRole = useMemo(() => {
    const baseRole = userData?.user?.role || getCurrentUser()?.role;
    if (isOwner && baseRole !== 'superadmin') {
      return 'superadmin';
    }
    return baseRole;
  }, [userData?.user?.role, isOwner]);

  const value = {
    currentUser,
    userData,
    loading,
    isOwner,
    effectiveRole,
    login,
    register,
    sendSignupOtp,
    verifySignupOtp,
    loginWithGoogle,
    signUpWithGoogle,
    completeGoogleRegistration,
    logout,
    resetPassword,
    sendPasswordResetOtp,
    verifyPasswordResetOtp,
    completePasswordReset,
    setupRecaptcha,
    resetRecaptcha,
    signInWithPhone,
    verifyOtp,
    sendWhatsappOtp,
    verifyWhatsappOtp,
    isAuthenticated: !!userData?.token
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
