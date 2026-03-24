import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  verifyEmail,
  resendVerificationEmail,
  login,
} from "@/store/authRequests";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useLoading } from "@/contexts/LoadingContext";

export default function EmailVerification() {
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [timeLeft, setTimeLeft] = useState(60); // Resend countdown
  const { setLoading } = useLoading();
  const navigate = useNavigate();
  const location = useLocation();
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    // Get email from location state or localStorage
    const stateEmail = location.state?.email;
    const storedEmail = localStorage.getItem("pendingVerificationEmail");
    const storedPassword = localStorage.getItem("pendingVerificationPassword");

    if (stateEmail) {
      setEmail(stateEmail);
      localStorage.setItem("pendingVerificationEmail", stateEmail);
    } else if (storedEmail) {
      setEmail(storedEmail);
    } else {
      // No email found, redirect to sign in
      navigate("/auth/sign-in");
    }

    // Get password for automatic login
    if (storedPassword) {
      setPassword(storedPassword);
    }
  }, [location.state, navigate]);

  useEffect(() => {
    // Countdown timer for resend button
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  const handleInputChange = (index: number, value: string) => {
    // Only allow numbers
    const numValue = value.replace(/[^0-9]/g, "");

    if (numValue.length <= 1) {
      const newCode = [...code];
      newCode[index] = numValue;
      setCode(newCode);

      // Auto-focus next input
      if (numValue && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    }

    // Clear error when user starts typing
    if (error) {
      setError("");
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    // Handle backspace
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    // Handle paste
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/[^0-9]/g, "");

    if (pastedData.length === 6) {
      const newCode = pastedData.split("");
      setCode(newCode);
      inputRefs.current[5]?.focus();
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();

    const verificationCode = code.join("");

    console.log("🔍 FRONTEND - Submitting verification:", {
      email,
      verificationCode,
    });

    if (verificationCode.length !== 6) {
      setError("Please enter all 6 digits");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const verificationResult = await verifyEmail(email, verificationCode);
      console.log(
        "✅ FRONTEND - Email verified successfully:",
        verificationResult,
      );

      // Clear stored email and password
      localStorage.removeItem("pendingVerificationEmail");
      localStorage.removeItem("pendingVerificationPassword");

      // If password is available, automatically log in
      if (password) {
        try {
          setSuccess("Email verified! Logging you in...");
          await login(email, password, false);

          // Clear password from memory
          setPassword("");

          setTimeout(() => {
            navigate("/", { replace: true });
          }, 1500);
        } catch (loginError: any) {
          console.error("❌ FRONTEND - Auto login failed:", loginError);
          setSuccess("Email verified! Please sign in to continue.");
          setTimeout(() => {
            navigate("/auth/sign-in", {
              state: { message: "Email verified! Please sign in to continue." },
            });
          }, 2000);
        }
      } else {
        // No password available, redirect to sign in
        setSuccess("Email verified successfully! Redirecting to sign in...");
        setTimeout(() => {
          navigate("/auth/sign-in", {
            state: { message: "Email verified! You can now sign in." },
          });
        }, 2000);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Invalid verification code. Please try again.",
      );
      // Clear the code on error
      setCode(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timeLeft > 0 || !email) return;

    setLoading(true);
    setError("");

    try {
      await resendVerificationEmail(email);
      setSuccess("Verification code sent successfully!");
      setTimeLeft(60); // Reset countdown
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Failed to resend verification code.",
      );
    } finally {
      setLoading(false);
    }
  };

  const maskEmail = (email: string) => {
    const [username, domain] = email.split("@");
    if (username.length <= 2) return email;

    const maskedUsername =
      username.substring(0, 2) + "*".repeat(username.length - 2);
    return `${maskedUsername}@${domain}`;
  };

  if (!email) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <Card className="shadow-guestclic-lg border-border">
          <CardHeader className="text-center space-y-2">
            <CardTitle className="text-3xl font-bold font-display text-foreground">
              Email Verification
            </CardTitle>
            <p className="text-sm text-muted-foreground font-body">
              We have sent a code to your email {maskEmail(email)}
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
                <Label className="text-sm font-medium text-foreground font-body">
                  Verification Code
                </Label>
                <div className="flex flex-row items-center justify-between gap-2 mx-auto w-full max-w-xs">
                  {code.map((digit, index) => (
                    <div key={index} className="w-16 h-16">
                      <input
                        ref={(el) => (inputRefs.current[index] = el)}
                        className="w-full h-full flex flex-col items-center justify-center text-center px-2 outline-none rounded-xl border border-border text-lg bg-card focus:bg-muted focus:ring-2 focus:ring-primary-500 focus:border-primary-500 font-display"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]"
                        maxLength={1}
                        value={digit}
                        onChange={(e) =>
                          handleInputChange(index, e.target.value)
                        }
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        onPaste={index === 0 ? handlePaste : undefined}
                        autoComplete="off"
                        aria-label={`Verification code digit ${index + 1}`}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <Button
                type="submit"
                className="w-full btn-primary font-body"
                disabled={code.join("").length !== 6}
              >
                {code.join("").length === 6
                  ? "Verify Account"
                  : "Enter 6-digit code"}
              </Button>

              <div className="text-center">
                <p className="text-sm text-muted-foreground font-body">
                  Didn't receive code?{" "}
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={timeLeft > 0}
                    className="font-medium text-accent hover:text-accent-600 disabled:text-muted disabled:cursor-not-allowed transition-colors font-body"
                  >
                    {timeLeft > 0 ? `Resend (${timeLeft}s)` : "Resend"}
                  </button>
                </p>
              </div>

              <Button
                type="button"
                className="w-full btn-secondary font-body"
                variant="secondary"
                onClick={() => navigate("/auth/sign-in")}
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
