import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Plus, CheckCircle, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { createUser } from "@/store/userRequests";
import DatePickerField from "@/components/ui/date-picker-field";
import PhoneInputField from "@/components/ui/phone-input-field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AddUserState {
  isLoading: boolean;
  error: string | null;
  formData: {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    address: string;
    dateOfBirth: string;
    role: string;
    password: string;
    confirmPassword: string;
  };
  errors: Record<string, string>;
}

export default function AddUser() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [state, setState] = useState<AddUserState>({
    isLoading: false,
    error: null,
    formData: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      address: "",
      dateOfBirth: "",
      role: "",
      password: "",
      confirmPassword: "",
    },
    errors: {},
  });

  const handleInputChange = (
    field: keyof AddUserState["formData"],
    value: any,
  ) => {
    setState((prev) => ({
      ...prev,
      formData: {
        ...prev.formData,
        [field]: value,
      },
      errors: {
        ...prev.errors,
        [field]: "",
      },
    }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!state.formData.firstName?.trim()) {
      newErrors.firstName = "First name is required";
    } else if (state.formData.firstName.trim().length < 2) {
      newErrors.firstName = "First name must be at least 2 characters";
    } else if (!/^[a-zA-Z\s'-]+$/.test(state.formData.firstName.trim())) {
      newErrors.firstName =
        "First name can only contain letters, spaces, hyphens, and apostrophes";
    }

    if (!state.formData.lastName?.trim()) {
      newErrors.lastName = "Last name is required";
    } else if (state.formData.lastName.trim().length < 2) {
      newErrors.lastName = "Last name must be at least 2 characters";
    } else if (!/^[a-zA-Z\s'-]+$/.test(state.formData.lastName.trim())) {
      newErrors.lastName =
        "Last name can only contain letters, spaces, hyphens, and apostrophes";
    }

    if (!state.formData.email?.trim()) {
      newErrors.email = "Email is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.formData.email.trim())
    ) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!state.formData.role?.trim()) {
      newErrors.role = "Role is required";
    }

    if (!state.formData.password?.trim()) {
      newErrors.password = "Password is required";
    } else if (state.formData.password.trim().length < 6) {
      newErrors.password = "Password must be at least 6 characters long";
    }

    if (!state.formData.confirmPassword?.trim()) {
      newErrors.confirmPassword = "Please confirm the password";
    } else if (state.formData.password !== state.formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (state.formData.phoneNumber?.trim()) {
      if (state.formData.phoneNumber.trim().length < 6) {
        newErrors.phoneNumber = "Please enter a valid phone number";
      }
    }

    if (
      state.formData.address?.trim() &&
      state.formData.address.trim().length < 5
    ) {
      newErrors.address = "Address must be at least 5 characters if provided";
    }

    if (state.formData.dateOfBirth) {
      const today = new Date();
      const dob = new Date(state.formData.dateOfBirth);
      const age = today.getFullYear() - dob.getFullYear();

      if (dob > today) {
        newErrors.dateOfBirth = "Date of birth cannot be in future";
      } else if (age < 18) {
        newErrors.dateOfBirth = "User must be at least 18 years old";
      } else if (age > 120) {
        newErrors.dateOfBirth = "Please enter a valid date of birth";
      }
    }

    setState((prev) => ({ ...prev, errors: newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      // Prepare data for API (exclude confirmPassword)
      const { confirmPassword, ...userData } = state.formData;

      // Call API to create user
      const response = await createUser(userData);

      if (response.success) {
        setState((prev) => ({
          ...prev,
          isLoading: false,
          formData: {
            firstName: "",
            lastName: "",
            email: "",
            phoneNumber: "",
            address: "",
            dateOfBirth: "",
            role: "",
            password: "",
            confirmPassword: "",
          },
          errors: {},
        }));

        toast({
          title: "User Created Successfully",
          description: `${userData.firstName} ${userData.lastName} has been created and is pending approval.`,
        });

        // Redirect to users list after a short delay
        setTimeout(() => {
          navigate("/users");
        }, 1500);
      } else {
        throw new Error(response.message || "Failed to create user");
      }
    } catch (err: any) {
      console.error("Error creating user:", err);
      setState((prev) => ({ ...prev, isLoading: false }));
      toast({
        title: "Creation Failed",
        description: err.message || "Failed to create user",
        variant: "destructive",
      });
    }
  };

  const fieldBorder = (field: string) =>
    state.errors[field]
      ? "border-red-500 focus:ring-red-500 focus:border-red-500"
      : "border-stone-300";

  return (
    <div className="h-full overflow-y-auto p-6 custom-scrollbar">
      <div className="max-w-7xl mx-auto">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => navigate("/users")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Users
            </Button>
          </div>

          {/* Profile Header */}
          <div className="bg-stone-900 rounded-xl p-4 sm:p-6 lg:p-8 mb-6 relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                {/* User Info Section */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="relative group">
                    <Avatar className="w-16 h-16 sm:w-20 sm:h-20 border-2 border-white/20">
                      <AvatarFallback className="bg-stone-700 text-white text-lg">
                        <Plus className="w-8 h-8" />
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-1">
                      <h2 className="text-xl sm:text-2xl font-bold text-white">
                        Create New User
                      </h2>
                    </div>
                    <p className="text-white/80 font-medium text-sm sm:text-base">
                      Add a new user to the system
                    </p>
                    <p className="text-white/60 text-sm mt-1">
                      Fill in the user details below
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
                    <Button
                      onClick={handleSubmit}
                      disabled={state.isLoading}
                      variant="success"
                      size="sm"
                      className="flex-1 sm:flex-none"
                    >
                      {state.isLoading ? (
                        <>
                          <span className="ml-2">Creating...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="mr-2 w-4 h-4" />
                          <span className="hidden sm:inline">Create User</span>
                          <span className="sm:hidden">Create</span>
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={() => navigate("/users")}
                      variant="outline"
                      size="sm"
                      disabled={state.isLoading}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* User Information Form */}
          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-stone-900">
                User Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-stone-900 mb-2">
                    First Name *
                  </label>
                  <input
                    type="text"
                    value={state.formData.firstName}
                    onChange={(e) =>
                      handleInputChange("firstName", e.target.value)
                    }
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary ${fieldBorder(
                      "firstName",
                    )}`}
                    aria-invalid={state.errors.firstName ? "true" : "false"}
                    placeholder="Enter first name"
                  />
                  {state.errors.firstName && (
                    <p className="text-sm text-red-500 mt-1">
                      {state.errors.firstName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-900 mb-2">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    value={state.formData.lastName}
                    onChange={(e) =>
                      handleInputChange("lastName", e.target.value)
                    }
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary ${fieldBorder(
                      "lastName",
                    )}`}
                    aria-invalid={state.errors.lastName ? "true" : "false"}
                    placeholder="Enter last name"
                  />
                  {state.errors.lastName && (
                    <p className="text-sm text-red-500 mt-1">
                      {state.errors.lastName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-900 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={state.formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary ${fieldBorder(
                      "email",
                    )}`}
                    aria-invalid={state.errors.email ? "true" : "false"}
                    placeholder="Enter email address"
                  />
                  {state.errors.email && (
                    <p className="text-sm text-red-500 mt-1">
                      {state.errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-900 mb-2">
                    Role *
                  </label>
                  <Select
                    value={state.formData.role}
                    onValueChange={(value) => handleInputChange("role", value)}
                  >
                    <SelectTrigger
                      className={`w-full ${fieldBorder("role")}`}
                      aria-invalid={state.errors.role ? "true" : "false"}
                    >
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="super_admin">Super Admin</SelectItem>
                      <SelectItem value="hosting_admin">
                        Hosting Admin
                      </SelectItem>
                      <SelectItem value="service_provider">
                        Service Provider
                      </SelectItem>
                      <SelectItem value="hostel_staff">Hostel Staff</SelectItem>
                      <SelectItem value="guest">Guest</SelectItem>
                    </SelectContent>
                  </Select>
                  {state.errors.role && (
                    <p className="text-sm text-red-500 mt-1">
                      {state.errors.role}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-900 mb-2">
                    Password *
                  </label>
                  <input
                    type="password"
                    value={state.formData.password}
                    onChange={(e) =>
                      handleInputChange("password", e.target.value)
                    }
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary ${fieldBorder(
                      "password",
                    )}`}
                    aria-invalid={state.errors.password ? "true" : "false"}
                    placeholder="Enter password"
                  />
                  {state.errors.password && (
                    <p className="text-sm text-red-500 mt-1">
                      {state.errors.password}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-900 mb-2">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    value={state.formData.confirmPassword}
                    onChange={(e) =>
                      handleInputChange("confirmPassword", e.target.value)
                    }
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary ${fieldBorder(
                      "confirmPassword",
                    )}`}
                    aria-invalid={
                      state.errors.confirmPassword ? "true" : "false"
                    }
                    placeholder="Confirm password"
                  />
                  {state.errors.confirmPassword && (
                    <p className="text-sm text-red-500 mt-1">
                      {state.errors.confirmPassword}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-900 mb-2">
                    Phone Number
                  </label>
                  <PhoneInputField
                    value={state.formData.phoneNumber}
                    onChange={(phone) =>
                      handleInputChange("phoneNumber", phone)
                    }
                    placeholder="Phone number"
                    country="tn"
                    preferredCountries={["tn", "us", "fr", "de", "es", "it"]}
                    enableSearch={true}
                    containerClassName="w-full"
                    error={state.errors.phoneNumber}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-900 mb-2">
                    Date of Birth
                  </label>
                  <DatePickerField
                    value={
                      state.formData.dateOfBirth
                        ? new Date(state.formData.dateOfBirth)
                        : null
                    }
                    onChange={(date) =>
                      handleInputChange(
                        "dateOfBirth",
                        date ? date.toISOString().split("T")[0] : "",
                      )
                    }
                    placeholder="Select date of birth"
                    maxDate={new Date()}
                    showTodayButton={false}
                    containerClassName="w-full"
                    usePortal={true}
                    error={state.errors.dateOfBirth}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-stone-900 mb-2">
                    Address
                  </label>
                  <textarea
                    value={state.formData.address}
                    onChange={(e) =>
                      handleInputChange("address", e.target.value)
                    }
                    rows={3}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary ${fieldBorder(
                      "address",
                    )}`}
                    aria-invalid={state.errors.address ? "true" : "false"}
                    placeholder="Enter address"
                  />
                  {state.errors.address && (
                    <p className="text-sm text-red-500 mt-1">
                      {state.errors.address}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      <Toaster />
    </div>
  );
}
