"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useRef, useEffect } from "react";
import {
  sendPhoneVerificationCode,
  verifyPhoneNumber,
} from "@/store/userRequests";
import { useToast } from "@/hooks/use-toast";

interface PhoneVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  phoneNumber: string;
  onVerificationSuccess: () => void;
}

export default function PhoneVerificationModal({
  isOpen,
  onClose,
  phoneNumber,
  onVerificationSuccess,
}: PhoneVerificationModalProps) {
  const [verificationCode, setVerificationCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const { toast } = useToast();

  const inputRef = useRef<HTMLInputElement>(null);
  const submitButtonRef = useRef<HTMLButtonElement>(null);

  // Countdown timer for resend
  const startCountdown = () => {
    setTimeLeft(60); // 60 seconds
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendCode = async () => {
    setIsSendingCode(true);
    setError("");
    setSuccess("");

    try {
      await sendPhoneVerificationCode();
      setSuccess("Verification code sent successfully!");
      startCountdown();
      toast({
        title: "Code Sent",
        description: "A verification code has been sent to your phone.",
      });
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to send verification code. Please try again.",
      );
      toast({
        title: "Error",
        description: "Failed to send verification code. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSendingCode(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess("");

    if (!verificationCode) {
      setError("Please enter the verification code");
      setIsLoading(false);
      return;
    }

    if (verificationCode.length !== 6) {
      setError("Verification code must be 6 digits");
      setIsLoading(false);
      return;
    }

    try {
      await verifyPhoneNumber(verificationCode);
      setSuccess("Phone number verified successfully!");
      toast({
        title: "Success",
        description: "Your phone number has been verified successfully.",
      });

      // Close modal after a short delay
      setTimeout(() => {
        onVerificationSuccess();
        onClose();
        setVerificationCode("");
      }, 1500);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Invalid verification code. Please try again.",
      );
      toast({
        title: "Error",
        description: "Invalid verification code. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = () => {
    return verificationCode.length === 6 && /^\d{6}$/.test(verificationCode);
  };

  // Auto-focus input when modal opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Auto-send code when modal opens (if phone number exists and code hasn't been sent)
  useEffect(() => {
    if (isOpen && phoneNumber && !isSendingCode && !success && timeLeft === 0) {
      // Small delay to ensure modal is fully open
      const timer = setTimeout(() => {
        handleSendCode();
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [isOpen, phoneNumber]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-gray-900">
            Verify Phone Number
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-2">
              Enter the 6-digit code sent to:
            </p>
            <p className="font-medium text-gray-900">{phoneNumber}</p>
          </div>

          {/* Error Display */}
          {error && (
            <div
              className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm"
              role="alert"
              aria-live="polite"
            >
              {error}
            </div>
          )}

          {/* Success Display */}
          {success && (
            <div
              className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm"
              role="status"
              aria-live="polite"
            >
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label
                htmlFor="verification-code"
                className="text-sm font-medium text-gray-700"
              >
                Verification Code
              </Label>
              <Input
                id="verification-code"
                ref={inputRef}
                type="text"
                value={verificationCode}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, ""); // Only allow digits
                  if (value.length <= 6) {
                    setVerificationCode(value);
                    if (error) setError("");
                  }
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-center text-lg font-mono"
                placeholder="000000"
                maxLength={6}
                pattern="\d{6}"
                disabled={isLoading}
              />
              <p className="text-xs text-gray-500 text-center">
                Enter the 6-digit code from your SMS
              </p>
            </div>

            <div className="flex flex-col space-y-3">
              <Button
                type="submit"
                className="w-full"
                disabled={isLoading || !validateForm()}
                ref={submitButtonRef}
              >
                {isLoading ? "Verifying..." : "Verify Phone Number"}
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleSendCode}
                disabled={isSendingCode || timeLeft > 0}
              >
                {isSendingCode
                  ? "Sending..."
                  : timeLeft > 0
                    ? `Resend Code (${timeLeft}s)`
                    : "Resend Code"}
              </Button>
            </div>
          </form>

          <div className="text-center">
            <button
              type="button"
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
