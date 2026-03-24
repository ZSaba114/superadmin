"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { User, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ProfileCompletionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ProfileCompletionModal({
  isOpen,
  onClose,
}: ProfileCompletionModalProps) {
  const navigate = useNavigate();

  const handleCompleteProfile = () => {
    // Navigate to profile page with edit modal open
    navigate("/profile", { state: { openEditModal: true } });
    onClose();
  };

  const handleSkip = () => {
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] p-0">
        <div className="flex flex-col">
          {/* Header */}
          <DialogHeader className="px-6 pt-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-xl">
              <User className="w-5 h-5" />
              Complete Your Profile
            </DialogTitle>
          </DialogHeader>

          {/* Body */}
          <div className="px-6 pb-6">
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                It would be best to complete your profile before proceeding.
                This helps us personalize your experience and provide you with
                relevant features.
              </p>
            </div>
          </div>

          {/* Footer */}
          <DialogFooter className="px-6 py-4 border-t flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={handleSkip}
              className="w-full sm:w-auto"
            >
              Skip for now
            </Button>
            <Button
              onClick={handleCompleteProfile}
              className="w-full sm:w-auto bg-primary-600 hover:bg-primary-700"
            >
              Complete Profile
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
