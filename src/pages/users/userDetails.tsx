import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  User,
  Edit,
  Settings,
  AlertCircle,
  RefreshCw,
  Archive,
  UserX,
  CheckCircle,
  Ban,
  Calendar,
  ArrowLeft,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { useAuth } from "@/auth/AuthContext";
import {
  getAllUsers,
  updateUserById,
  updateUserStatus,
  type User as BackendUser,
} from "@/store/userRequests";
import { format } from "date-fns";
import { formatPhoneNumberForDisplay } from "@/utils/phoneUtils";
import ProfilePictureUpload from "@/components/profile/ProfilePictureUpload";
import DatePickerField from "@/components/ui/date-picker-field";
import PhoneInputField from "@/components/ui/phone-input-field";
import { ExportButton } from "@/components/ui/export-button";

interface UserDetailsState {
  user: BackendUser | null;
  isLoading: boolean;
  error: string | null;
  isEditing: boolean;
  editedUser: Partial<BackendUser>;
  errors: Record<string, string>;
}

const getStatusBadge = (status: BackendUser["status"]) => {
  const variants = {
    pending_verification: "bg-yellow-100 text-yellow-800",
    pending_invitation: "bg-blue-100 text-blue-800",
    pending_approval: "bg-orange-100 text-orange-800",
    email_verified: "bg-cyan-100 text-cyan-800",
    active: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
    suspended: "bg-red-100 text-red-800",
    archived: "bg-gray-100 text-gray-800",
  };

  const labels = {
    pending_verification: "Pending Verification",
    pending_invitation: "Pending Invitation",
    pending_approval: "Pending Approval",
    email_verified: "Email Verified",
    active: "Active",
    rejected: "Rejected",
    suspended: "Suspended",
    archived: "Archived",
  };

  return <Badge className={variants[status]}>{labels[status]}</Badge>;
};

const getRoleDisplay = (role: string) => {
  const roleMap = {
    super_admin: "Super Admin",
    hosting_admin: "Hosting Admin",
    service_provider: "Service Provider",
    hostel_staff: "Hostel Staff",
    guest: "Guest",
  };
  return roleMap[role as keyof typeof roleMap] || role;
};

