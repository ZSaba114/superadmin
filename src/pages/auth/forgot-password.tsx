import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { forgotPassword } from "@/store/authRequests";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({
    email: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const emailInputRef = useRef<HTMLInputElement>(null);
  const submitButtonRef = useRef<HTMLButtonElement>(null);

  const validateForm = () => {
    const newErrors = {
      email: "",
    };
    let isValid = true;

    // Email validation
    if (!email.trim()) {
      newErrors.email = "Email is required";
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email address";
      isValid = false;
    }

    setErrors(newErrors);

    // Focus email field for accessibility if invalid
    if (!isValid && emailInputRef.current) {
      emailInputRef.current.focus();
    }

    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess("");

    if (!validateForm()) {
      setIsLoading(false);
      return;
    }

    try {
      await forgotPassword(email);
      setSuccess("Password reset email sent! Please check your inbox.");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to send reset email. Please try again.",
      );
      // Focus submit button for screen readers to announce the error
      submitButtonRef.current?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <Card className="shadow-guestclic-lg border-border">
          <CardHeader className="text-center space-y-2">
            <CardTitle className="text-3xl font-bold font-display text-foreground">
              Forgot Password
            </CardTitle>
            <p className="text-sm text-muted-foreground font-body">
              Enter your super admin email address and we'll send you a reset
              link
            </p>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Error Display */}
            {error && (
              <div
                className="bg-error-50 border border-error-200 text-error-700 px-4 py-3 rounded-lg"
                role="alert"
                aria-live="polite"
              >
                {error}
              </div>
            )}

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

            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <div className="space-y-2">
                <Label
                  htmlFor="email"
                  className="text-sm font-medium text-foreground font-body"
                >
                  Email Address <span aria-hidden="true">*</span>
                </Label>
                <Input
                  ref={emailInputRef}
                  id="email"
                  name="email"
                  type="text"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) {
                      setErrors({ ...errors, email: "" });
                    }
                  }}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                    errors.email
                      ? "border-error-500 focus:ring-error-500 focus:border-error-500"
                      : "border-border"
                  }`}
                  placeholder="super.admin@yourcompany.com"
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

              <Button
                ref={submitButtonRef}
                type="submit"
                className="w-full btn-primary font-body"
                disabled={isLoading}
                aria-describedby={
                  error ? "form-error" : success ? "form-success" : undefined
                }
              >
                {isLoading ? "Sending..." : "Send Reset Email"}
              </Button>
              <Button
                type="button"
                className="w-full btn-secondary font-body"
                variant="secondary"
                size="sm"
                onClick={() => navigate("/auth/sign-in")}
                aria-label="Back to sign in page"
              >
                Back to Sign In
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
