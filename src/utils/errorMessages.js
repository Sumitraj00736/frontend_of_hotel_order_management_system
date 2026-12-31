const FIREBASE_ERROR_MAP = {
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/invalid-credential': 'Invalid email or password. Please check your credentials and try again.',
  'auth/wrong-password': 'Incorrect password. Please try again.',
  'auth/user-not-found': 'No account found with this email address.',
  'auth/email-already-in-use': 'An account with this email already exists. Please sign in instead.',
  'auth/weak-password': 'Password is too weak. Use at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Please wait a few minutes and try again.',
  'auth/network-request-failed': 'Network error. Please check your internet connection and try again.',
  'auth/popup-closed-by-user': 'Google sign-in was cancelled. Please try again.',
  'auth/cancelled-popup-request': 'Google sign-in was cancelled. Please try again.',
  'auth/popup-blocked': 'Pop-up was blocked by your browser. Please allow pop-ups and try again.',
  'auth/user-disabled': 'This account has been disabled. Please contact your administrator.',
  'auth/requires-recent-login': 'Please sign in again to complete this action.',
  'auth/invalid-verification-code': 'Invalid verification code. Please check the code and try again.',
  'auth/code-expired': 'Verification code has expired. Please request a new one.',
  'auth/invalid-phone-number': 'Please enter a valid phone number.',
  'auth/missing-phone-number': 'Please enter your phone number.',
  'auth/quota-exceeded': 'Verification limit reached. Please try again later.',
  'auth/billing-not-enabled': 'Phone verification is temporarily unavailable. Please use Email Login.',
  'auth/account-exists-with-different-credential': 'An account already exists with this email using a different sign-in method.',
  'auth/operation-not-allowed': 'This sign-in method is currently unavailable.',
};

const API_CODE_MAP = {
  USER_NOT_LINKED: 'No restaurant account found for this Google email. Please sign up first.',
  SUBSCRIPTION_EXPIRED: 'Your subscription has expired. Please contact your branch administrator to renew.',
  SUBSCRIPTION_SUSPENDED: 'Your subscription is suspended. Please contact support or your administrator.',
  INSUFFICIENT_PERMISSIONS: 'You do not have permission to perform this action.',
  PLAN_LIMIT_REACHED: 'You have reached your current plan limit. Please upgrade your plan to continue.',
  ORDER_VERSION_CONFLICT: 'This order was updated by someone else. Please refresh and try again.',
};

const TECHNICAL_MESSAGE_PATTERN = /(firebase:|auth\/|axioserror|request failed with status code|network error|econnrefused|etimedout|enotfound|mongoservererror|mongoerror|e11000|cast to objectid|validationerror:|syntaxerror|typeerror|referenceerror|internal server error|stack|at\s+\w+\s*\()/i;

function extractFirebaseCode(err) {
  const rawCode = typeof err?.code === 'string' ? err.code.trim() : '';
  if (rawCode.startsWith('auth/')) return rawCode;

  const rawMsg = typeof err?.message === 'string' ? err.message : '';
  const match = rawMsg.match(/\b(auth\/[a-z0-9-]+)\b/i);
  return match ? match[1].toLowerCase() : '';
}

function isTechnicalMessage(msg) {
  if (!msg || typeof msg !== 'string') return true;
  const trimmed = msg.trim();
  if (!trimmed) return true;
  return TECHNICAL_MESSAGE_PATTERN.test(trimmed);
}

/**
 * Converts API, Axios, Firebase, or runtime errors into a clean user-facing message.
 * Technical details should stay in console/logs and never be shown in the UI.
 */
export function getFriendlyErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (!err) return fallback;

  if (typeof err === 'string') {
    return isTechnicalMessage(err) ? fallback : err.trim();
  }

  // 1) Firebase Auth error code (either err.code or embedded in err.message)
  const fbCode = extractFirebaseCode(err);
  if (fbCode) {
    return FIREBASE_ERROR_MAP[fbCode] || 'Authentication failed. Please check your details and try again.';
  }

  // 2) Structured backend API error response
  const data = err?.response?.data;
  const apiCode = typeof data?.code === 'string' ? data.code.trim() : '';
  const apiMessage = typeof data?.message === 'string' ? data.message.trim() : '';

  if (apiCode && API_CODE_MAP[apiCode]) {
    if (apiMessage && !isTechnicalMessage(apiMessage) && (apiCode === 'SUBSCRIPTION_EXPIRED' || apiCode === 'SUBSCRIPTION_SUSPENDED')) {
      return apiMessage;
    }
    return API_CODE_MAP[apiCode];
  }

  if (apiMessage && !isTechnicalMessage(apiMessage)) {
    return apiMessage;
  }

  // 3) Network / HTTP status fallbacks
  if (err?.code === 'ERR_NETWORK' || err?.message === 'Network Error') {
    return 'Unable to connect to the server. Please check your internet connection.';
  }
  if (err?.code === 'ECONNABORTED') {
    return 'The request took too long. Please try again.';
  }

  const status = err?.response?.status;
  if (status === 400) return 'Please check the entered details and try again.';
  if (status === 401) return 'Invalid credentials or your session has expired. Please sign in again.';
  if (status === 403) return 'You do not have permission to perform this action.';
  if (status === 404) return 'The requested information could not be found.';
  if (status === 409) return 'This record conflicts with an existing entry. Please refresh and try again.';
  if (status === 429) return 'Too many requests. Please wait a moment and try again.';
  if (status >= 500) return 'Server is temporarily unavailable. Please try again in a moment.';

  // 4) Non-technical local Error.message
  const localMessage = typeof err?.message === 'string' ? err.message.trim() : '';
  if (localMessage && !isTechnicalMessage(localMessage)) {
    return localMessage;
  }

  return fallback;
}