export default function UserDetails() {
  const { userId: currentUserId } = useParams<{ userId: string }>();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [state, setState] = useState<UserDetailsState>({
    user: null,
    isLoading: true,
    error: null,
    isEditing: false,
    editedUser: {},
    errors: {},
  });

  // Check if viewing own profile
  const isOwnProfile = currentUser?.id === currentUserId;

  // Fetch user data
  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));

        // For now, we'll get all users and find the one we need
        // In a real implementation, you'd have a specific endpoint like getUserById
        const response = await getAllUsers({ limit: 100 }); // Get more users to find our target

        if (response.success) {
          const targetUser = response.data.users.find(
            (u) => u._id === currentUserId,
          );
          if (targetUser) {
            setState((prev) => ({
              ...prev,
              user: targetUser,
              isLoading: false,
            }));
          } else {
            setState((prev) => ({
              ...prev,
              isLoading: false,
              error: "User not found",
            }));
          }
        } else {
          throw new Error(response.message || "Failed to fetch user details");
        }
      } catch (err: any) {
        console.error("Error fetching user details:", err);
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error:
            err.response?.data?.message ||
            err.message ||
            "Failed to fetch user details",
        }));
      }
    };

    if (currentUserId) {
      fetchUserDetails();
    } else {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: "No user ID provided",
      }));
    }
  }, [currentUserId]);

  const handleInputChange = (field: keyof BackendUser, value: any) => {
    setState((prev) => ({
      ...prev,
      editedUser: {
        ...prev.editedUser,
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

    if (!state.editedUser.firstName?.trim()) {
      newErrors.firstName = "First name is required";
    } else if (state.editedUser.firstName.trim().length < 2) {
      newErrors.firstName = "First name must be at least 2 characters";
    } else if (!/^[a-zA-Z\s'-]+$/.test(state.editedUser.firstName.trim())) {
      newErrors.firstName =
        "First name can only contain letters, spaces, hyphens, and apostrophes";
    }

    if (!state.editedUser.lastName?.trim()) {
      newErrors.lastName = "Last name is required";
    } else if (state.editedUser.lastName.trim().length < 2) {
      newErrors.lastName = "Last name must be at least 2 characters";
    } else if (!/^[a-zA-Z\s'-]+$/.test(state.editedUser.lastName.trim())) {
      newErrors.lastName =
        "Last name can only contain letters, spaces, hyphens, and apostrophes";
    }

    if (!state.editedUser.email?.trim()) {
      newErrors.email = "Email is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.editedUser.email.trim())
    ) {
      newErrors.email = "Please enter a valid email address";
    }

    if (state.editedUser.phoneNumber?.trim()) {
      if (state.editedUser.phoneNumber.trim().length < 6) {
        newErrors.phoneNumber = "Please enter a valid phone number";
      }
    }

    if (
      state.editedUser.address?.trim() &&
      state.editedUser.address.trim().length < 5
    ) {
      newErrors.address = "Address must be at least 5 characters if provided";
    }

    if (state.editedUser.dateOfBirth) {
      const today = new Date();
      const dob = new Date(state.editedUser.dateOfBirth);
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

  const handleSave = async () => {
    if (!state.user) return;

    if (!validateForm()) {
      return;
    }

    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      // Call real API to update user
      const response = await updateUserById(state.user._id, state.editedUser);

      if (response.success) {
        setState((prev) => ({
          ...prev,
          user: response.user as BackendUser,
          isLoading: false,
          isEditing: false,
          editedUser: {},
        }));

        toast({
          title: "User Updated",
          description: "User information has been successfully updated.",
        });
      } else {
        throw new Error(response.message || "Failed to update user");
      }
    } catch (err: any) {
      console.error("Error updating user:", err);
      setState((prev) => ({ ...prev, isLoading: false }));
      toast({
        title: "Update Failed",
        description: err.message || "Failed to update user information",
        variant: "destructive",
      });
    }
  };

  const handleArchive = async () => {
    if (!state.user) return;

    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      // Call real API to archive user
      const response = await updateUserStatus(state.user._id, "archived");

      if (response.success) {
        setState((prev) => ({
          ...prev,
          user: response.user as BackendUser,
          isLoading: false,
        }));

        toast({
          title: "User Archived",
          description:
            "User has been archived and will no longer appear in user listings.",
        });
      } else {
        throw new Error(response.message || "Failed to archive user");
      }
    } catch (err: any) {
      console.error("Error archiving user:", err);
      setState((prev) => ({ ...prev, isLoading: false }));
      toast({
        title: "Archive Failed",
        description: err.message || "Failed to archive user",
        variant: "destructive",
      });
    }
  };

  const handleSuspend = async () => {
    if (!state.user || !currentUserId) return;

    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      // Call real API to suspend user
      const response = await updateUserStatus(currentUserId, "suspended");

      if (response.success) {
        setState((prev) => ({
          ...prev,
          user: prev.user ? { ...prev.user, status: "suspended" } : null,
          editedUser: prev.editedUser
            ? { ...prev.editedUser, status: "suspended" }
            : {},
          isLoading: false,
        }));

        toast({
          title: "User Suspended",
          description: "User has been suspended and cannot access the system.",
        });
      } else {
        throw new Error(response.message || "Failed to suspend user");
      }
    } catch (err: any) {
      console.error("Error suspending user:", err);
      setState((prev) => ({ ...prev, isLoading: false }));
      toast({
        title: "Suspend Failed",
        description: err.message || "Failed to suspend user",
        variant: "destructive",
      });
    }
  };

  const handleActivate = async () => {
    if (!state.user || !currentUserId) return;

    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      // Call the real API to update user status
      const response = await updateUserStatus(currentUserId, "active");

      if (response.success) {
        // Update local state with the new status
        setState((prev) => ({
          ...prev,
          user: prev.user ? { ...prev.user, status: "active" } : null,
          editedUser: prev.editedUser
            ? { ...prev.editedUser, status: "active" }
            : {},
          isLoading: false,
        }));

        toast({
          title: "User Activated",
          description: "User has been activated and can now access the system.",
        });
      } else {
        throw new Error(response.message || "Failed to activate user");
      }
    } catch (err: any) {
      console.error("Error activating user:", err);
      setState((prev) => ({ ...prev, isLoading: false }));
      toast({
        title: "Activation Failed",
        description: err.message || "Failed to activate user",
        variant: "destructive",
      });
    }
  };

  const startEditing = () => {
    if (!state.user) return;

    setState((prev) => ({
      ...prev,
      isEditing: true,
      editedUser: {
        firstName: state.user?.firstName,
        lastName: state.user?.lastName,
        email: state.user?.email,
        phoneNumber: state.user?.phoneNumber,
        address: state.user?.address,
        dateOfBirth: state.user?.dateOfBirth,
        role: state.user?.role,
        status: state.user?.status,
      },
      errors: {},
    }));
  };

  const cancelEditing = () => {
    setState((prev) => ({
      ...prev,
      isEditing: false,
      editedUser: {},
      errors: {},
    }));
  };

  const handleProfilePhotoUpdate = async (newPhotoUrl?: string) => {
    // Update local state immediately for better UX
    if (state.user) {
      setState((prev) => ({
        ...prev,
        user: { ...prev.user!, profilePhotoUrl: newPhotoUrl },
      }));
    }

    // Refresh user data to ensure consistency with server
    if (currentUserId) {
      try {
        const response = await getAllUsers({ limit: 100 });
        if (response.success) {
          const targetUser = response.data.users.find(
            (u) => u._id === currentUserId,
          );
          if (targetUser) {
            setState((prev) => ({
              ...prev,
              user: targetUser,
            }));
          }
        }
      } catch (err) {
        console.error("Error refreshing user data:", err);
      }
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not specified";
    return format(new Date(dateString), "PPP");
  };

  if (state.isLoading) {
    return (
      <div className="h-full overflow-y-auto p-6 custom-scrollbar">
        <div className="max-w-7xl mx-auto">
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="border-stone-200">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {[1, 2, 3, 4].map((j) => (
                      <Skeleton key={j} className="h-4 w-full" />
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (state.error) {
    return (
      <div className="h-full overflow-y-auto p-6 custom-scrollbar">
        <div className="max-w-7xl mx-auto">
          <Card className="border-red-200 bg-red-50">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
              <h3 className="text-lg font-semibold text-red-900 mb-2">
                Error Loading User Details
              </h3>
              <p className="text-red-600 text-center mb-6">{state.error}</p>
              <Button
                onClick={() => window.location.reload()}
                className="flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Try Again
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!state.user) {
    return (
      <div className="h-full overflow-y-auto p-6 custom-scrollbar">
        <div className="max-w-7xl mx-auto">
          <Card className="border-stone-200">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <UserX className="w-12 h-12 text-stone-400 mb-4" />
              <h3 className="text-lg font-semibold text-stone-900 mb-2">
                User Not Found
              </h3>
              <p className="text-stone-600 text-center mb-6">
                The user you're looking for doesn't exist or has been removed.
              </p>
              <Button
                onClick={() => navigate("/users")}
                className="flex items-center gap-2"
              >
                <User className="w-4 h-4" />
                Back to Users
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const currentUserData = state.isEditing ? state.editedUser : state.user;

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
              {/* Mobile: Stack vertically, Tablet/Desktop: Horizontal layout */}
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                {/* User Info Section */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="relative group">
                    <Avatar className="w-16 h-16 sm:w-20 sm:h-20 border-2 border-white/20">
                      <AvatarImage
                        src={currentUserData?.profilePhotoUrl}
                        alt={`${currentUserData?.firstName} ${currentUserData?.lastName}`}
                        onError={(e) => {
                          e.currentTarget.src = "";
                          e.currentTarget.style.display = "none";
                        }}
                      />
                      <AvatarFallback className="bg-stone-700 text-white text-lg">
                        {currentUserData?.firstName?.charAt(0)}
                        {currentUserData?.lastName?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    {!isOwnProfile && (
                      <ProfilePictureUpload
                        currentPhotoUrl={currentUserData?.profilePhotoUrl}
                        onPhotoUpdate={handleProfilePhotoUpdate}
                        targetUserId={currentUserId}
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-1">
                      <h2 className="text-xl sm:text-2xl font-bold text-white truncate">
                        {currentUserData?.firstName} {currentUserData?.lastName}
                      </h2>
                      {getStatusBadge(
                        currentUserData?.status || "pending_verification",
                      )}
                    </div>
                    <p className="text-white/80 font-medium text-sm sm:text-base">
                      {currentUserData?.role
                        ?.replace("_", " ")
                        .replace(/\b\w/g, (l) => l.toUpperCase()) ||
                        "No role specified"}
                    </p>
                    <p className="text-white/60 text-sm mt-1 truncate">
                      {currentUserData?.email}
                    </p>
                    {currentUserData?.phoneNumber && (
                      <p className="text-white/60 text-sm mt-1 flex items-center">
                        {formatPhoneNumberForDisplay(
                          currentUserData.phoneNumber,
                        )}
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                  {isOwnProfile ? (
                    <Button
                      onClick={() => navigate("/profile")}
                      variant="secondary"
                      className="bg-white/10 text-white hover:bg-white/20 hover:text-white border-0 w-full sm:w-auto"
                    >
                      <Settings className="mr-2 w-4 h-4" />
                      <span className="hidden sm:inline">Edit My Profile</span>
                      <span className="sm:hidden">Edit Profile</span>
                    </Button>
                  ) : (
                    <>
                      {state.isEditing ? (
                        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
                          <Button
                            onClick={handleSave}
                            disabled={state.isLoading}
                            variant="secondary_info"
                            size="sm"
                          >
                            {state.isLoading ? (
                              <>
                                <span className="ml-2">Saving...</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle className="mr-2 w-4 h-4" />
                                <span>Save Changes</span>
                              </>
                            )}
                          </Button>
                          <Button
                            onClick={cancelEditing}
                            variant="outline"
                            size="sm"
                            disabled={state.isLoading}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
                          <Button
                            onClick={startEditing}
                            variant="info"
                            size="sm"
                            disabled={state.isLoading}
                            className="flex-1 sm:flex-none"
                          >
                            <Edit className="mr-2 w-4 h-4" />
                            <span className="hidden sm:inline">Edit User</span>
                            <span className="sm:hidden">Edit</span>
                          </Button>

                          {/* Status Management - Always use original user status */}
                          {/* Show Suspend button for active users (including email_verified) */}
                          {(state.user?.status === "active" ||
                            state.user?.status === "email_verified") && (
                            <Button
                              onClick={handleSuspend}
                              variant="warning"
                              size="sm"
                              disabled={state.isLoading}
                              className="flex-1 sm:flex-none"
                            >
                              <Ban className="mr-2 w-4 h-4" />
                              <span className="hidden sm:inline">Suspend</span>
                              <span className="sm:hidden">Suspend</span>
                            </Button>
                          )}

                          {/* Show Activate button for suspended and pending_approval users */}
                          {(state.user?.status === "suspended" ||
                            state.user?.status === "pending_approval") && (
                            <Button
                              onClick={handleActivate}
                              variant="success"
                              size="sm"
                              disabled={state.isLoading}
                              className="flex-1 sm:flex-none"
                            >
                              <CheckCircle className="mr-2 w-4 h-4" />
                              <span className="hidden sm:inline">Activate</span>
                              <span className="sm:hidden">Activate</span>
                            </Button>
                          )}

                          <ExportButton
                            exportDataConfig={{
                              title: `User Details - ${currentUserData?.firstName} ${currentUserData?.lastName}`,
                              columns: [
                                { key: "firstName", label: "First Name" },
                                { key: "lastName", label: "Last Name" },
                                { key: "email", label: "Email" },
                                { key: "phoneNumber", label: "Phone Number" },
                                { key: "address", label: "Address" },
                                { key: "role", label: "Role" },
                                { key: "status", label: "Status" },
                                { key: "dateOfBirth", label: "Date of Birth" },
                                { key: "createdAt", label: "Created At" },
                                { key: "lastLogin", label: "Last Login" },
                              ],
                              data: [currentUserData],
                              metadata: {
                                exportedBy: currentUser?.email,
                              },
                            }}
                            disabled={state.isLoading}
                            showPdfOnly={true}
                            variant="secondary"
                            className="bg-white/10 text-white hover:bg-white/20 hover:text-white border-0 flex-1 sm:flex-none"
                          />
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* User Information */}
          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-stone-900">
                User Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {state.isEditing ? (
                <>
                  {/* Edit Mode */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-stone-900 mb-2">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={state.editedUser.firstName || ""}
                        onChange={(e) =>
                          handleInputChange("firstName", e.target.value)
                        }
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary ${fieldBorder("firstName")}`}
                        aria-invalid={state.errors.firstName ? "true" : "false"}
                      />
                      {state.errors.firstName && (
                        <p className="text-sm text-red-500 mt-1">
                          {state.errors.firstName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-stone-900 mb-2">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={state.editedUser.lastName || ""}
                        onChange={(e) =>
                          handleInputChange("lastName", e.target.value)
                        }
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary ${fieldBorder("lastName")}`}
                        aria-invalid={state.errors.lastName ? "true" : "false"}
                      />
                      {state.errors.lastName && (
                        <p className="text-sm text-red-500 mt-1">
                          {state.errors.lastName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-stone-900 mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        value={state.editedUser.email || ""}
                        onChange={(e) =>
                          handleInputChange("email", e.target.value)
                        }
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary ${fieldBorder("email")}`}
                        aria-invalid={state.errors.email ? "true" : "false"}
                      />
                      {state.errors.email && (
                        <p className="text-sm text-red-500 mt-1">
                          {state.errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-stone-900 mb-2">
                        Phone Number
                      </label>
                      <PhoneInputField
                        value={state.editedUser.phoneNumber || ""}
                        onChange={(phone) =>
                          handleInputChange("phoneNumber", phone)
                        }
                        placeholder="Phone number"
                        country="tn"
                        preferredCountries={[
                          "tn",
                          "us",
                          "fr",
                          "de",
                          "es",
                          "it",
                        ]}
                        enableSearch={true}
                        containerClassName="w-full"
                        error={state.errors.phoneNumber}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-stone-900 mb-2">
                        Address
                      </label>
                      <textarea
                        value={state.editedUser.address || ""}
                        onChange={(e) =>
                          handleInputChange("address", e.target.value)
                        }
                        rows={3}
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary ${fieldBorder("address")}`}
                        aria-invalid={state.errors.address ? "true" : "false"}
                      />
                      {state.errors.address && (
                        <p className="text-sm text-red-500 mt-1">
                          {state.errors.address}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-stone-900 mb-2">
                        Date of Birth
                      </label>
                      <DatePickerField
                        value={
                          state.editedUser.dateOfBirth
                            ? new Date(state.editedUser.dateOfBirth)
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
                        usePortal={true} // Use portal for better positioning
                        error={state.errors.dateOfBirth}
                        theme={{
                          input:
                            "w-full pl-10 pr-4 py-2 border border-stone-300 rounded-md text-sm text-gray-700 placeholder-gray-400 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-150",
                          inputIcon: "text-gray-400",
                          inputError:
                            "border-red-500 focus:ring-red-500 focus:border-red-500",
                          background:
                            "bg-white border border-stone-200 shadow-lg rounded-lg",
                          daySelected:
                            "bg-primary-500 text-white hover:bg-primary-600 rounded-lg font-semibold",
                          dayHover:
                            "hover:bg-primary-50 hover:text-primary-700 rounded-lg transition-colors duration-150",
                          header:
                            "flex items-center justify-between px-4 py-3 border-b border-stone-100",
                          clearBtn:
                            "text-sm text-gray-500 hover:text-red-500 transition-colors duration-150 font-medium",
                          todayBtn:
                            "bg-primary-500 text-white hover:bg-primary-600 px-3 py-1 text-sm font-medium rounded-md transition-colors duration-150",
                          text: "text-gray-700",
                          weekDays:
                            "text-center text-xs font-medium text-gray-500 py-2",
                        }}
                        icons={{
                          input: <Calendar className="w-4 h-4 text-gray-400" />,
                        }}
                      />
                      {state.errors.dateOfBirth && (
                        <p className="text-sm text-red-500 mt-1">
                          {state.errors.dateOfBirth}
                        </p>
                      )}
                    </div>

                    {/* Role field removed - users cannot change roles */}

                    {/* Status field removed - status changes are handled by external buttons */}
                  </div>
                </>
              ) : (
                <>
                  {/* View Mode */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-stone-900 mb-2">
                        First Name
                      </label>
                      <p className="text-stone-600">
                        {currentUserData?.firstName || "Not specified"}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-stone-900 mb-2">
                        Last Name
                      </label>
                      <p className="text-stone-600">
                        {currentUserData?.lastName || "Not specified"}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-stone-900 mb-2">
                        Email
                      </label>
                      <p className="text-stone-600">{currentUserData?.email}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-stone-900 mb-2">
                        Phone Number
                      </label>
                      <p className="text-stone-600">
                        {currentUserData?.phoneNumber
                          ? formatPhoneNumberForDisplay(
                              currentUserData.phoneNumber,
                            )
                          : "Not specified"}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-stone-900 mb-2">
                        Address
                      </label>
                      <p className="text-stone-600">
                        {currentUserData?.address || "Not specified"}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-stone-900 mb-2">
                        Date of Birth
                      </label>
                      <p className="text-stone-600">
                        {formatDate(currentUserData?.dateOfBirth)}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-stone-900 mb-2">
                        Role
                      </label>
                      <div className="flex items-center space-x-2">
                        <p className="text-stone-600">
                          {getRoleDisplay(currentUserData?.role || "")}
                        </p>
                        {getStatusBadge(
                          currentUserData?.status || "pending_verification",
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Account Status */}
          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-stone-900">
                Account Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-sm font-medium text-stone-900 mb-2">
                    Current Status
                  </label>
                  <div className="flex items-center space-x-2">
                    {getStatusBadge(
                      state.user?.status || "pending_verification",
                    )}
                  </div>
                </div>
              </div>

              <div className="text-sm text-stone-600">
                <p className="mb-2">
                  <strong>Verification Status:</strong>{" "}
                  {currentUserData?.isVerified
                    ? "Email Verified"
                    : "Email Not Verified"}
                </p>
                <p className="mb-2">
                  <strong>Phone Verification:</strong>{" "}
                  {currentUserData?.isPhoneVerified
                    ? "Phone Verified"
                    : "Phone Not Verified"}
                </p>
                <p>
                  <strong>Member Since:</strong>{" "}
                  {formatDate(currentUserData?.createdAt)}
                </p>
                <p>
                  <strong>Last Login:</strong>{" "}
                  {formatDate(currentUserData?.lastLogin)}
                </p>
              </div>
              {!isOwnProfile && state.user?.status !== "archived" && (
                <div className="flex space-x-2">
                  {/* Show Suspend button for active users (including email_verified) */}
                  {(state.user?.status === "active" ||
                    state.user?.status === "email_verified") && (
                    <Button
                      onClick={handleSuspend}
                      variant="secondary_warning"
                      size="sm"
                      disabled={state.isLoading}
                    >
                      <Ban className="w-4 h-4 mr-1" />
                      Suspend User
                    </Button>
                  )}

                  {/* Show Activate button for suspended and pending_approval users */}
                  {(state.user?.status === "suspended" ||
                    state.user?.status === "pending_approval") && (
                    <Button
                      onClick={handleActivate}
                      variant="secondary_success"
                      size="sm"
                      disabled={state.isLoading}
                    >
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Activate User
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* System Actions - Only for non-own profiles */}
          {!isOwnProfile && currentUserData?.status !== "archived" && (
            <Card className="border-red-200">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-red-900">
                  System Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-stone-600 mb-4">
                  <p>Please be careful before proceeding.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button
                    onClick={handleArchive}
                    variant="danger"
                    className="w-full justify-start"
                    disabled={state.isLoading}
                  >
                    <Archive className="w-4 h-4 mr-2" />
                    Archive User
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
      <Toaster />
    </div>
  );
}
