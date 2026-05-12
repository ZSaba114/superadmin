import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";
import { Eye, EyeOff } from "lucide-react";
import ReCAPTCHA from "react-google-recaptcha";

// TypeScript declaration for grecaptcha
declare global {
  interface Window {
    grecaptcha: {
      reset: () => void;
    };
  }
}

export default function SignIn() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [errors, setErrors] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [recaptchaToken, setRecaptchaToken] = useState<string | undefined>(
    undefined,
  );
  const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY || "";
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading, isAuthenticated, user } = useAuth();
  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const submitButtonRef = useRef<HTMLButtonElement>(null);
  const LOGO_URL = import.meta.env.VITE_LOGOPLUSTEXT_URL; // Direct image URL that won't be proxied

  // Redirect if already authenticated on mount or when auth state changes
  useEffect(() => {
    if (isAuthenticated && user) {
      // Only allow super_admin to access this frontend
      if (user.role !== "super_admin") {
        setError(
          "Access denied. This admin panel is for super administrators only.",
        );
        // Logout the user immediately
        setTimeout(() => {
          window.location.href = `${import.meta.env.VITE_BASE_PATH || ""}/auth/sign-in`;
        }, 3000);
        return;
      }

      // Redirect super admin to dashboard
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  // Check for success message from email verification
  useEffect(() => {
    if (location.state?.message) {
      setSuccess(location.state.message);
      // Clear the message after 5 seconds
      const timer = setTimeout(() => {
        setSuccess("");
        // Clear location state to prevent message from reappearing
        window.history.replaceState({}, document.title);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [location.state]);

  const validateForm = () => {
    const newErrors = {
      email: "",
      password: "",
    };
    let isValid = true;
    let firstInvalidField: HTMLInputElement | null = null;

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
      isValid = false;
      firstInvalidField = emailInputRef.current;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
      isValid = false;
      firstInvalidField = emailInputRef.current;
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = "Password is required";
      isValid = false;
      firstInvalidField = firstInvalidField || passwordInputRef.current;
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters long";
      isValid = false;
      firstInvalidField = firstInvalidField || passwordInputRef.current;
    }

    // reCAPTCHA validation - only check if other fields are valid
    if (isValid && !recaptchaToken) {
      setError("Please complete the reCAPTCHA verification");
      isValid = false;
    }

    setErrors(newErrors);

    // Focus first invalid field for accessibility
    if (firstInvalidField) {
      firstInvalidField.focus();
    }

    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    console.log(
      "🚀 FRONTEND: Form submitted - rememberMe value:",
      formData.rememberMe,
    );

    if (!validateForm()) {
      return;
    }

    try {
      const loginResult = await login(
        formData.email,
        formData.password,
        formData.rememberMe,
        recaptchaToken,
      );
      console.log(
        "✅ FRONTEND: Login completed successfully - rememberMe was:",
        formData.rememberMe,
      );
      console.log("🔍 DEBUG: Login result:", loginResult);
      console.log("🔍 DEBUG: User role:", loginResult?.user?.role);

      // Check user role from login response
      if (
        loginResult &&
        loginResult.user &&
        loginResult.user.role !== "super_admin"
      ) {
        console.log("🚫 DEBUG: Role check failed - denying access");
        setError(
          "Access denied. This admin panel is for super administrators only.",
        );
        // Logout the user immediately by clearing any stored data
        setTimeout(() => {
          window.location.href = `${import.meta.env.VITE_BASE_PATH || ""}/auth/sign-in`;
        }, 2000);
        return;
      }

      console.log("✅ DEBUG: Role check passed - allowing access");
      // Login successful and user is super admin - useEffect will handle redirect
    } catch (err: any) {
      console.log(
        "❌ FRONTEND: Login failed - rememberMe was:",
        formData.rememberMe,
      );

      const errorMessage =
        err.response?.data?.message || "Login failed. Please try again.";

      // Handle reCAPTCHA timeout or duplicate token
      if (err.response?.data?.error?.includes("timeout-or-duplicate")) {
        setError("reCAPTCHA expired. Please verify again.");
        setRecaptchaToken(undefined); // Reset token
        // Reset reCAPTCHA widget using ref
        if (recaptchaRef.current) {
          recaptchaRef.current.reset();
        }
        return;
      }

      // Check if the error is due to being a non-super admin (403 status)
      if (
        err.response?.status === 403 ||
        errorMessage.includes("Access denied") ||
        errorMessage.includes("super administrator")
      ) {
        console.log("🚫 DEBUG: 403 Access denied - non-super admin blocked");
        setError(
          "Access denied. This admin panel is for super administrators only.",
        );
        return;
      }

      // Check if the error is due to unverified email
      if (errorMessage === "Email not verified, please check your email") {
        console.log(
          "🔍 DEBUG: Email not verified, redirecting to verification...",
        );

        // Navigate to verification page (user will re-login after verification)
        navigate("/auth/email-verification", {
          state: { email: formData.email },
        });
        return;
      }

      setError(errorMessage);
      // Focus submit button for screen readers to announce the error
      submitButtonRef.current?.focus();
    }
  };

  return (
    <div className="flex min-h-screen bg-background grain-texture">
      {/* Left Pane - Logo and Branding */}
      <div className="hidden lg:flex items-center justify-center flex-1 relative z-10 bg-card/80">
        <div className="max-w-md text-center px-8">
          <img
            src={LOGO_URL}
            alt="GuestClic Logo"
            className="mx-auto mb-8 object-contain"
            style={{ height: "400px", width: "auto", maxWidth: "100%" }}
          />
          <h2 className="text-2xl font-bold font-display text-foreground mb-4">
            GuestClic Super Admin Panel
          </h2>
          <p className="text-muted-foreground font-body">
            Complete administrative control and system management
          </p>
        </div>
      </div>

      {/* Right Pane - Sign In Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative z-10">
        <div className="max-w-md w-full">
          <Card className="shadow-guestclic-lg border-border bg-card/95">
            <CardHeader className="text-center space-y-2">
              <div className="lg:hidden">
                <img
                  src={LOGO_URL}
                  alt="GuestClic Logo"
                  className="h-12 w-auto mx-auto mb-4"
                />
              </div>
              <CardTitle className="text-3xl font-bold font-display text-foreground">
                Sign In
              </CardTitle>
              <p className="text-sm text-muted-foreground font-body">
                Welcome back! Please sign in to your super administrator account
              </p>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Success Display */}
              {success && (
                <div
                  className="bg-success-50 border border-success-200 text-success-700 px-4 py-3 rounded-lg"
                  role="status"
                  aria-live="polite"
                >
                  {success}
                </div>
              )}

              {/* Error Display */}
              {error && (
                <div
                  className="bg-error-50 border border-error-200 text-error-700 px-4 py-3 rounded-lg"
                  role="alert"
                  aria-live="polite"
                  id="form-error"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <div className="space-y-2">
                  <Label
                    htmlFor="email"
                    className="text-sm font-medium text-foreground font-body"
                  >
                    Email <span aria-hidden="true">*</span>
                  </Label>
                  <Input
                    ref={emailInputRef}
                    id="email"
                    name="email"
                    type="text"
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value });
                      if (errors.email) {
                        setErrors({ ...errors, email: "" });
                      }
                    }}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                      errors.email
                        ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                        : "border-border"
                    }`}
                    placeholder="your@email.com"
                    aria-required="true"
                    aria-describedby={errors.email ? "email-error" : undefined}
                    aria-invalid={errors.email ? "true" : "false"}
                    autoComplete="email"
                  />
                  {errors.email && (
                    <p
                      id="email-error"
                      className="mt-1 text-sm text-error-600 font-body"
                      role="alert"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="password"
                    className="text-sm font-medium text-muted-foreground font-body"
                  >
                    Password <span aria-hidden="true">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      ref={passwordInputRef}
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={(e) => {
                        setFormData({ ...formData, password: e.target.value });
                        if (errors.password) {
                          setErrors({ ...errors, password: "" });
                        }
                      }}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 pr-12 ${
                        errors.password
                          ? "border-error-500 focus:ring-error-500 focus:border-error-500"
                          : "border-border"
                      }`}
                      placeholder="•••••••"
                      aria-required="true"
                      aria-describedby={
                        errors.password ? "password-error" : "password-toggle"
                      }
                      aria-invalid={errors.password ? "true" : "false"}
                      autoComplete="current-password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 border-border hover:bg-muted"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      aria-pressed={showPassword}
                      id="password-toggle"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                  {errors.password && (
                    <p
                      id="password-error"
                      className="mt-1 text-sm text-error-600 font-body"
                      role="alert"
                    >
                      {errors.password}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="remember-me"
                      checked={formData.rememberMe}
                      onCheckedChange={(checked) => {
                        console.log(
                          "📝 FRONTEND: Remember me checkbox changed - new value:",
                          checked,
                        );
                        setFormData({
                          ...formData,
                          rememberMe: checked as boolean,
                        });
                      }}
                    />
                    <Label
                      htmlFor="remember-me"
                      className="text-sm text-foreground cursor-pointer font-body"
                    >
                      Remember me
                    </Label>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/auth/forgot-password")}
                    aria-label="Forgot password? Go to password reset page"
                    className="text-accent hover:text-muted-foreground font-body"
                  >
                    Forgot password?
                  </Button>
                </div>
                <ReCAPTCHA
                  ref={recaptchaRef}
                  sitekey={recaptchaSiteKey}
                  onChange={(value) => {
                    setRecaptchaToken(value || undefined);
                    // Clear reCAPTCHA error when token is received
                    if (
                      value &&
                      error === "Please complete the reCAPTCHA verification"
                    ) {
                      setError("");
                    }
                  }}
                />
                <Button
                  ref={submitButtonRef}
                  type="submit"
                  className="w-full btn-primary font-body"
                  disabled={isLoading}
                  aria-describedby={error ? "form-error" : undefined}
                >
                  {isLoading ? "Signing in..." : "Sign In"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
