import apiClient from "./apiClient";

export const signup = async (
  email: string,
  password: string,
  firstName: string,
  lastName: string,
) => {
  try {
    const response = await apiClient.post("/api/auth/signup", {
      email,
      password,
      firstName,
      lastName,
    });
    return response.data;
  } catch (err: any) {
    console.log("error", err.response?.data || err.message || err);
    throw err;
  }
};

export const login = async (
  email: string,
  password: string,
  rememberMe?: boolean,
) => {
  console.log(
    "🔑 FRONTEND: Login request - email:",
    email,
    "rememberMe:",
    rememberMe,
  );

  try {
    const response = await apiClient.post("/api/auth/login", {
      email,
      password,
      rememberMe,
    });
    console.log("✅ FRONTEND: Login successful - rememberMe was:", rememberMe);
    return response.data;
  } catch (err: any) {
    console.log(
      "❌ FRONTEND: Login failed - rememberMe was:",
      rememberMe,
      "error:",
      err.response?.data || err.message || err,
    );
    throw err;
  }
};

export const logout = async () => {
  try {
    const response = await apiClient.post("/api/auth/logout");
    return response.data;
  } catch (err: any) {
    console.log("error", err.response?.data || err.message || err);
    throw err;
  }
};

export const verifyEmail = async (email: string, code: string) => {
  try {
    const response = await apiClient.post("/api/auth/verify-email", {
      email,
      verificationCode: code,
    });
    return response.data;
  } catch (err: any) {
    console.log("error", err.response?.data || err.message || err);
    throw err;
  }
};

export const checkAuth = async () => {
  try {
    const response = await apiClient.get("/api/auth/check-auth");
    return response.data;
  } catch (err: any) {
    console.log(
      "🔍 FRONTEND CHECK-AUTH REQUEST:",
      err.response?.data || err.message || err,
    );
    throw err;
  }
};

export const forgotPassword = async (email: string) => {
  try {
    const response = await apiClient.post("/api/auth/forgot-password", {
      email,
    });
    return response.data;
  } catch (err: any) {
    console.log("error", err.response?.data || err.message || err);
    throw err;
  }
};

export const resetPassword = async (token: string, password: string) => {
  try {
    const response = await apiClient.post(`/api/auth/reset-password/${token}`, {
      password,
    });
    return response.data;
  } catch (err: any) {
    console.log("error", err.response?.data || err.message || err);
    throw err;
  }
};

export const resendVerificationEmail = async (email: string) => {
  try {
    const response = await apiClient.post("/api/auth/resend-verification", {
      email,
    });
    return response.data;
  } catch (err: any) {
    console.log("error", err.response?.data || err.message || err);
    throw err;
  }
};

export const refreshAccessToken = async () => {
  try {
    const response = await apiClient.post("/api/auth/refresh-token");
    return response.data;
  } catch (err: any) {
    console.log(
      "🔄 FRONTEND REFRESH TOKEN REQUEST:",
      err.response?.data || err.message || err,
    );
    throw err;
  }
};
