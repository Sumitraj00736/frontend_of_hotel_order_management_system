import React from "react";
import { Navigate } from "react-router-dom";

// Password reset now uses the 3-step email OTP flow on /forgot-password.
const ResetPassword = () => <Navigate to="/forgot-password" replace />;

export default ResetPassword;
