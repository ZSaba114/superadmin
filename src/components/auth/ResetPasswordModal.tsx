import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Lock, Eye, EyeOff } from "lucide-react";
import { calculatePasswordStrength, validatePassword } from "@/utils/passwordValidation";

interface PasswordState {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  showCurrentPassword: boolean;
  showNewPassword: boolean;
  showConfirmPassword: boolean;
}

interface ResetPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResetPassword: (data: { currentPassword: string; newPassword: string }) => Promise<void>;
  isResetting: boolean;
}

export default function ResetPasswordModal({
  isOpen,
  onClose,
  onResetPassword,
  isResetting,
}: ResetPasswordModalProps) {
  const [passwordData, setPasswordData] = useState<PasswordState>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    showCurrentPassword: false,
    showNewPassword: false,
    showConfirmPassword: false,
  });

  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});
  const [passwordStrength, setPasswordStrength] = useState(calculatePasswordStrength(""));

  const validatePasswordForm = () => {
    const errors: Record<string, string> = {};

    // Validate current password
    if (!passwordData.currentPassword) {
      errors.currentPassword = "Current password is required";
    }

    // Validate new password and confirmation
    const validation = validatePassword(
      passwordData.newPassword,
      passwordData.confirmPassword,
    );

    if (!validation.isValid) {
      Object.assign(errors, validation.errors);
    }

    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return false;
    }

    setPasswordErrors({});
    return true;
  };

  const handlePasswordChange = (
    field: keyof PasswordState,
    value: string | boolean,
  ) => {
    setPasswordData((prev) => ({ ...prev, [field]: value }));
    if (passwordErrors[field]) {
      setPasswordErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validatePasswordForm()) {
      return;
    }

    await onResetPassword({
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword,
    });

    // Reset form on successful submission
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
      showCurrentPassword: false,
      showNewPassword: false,
      showConfirmPassword: false,
    });
    setPasswordErrors({});
    setPasswordStrength(calculatePasswordStrength(""));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] p-0">
        <div className="flex flex-col max-h-[90vh]">
          {/* Fixed header */}
          <DialogHeader className="px-6 pt-6 pb-4 shrink-0">
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Lock className="w-5 h-5" />
              Reset Password
            </DialogTitle>
            <DialogDescription>
              Enter your current password and choose a new secure password for
              your account.
            </DialogDescription>
          </DialogHeader>

          {/* Scrollable body */}
          <div className="flex-1 overflow-y-auto px-6">
            <form
              id="password-reset-form"
              onSubmit={handleSubmit}
              className="space-y-6 pb-6"
            >
              <div>
                <Label
                  htmlFor="currentPassword"
                  className="text-sm font-medium text-stone-900"
                >
                  Current Password
                </Label>
                <div className="relative">
                  <Input
                    id="currentPassword"
                    type={
                      passwordData.showCurrentPassword ? "text" : "password"
                    }
                    value={passwordData.currentPassword}
                    onChange={(e) =>
                      handlePasswordChange("currentPassword", e.target.value)
                    }
                    className={`pr-10 ${
                      passwordErrors.currentPassword
                        ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                        : "border-border"
                    }`}
                    placeholder="Enter your current password"
                    aria-invalid={
                      passwordErrors.currentPassword ? "true" : "false"
                    }
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handlePasswordChange(
                        "showCurrentPassword",
                        !passwordData.showCurrentPassword,
                      )
                    }
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {passwordData.showCurrentPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {passwordErrors.currentPassword && (
                  <p className="text-sm text-red-500 mt-1">
                    {passwordErrors.currentPassword}
                  </p>
                )}
              </div>

              <div>
                <Label
                  htmlFor="newPassword"
                  className="text-sm font-medium text-stone-900"
                >
                  New Password
                </Label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={
                      passwordData.showNewPassword ? "text" : "password"
                    }
                    value={passwordData.newPassword}
                    onChange={(e) => {
                      const newPassword = e.target.value;
                      handlePasswordChange("newPassword", newPassword);
                      // Update password strength when new password changes
                      if (newPassword) {
                        setPasswordStrength(calculatePasswordStrength(newPassword));
                      }
                    }}
                    className={`pr-10 ${
                      passwordErrors.newPassword
                        ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                        : "border-border"
                    }`}
                    placeholder="Enter your new password"
                    aria-invalid={
                      passwordErrors.newPassword ? "true" : "false"
                    }
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handlePasswordChange(
                        "showNewPassword",
                        !passwordData.showNewPassword,
                      )
                    }
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {passwordData.showNewPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {passwordErrors.newPassword && (
                  <p className="text-sm text-red-500 mt-1">
                    {passwordErrors.newPassword}
                  </p>
                )}
                {/* Password Strength Meter */}
                {passwordData.newPassword && (
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground font-body">
                        Password strength
                      </span>
                      <span
                        className={`text-xs font-medium font-body ${
                          passwordStrength.score <= 2
                            ? "text-error-600"
                            : passwordStrength.score === 3
                              ? "text-warning-600"
                              : passwordStrength.score === 4
                                ? "text-info-600"
                                : "text-success-600"
                        }`}
                      >
                        {passwordStrength.message}
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ease-out ${
                          passwordStrength.color || "bg-border"
                        }`}
                        style={{ width: `${passwordStrength.percentage}%` }}
                      />
                    </div>
                    {/* Password Requirements */}
                    <div className="space-y-1 mt-2">
                      <p className="text-xs font-medium text-foreground font-body mb-1">
                        Password must contain:
                      </p>
                      <ul className="space-y-1">
                        <li
                          className={`text-xs flex items-center font-body ${
                            passwordStrength.checks.length
                              ? "text-success-600 line-through"
                              : "text-muted-foreground"
                          }`}
                        >
                          <span className="mr-2">
                            {passwordStrength.checks.length ? "✓" : "○"}
                          </span>
                          Between 8 and 128 characters
                        </li>
                        <li
                          className={`text-xs flex items-center font-body ${
                            passwordStrength.checks.lowercase
                              ? "text-success-600 line-through"
                              : "text-muted-foreground"
                          }`}
                        >
                          <span className="mr-2">
                            {passwordStrength.checks.lowercase ? "✓" : "○"}
                          </span>
                          At least one lowercase letter (a-z)
                        </li>
                        <li
                          className={`text-xs flex items-center font-body ${
                            passwordStrength.checks.uppercase
                              ? "text-success-600 line-through"
                              : "text-muted-foreground"
                          }`}
                        >
                          <span className="mr-2">
                            {passwordStrength.checks.uppercase ? "✓" : "○"}
                          </span>
                          At least one uppercase letter (A-Z)
                        </li>
                        <li
                          className={`text-xs flex items-center font-body ${
                            passwordStrength.checks.numbers
                              ? "text-success-600 line-through"
                              : "text-muted-foreground"
                          }`}
                        >
                          <span className="mr-2">
                            {passwordStrength.checks.numbers ? "✓" : "○"}
                          </span>
                          At least one number (0-9)
                        </li>
                        <li
                          className={`text-xs flex items-center font-body ${
                            passwordStrength.checks.special
                              ? "text-success-600 line-through"
                              : "text-muted-foreground"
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

              <div>
                <Label
                  htmlFor="confirmPassword"
                  className="text-sm font-medium text-stone-900"
                >
                  Confirm New Password
                </Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={
                      passwordData.showConfirmPassword ? "text" : "password"
                    }
                    value={passwordData.confirmPassword}
                    onChange={(e) =>
                      handlePasswordChange("confirmPassword", e.target.value)
                    }
                    className={`pr-10 ${
                      passwordErrors.confirmPassword
                        ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                        : "border-border"
                    }`}
                    placeholder="Confirm your new password"
                    aria-invalid={
                      passwordErrors.confirmPassword ? "true" : "false"
                    }
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handlePasswordChange(
                        "showConfirmPassword",
                        !passwordData.showConfirmPassword,
                      )
                    }
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {passwordData.showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {passwordErrors.confirmPassword && (
                  <p className="text-sm text-red-500 mt-1">
                    {passwordErrors.confirmPassword}
                  </p>
                )}
              </div>
            </form>
          </div>

          {/* Fixed footer */}
          <DialogFooter className="px-6 py-4 border-t shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isResetting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="password-reset-form"
              onClick={handleSubmit}
              disabled={isResetting}
            >
              {isResetting ? (
                <>
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                  Resetting...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 mr-2" />
                  Reset Password
                </>
              )}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
