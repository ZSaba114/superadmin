import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate, useParams } from "react-router-dom";
import { resetPassword } from "@/store/authRequests";
import { Eye, EyeOff } from "lucide-react";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isValidToken, setIsValidToken] = useState(true);
  const navigate = useNavigate();
  const { token } = useParams();
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const confirmPasswordInputRef = useRef<HTMLInputElement>(null);
  const submitButtonRef = useRef<HTMLButtonElement>(null);

  const calculatePasswordStrength = (password: string) => {
    const checks = {
      length: false,
      lowercase: false,
      uppercase: false,
      numbers: false,
      special: false,
    };

    if (!password)
      return { score: 0, message: "", color: "", percentage: 0, checks };

    checks.length = password.length >= 8 && password.length <= 128;
    checks.lowercase = /[a-z]/.test(password);
    checks.uppercase = /[A-Z]/.test(password);
    checks.numbers = /\d/.test(password);
    checks.special = /[@$!%*?&]/.test(password);

    // Only count score if all requirements are met
    const allMet = Object.values(checks).every((check) => check);
    let score = 0;

    if (allMet) {
      // If all requirements met, calculate actual strength
      if (password.length >= 12) score = 5;
      else if (password.length >= 10) score = 4;
      else score = 3;
    } else {
      // If requirements not met, show weak strength
      const metCount = Object.values(checks).filter((check) => check).length;
      score = Math.min(metCount, 2);
    }

    const strengthLevels = [
      { score: 0, message: "", color: "" },
      { score: 1, message: "Very weak", color: "bg-red-500" },
      { score: 2, message: "Weak", color: "bg-orange-500" },
      { score: 3, message: "Fair", color: "bg-yellow-500" },
      { score: 4, message: "Good", color: "bg-blue-500" },
      { score: 5, message: "Strong", color: "bg-green-500" },
    ];

    const strength = strengthLevels[score];
    const percentage = (score / 5) * 100;

    return {
      score,
      message: strength.message,
      color: strength.color,
      percentage,
      checks,
    };
  };

  const passwordStrength = calculatePasswordStrength(password);

  useEffect(() => {
    if (!token) {
      setError("Invalid reset link. Please request a new password reset.");
      setIsValidToken(false);
    }
  }, [token]);

  const validateForm = () => {
    const newErrors = {
      password: "",
      confirmPassword: "",
    };
    let isValid = true;
    let firstInvalidField: HTMLInputElement | null = null;

    // Password validation
    if (!password) {
      newErrors.password = "Password is required";
      isValid = false;
      firstInvalidField = passwordInputRef.current;
    } else if (password.length < 8 || password.length > 128) {
      newErrors.password = "Password must be between 8 and 128 characters";
      isValid = false;
      firstInvalidField = passwordInputRef.current;
    } else if (
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(
        password,
      )
    ) {
      newErrors.password =
        "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)";
      isValid = false;
      firstInvalidField = passwordInputRef.current;
    }

    // Confirm password validation
    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
      isValid = false;
      firstInvalidField = firstInvalidField || confirmPasswordInputRef.current;
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
      isValid = false;
      firstInvalidField = firstInvalidField || confirmPasswordInputRef.current;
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
    setIsLoading(true);
    setError("");
    setSuccess("");

    if (!token) {
      setError("Invalid reset link. Please request a new password reset.");
      setIsLoading(false);
      return;
    }

    if (!validateForm()) {
      setIsLoading(false);
      return;
    }

    try {
      await resetPassword(token, password);
      setSuccess("Password reset successfully! Redirecting to sign in...");
      setTimeout(() => {
        navigate("/auth/sign-in");
      }, 2000);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to reset password. Please try again.",
      );
      // Focus submit button for screen readers to announce the error
      submitButtonRef.current?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  if (!isValidToken) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <Card className="shadow-lg border border-gray-200">
            <CardHeader className="text-center space-y-2">
              <CardTitle className="text-3xl font-bold text-gray-900">
                Invalid Reset Link
              </CardTitle>
              <p className="text-sm text-gray-600">
                This password reset link is invalid or has expired.
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <Link
                  to="/auth/forgot-password"
                  className="font-normal text-primary-600 hover:text-primary-700"
                >
                  Request a new reset link
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <Card className="shadow-lg border border-gray-200">
          <CardHeader className="text-center space-y-2">
            <CardTitle className="text-3xl font-bold text-gray-900">
              Reset Password
            </CardTitle>
            <p className="text-sm text-gray-600">
              Enter your new password below
            </p>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Error Display */}
            {error && (
              <div
                className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg"
                role="alert"
                aria-live="polite"
              >
                {error}
              </div>
            )}

            {/* Success Display */}
            {success && (
              <div
                className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg"
                role="status"
                aria-live="polite"
              >
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <div className="space-y-2">
                <Label
                  htmlFor="password"
                  className="text-sm font-normal text-gray-700"
                >
                  New Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) {
                        setErrors({ ...errors, password: "" });
                      }
                    }}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 pr-12 ${
                      errors.password
                        ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                        : "border-gray-300"
                    }`}
                    placeholder="Enter new password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 hover:bg-gray-100"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-500" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-500" />
                    )}
                  </Button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                )}

                {password && (
                  <div className="mt-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-600">
                        Password strength
                      </span>
                      <span
                        className={`text-xs font-medium ${
                          passwordStrength.score <= 2
                            ? "text-red-600"
                            : passwordStrength.score === 3
                              ? "text-yellow-600"
                              : passwordStrength.score === 4
                                ? "text-blue-600"
                                : "text-green-600"
                        }`}
                      >
                        {passwordStrength.message}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ease-out ${
                          passwordStrength.color || "bg-gray-300"
                        }`}
                        style={{ width: `${passwordStrength.percentage}%` }}
                      />
                    </div>

                    {/* Password Requirements */}
                    <div className="space-y-1 mt-2">
                      <p className="text-xs font-medium text-gray-700 mb-1">
                        Password must contain:
                      </p>
                      <ul className="space-y-1">
                        <li
                          className={`text-xs flex items-center ${
                            passwordStrength.checks.length
                              ? "text-green-600 line-through"
                              : "text-gray-500"
                          }`}
                        >
                          <span className="mr-2">
                            {passwordStrength.checks.length ? "✓" : "○"}
                          </span>
                          Between 8 and 128 characters
                        </li>
                        <li
                          className={`text-xs flex items-center ${
                            passwordStrength.checks.lowercase
                              ? "text-green-600 line-through"
                              : "text-gray-500"
                          }`}
                        >
                          <span className="mr-2">
                            {passwordStrength.checks.lowercase ? "✓" : "○"}
                          </span>
                          At least one lowercase letter (a-z)
                        </li>
                        <li
                          className={`text-xs flex items-center ${
                            passwordStrength.checks.uppercase
                              ? "text-green-600 line-through"
                              : "text-gray-500"
                          }`}
                        >
                          <span className="mr-2">
                            {passwordStrength.checks.uppercase ? "✓" : "○"}
                          </span>
                          At least one uppercase letter (A-Z)
                        </li>
                        <li
                          className={`text-xs flex items-center ${
                            passwordStrength.checks.numbers
                              ? "text-green-600 line-through"
                              : "text-gray-500"
                          }`}
                        >
                          <span className="mr-2">
                            {passwordStrength.checks.numbers ? "✓" : "○"}
                          </span>
                          At least one number (0-9)
                        </li>
                        <li
                          className={`text-xs flex items-center ${
                            passwordStrength.checks.special
                              ? "text-green-600 line-through"
                              : "text-gray-500"
                          }`}
                        >
                          <span className="mr-2">
                            {passwordStrength.checks.special ? "✓" : "○"}
                          </span>
                          At least one special character (@$!%*?&)
                        </li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="confirm-password"
                  className="text-sm font-normal text-gray-700"
                >
                  Confirm New Password
                </Label>
                <div className="relative">
                  <Input
                    id="confirm-password"
                    name="confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errors.confirmPassword) {
                        setErrors({ ...errors, confirmPassword: "" });
                      }
                    }}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 pr-12 ${
                      errors.confirmPassword
                        ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                        : "border-gray-300"
                    }`}
                    placeholder="Confirm new password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 hover:bg-gray-100"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-500" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-500" />
                    )}
                  </Button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Resetting..." : "Reset Password"}
              </Button>

              <Button
                type="button"
                className="w-full"
                variant="secondary"
                size="sm"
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
