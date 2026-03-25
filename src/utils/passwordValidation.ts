export interface PasswordStrengthResult {
  score: number;
  message: string;
  color: string;
  percentage: number;
  checks: {
    length: boolean;
    lowercase: boolean;
    uppercase: boolean;
    numbers: boolean;
    special: boolean;
  };
}

export const calculatePasswordStrength = (password: string): PasswordStrengthResult => {
  const checks = {
    length: false,
    lowercase: false,
    uppercase: false,
    numbers: false,
    special: false,
  };

  if (!password) {
    return { score: 0, message: "", color: "", percentage: 0, checks };
  }

  checks.length = password.length >= 8 && password.length <= 128;
  checks.lowercase = /[a-z]/.test(password);
  checks.uppercase = /[A-Z]/.test(password);
  checks.numbers = /\d/.test(password);
  checks.special = /[@$!%*?&]/.test(password);

  // Only count score if all requirements are met
  let score = 0;

  if (checks.length && checks.lowercase && checks.uppercase && checks.numbers && checks.special) {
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

export const validatePassword = (password: string, confirmPassword?: string) => {
  const errors: Record<string, string> = {};

  if (!password) {
    errors.password = "Password is required";
  } else if (password.length < 8 || password.length > 128) {
    errors.password = "Password must be between 8 and 128 characters";
  } else if (
    !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(
      password,
    )
  ) {
    errors.password =
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)";
  }

  if (confirmPassword !== undefined) {
    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
