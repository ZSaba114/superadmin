"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import PhoneInputField from "@/components/ui/phone-input-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DatePickerField from "@/components/ui/date-picker-field";
import { User, MapPin, Calendar } from "lucide-react";

interface UserProfile {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  address?: string;
  dateOfBirth?: Date;
  profilePhotoUrl?: string;
  role: string;
  status: string;
  lastLogin?: Date;
  isVerified: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  social?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
  };
}

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile | null;
  onUpdate: (updatedProfile: {
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
    address?: string;
    dateOfBirth?: Date;
  }) => Promise<void>;
}

export default function EditProfileModal({
  isOpen,
  onClose,
  profile,
  onUpdate,
}: EditProfileModalProps) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
    address: "",
    dateOfBirth: "",
  });

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (profile) {
      const dob = profile.dateOfBirth ? new Date(profile.dateOfBirth) : null;
      setSelectedDate(dob);
      setFormData({
        firstName: profile.firstName || "",
        lastName: profile.lastName || "",
        phoneNumber: profile.phoneNumber || "",
        address: profile.address || "",
        dateOfBirth: dob ? dob.toISOString().split("T")[0] : "",
      });
    }
  }, [profile]);

  const fieldBorder = (field: string) =>
    errors[field]
      ? "border-red-500 focus:ring-red-500 focus:border-red-500"
      : "border-gray-300";

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required";
    } else if (formData.firstName.trim().length < 2) {
      newErrors.firstName = "First name must be at least 2 characters";
    } else if (!/^[a-zA-Z\s'-]+$/.test(formData.firstName.trim())) {
      newErrors.firstName =
        "First name can only contain letters, spaces, hyphens, and apostrophes";
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    } else if (formData.lastName.trim().length < 2) {
      newErrors.lastName = "Last name must be at least 2 characters";
    } else if (!/^[a-zA-Z\s'-]+$/.test(formData.lastName.trim())) {
      newErrors.lastName =
        "Last name can only contain letters, spaces, hyphens, and apostrophes";
    }

    if (formData.phoneNumber.trim()) {
      if (formData.phoneNumber.trim().length < 6) {
        newErrors.phoneNumber = "Please enter a valid phone number";
      }
    }

    if (formData.address.trim() && formData.address.trim().length < 5) {
      newErrors.address = "Address must be at least 5 characters if provided";
    }

    if (selectedDate) {
      const today = new Date();
      const age = today.getFullYear() - selectedDate.getFullYear();

      if (selectedDate > today) {
        newErrors.dateOfBirth = "Date of birth cannot be in future";
      } else if (age < 18) {
        newErrors.dateOfBirth = "You must be at least 18 years old";
      } else if (age > 120) {
        newErrors.dateOfBirth = "Please enter a valid date of birth";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await onUpdate({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phoneNumber: formData.phoneNumber.trim() || undefined,
        address: formData.address.trim() || undefined,
        dateOfBirth: selectedDate ?? undefined,
      });
      onClose();
    } catch (error) {
      console.error("Failed to update profile:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleDateChange = (date: Date | null) => {
    setSelectedDate(date);
    setFormData((prev) => ({
      ...prev,
      dateOfBirth: date ? date.toISOString().split("T")[0] : "",
    }));
    if (errors.dateOfBirth) {
      setErrors((prev) => ({ ...prev, dateOfBirth: "" }));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      {/*
       * KEY FIX: Remove overflow-y-auto from DialogContent.
       * overflow-y-auto creates a stacking context that clips the portal
       * calendar. We move overflow handling to an inner div instead.
       */}
      <DialogContent className="sm:max-w-[500px] p-0">
        <div className="flex flex-col max-h-[90vh]">
          {/* Fixed header */}
          <DialogHeader className="px-6 pt-6 pb-4 shrink-0">
            <DialogTitle className="flex items-center gap-2 text-xl">
              <User className="w-5 h-5" />
              Edit Profile
            </DialogTitle>
            <DialogDescription>
              Update your personal information and profile details
            </DialogDescription>
          </DialogHeader>

          {/* Scrollable body — overflow is here, NOT on DialogContent */}
          <div className="flex-1 overflow-y-auto px-6">
            <form
              id="edit-profile-form"
              onSubmit={handleSubmit}
              className="space-y-6 pb-6"
            >
              {/* First Name */}
              <div className="space-y-2">
                <Label
                  htmlFor="firstName"
                  className="text-sm font-medium text-foreground font-body flex items-center gap-2"
                >
                  <User className="w-4 h-4" />
                  First Name <span aria-hidden="true">*</span>
                </Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) =>
                    handleInputChange("firstName", e.target.value)
                  }
                  placeholder="Enter your first name"
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${fieldBorder("firstName")}`}
                  aria-required="true"
                  aria-invalid={errors.firstName ? "true" : "false"}
                />
                {errors.firstName && (
                  <p className="text-sm text-red-500">{errors.firstName}</p>
                )}
              </div>

              {/* Last Name */}
              <div className="space-y-2">
                <Label
                  htmlFor="lastName"
                  className="text-sm font-medium text-foreground font-body flex items-center gap-2"
                >
                  <User className="w-4 h-4" />
                  Last Name <span aria-hidden="true">*</span>
                </Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) =>
                    handleInputChange("lastName", e.target.value)
                  }
                  placeholder="Enter your last name"
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${fieldBorder("lastName")}`}
                  aria-required="true"
                  aria-invalid={errors.lastName ? "true" : "false"}
                />
                {errors.lastName && (
                  <p className="text-sm text-red-500">{errors.lastName}</p>
                )}
              </div>

              {/* Phone */}
              <PhoneInputField
                id="phoneNumber"
                value={formData.phoneNumber}
                onChange={(phone) => handleInputChange("phoneNumber", phone)}
                label="Phone Number"
                error={errors.phoneNumber}
                className="w-full"
              />

              {/* Address */}
              <div className="space-y-2">
                <Label
                  htmlFor="address"
                  className="text-sm font-medium text-foreground font-body flex items-center gap-2"
                >
                  <MapPin className="w-4 h-4" />
                  Address
                </Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                  placeholder="Enter your address"
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${fieldBorder("address")}`}
                />
                {errors.address && (
                  <p className="text-sm text-red-500">{errors.address}</p>
                )}
              </div>

              {/* Date of Birth — usePortal fixes all positioning/modal-close issues */}
              <div className="space-y-2">
                <Label
                  htmlFor="dateOfBirth"
                  className="text-sm font-medium text-foreground font-body flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  Date of Birth
                </Label>
                <DatePickerField
                  id="dateOfBirth"
                  name="dateOfBirth"
                  value={selectedDate}
                  onChange={handleDateChange}
                  placeholder="Select your date of birth"
                  error={errors.dateOfBirth}
                  maxDate={new Date()}
                  minDate={new Date("1900-01-01")}
                  showClearButton
                  usePortal // ← This is the key fix
                  theme={{
                    input:
                      "w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-700 dark:text-gray-200 placeholder-gray-400 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-150",
                    inputIcon: "text-gray-400",
                    inputError:
                      "border-red-500 focus:ring-red-500 focus:border-red-500",
                    background:
                      "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-lg rounded-lg",
                    daySelected:
                      "bg-primary-500 text-white hover:bg-primary-600 rounded-lg font-semibold",
                    dayHover:
                      "hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-700 rounded-lg transition-colors duration-150",
                    header:
                      "flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800",
                    clearBtn:
                      "text-sm text-gray-500 hover:text-red-500 transition-colors duration-150 font-medium",
                    todayBtn:
                      "bg-primary-500 text-white hover:bg-primary-600 px-3 py-1 text-sm font-medium rounded-md transition-colors duration-150",
                    text: "text-gray-700 dark:text-gray-200",
                    weekDays:
                      "text-center text-xs font-medium text-gray-500 dark:text-gray-400 py-2",
                  }}
                  icons={{
                    input: <Calendar className="w-4 h-4 text-gray-400" />,
                  }}
                />
              </div>
            </form>
          </div>

          {/* Fixed footer */}
          <DialogFooter className="px-6 py-4 border-t shrink-0">
            <Button
              type="button"
              className="btn-secondary font-body"
              variant="secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="edit-profile-form"
              disabled={isSubmitting}
              className="bg-primary-600 hover:bg-primary-700"
            >
              {isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
