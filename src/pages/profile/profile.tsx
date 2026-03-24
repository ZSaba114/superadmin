import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Edit,
  Settings,
  MessageCircle,
  Smartphone,
  CheckCircle,
  Shield,
  AlertCircle,
  RefreshCw,
  Facebook,
  Twitter,
  Instagram,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";
import { getUserAccount, updateUserAccount } from "@/store/userRequests";
import EditProfileModal from "@/components/profile/EditProfileModal";
import ProfilePictureUpload from "@/components/profile/ProfilePictureUpload";
import PhoneVerificationModal from "@/components/profile/PhoneVerificationModal";
import { formatPhoneNumberForDisplay } from "@/utils/phoneUtils";

interface SettingsState {
  emailOnFollow: boolean;
  emailOnReply: boolean;
  emailOnMention: boolean;
  newLaunches: boolean;
  monthlyUpdates: boolean;
  newsletter: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
}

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
  status:
    | "pending_verification"
    | "pending_invitation"
    | "pending_approval"
    | "email_verified"
    | "active"
    | "rejected"
    | "suspended";
  lastLogin?: Date;
  isVerified: boolean;
  isPhoneVerified?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  social?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
  };
}

interface ProfileStats {
  totalLogins: number;
  documentsCreated: number;
  lastActivity: string;
  storageUsed: string;
}

const EmptyState = ({ message }: { message: string }) => (
  <div className="flex items-center justify-center py-8 text-stone-500">
    <div className="text-center">
      <AlertCircle className="w-8 h-8 mx-auto mb-2 text-stone-400" />
      <p className="text-sm">{message}</p>
    </div>
  </div>
);

export default function Profile() {
  const { user, isLoading: authLoading } = useAuth();
  const location = useLocation();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPhoneVerificationModalOpen, setIsPhoneVerificationModalOpen] =
    useState(false);
  const { toast } = useToast();

  const [settings, setSettings] = useState<SettingsState>({
    emailOnFollow: true,
    emailOnReply: false,
    emailOnMention: true,
    newLaunches: false,
    monthlyUpdates: true,
    newsletter: false,
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
  });

  // API call to fetch profile data
  const fetchProfileData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await getUserAccount();

      if (response.success && response.user) {
        const userData = response.user;

        // Convert dates from strings to Date objects if needed
        const profileData: UserProfile = {
          ...userData,
          lastLogin: userData.lastLogin
            ? new Date(userData.lastLogin)
            : undefined,
          createdAt: userData.createdAt
            ? new Date(userData.createdAt)
            : undefined,
          updatedAt: userData.updatedAt
            ? new Date(userData.updatedAt)
            : undefined,
          dateOfBirth: userData.dateOfBirth
            ? new Date(userData.dateOfBirth)
            : undefined,
        };

        setProfile(profileData);

        // For now, set minimal stats since we don't have these in the backend yet
        // You can expand this later when you add statistics tracking
        setStats({
          totalLogins: 0, // Will be implemented later
          documentsCreated: 0, // Will be implemented later
          lastActivity: profileData.lastLogin
            ? formatRelativeTime(profileData.lastLogin)
            : "Never",
          storageUsed: "0 MB", // Will be implemented later
        });
      } else {
        throw new Error(response.message || "Failed to fetch user data");
      }
    } catch (err) {
      setError("Failed to load profile data. Please try again.");
      console.error("Profile fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user && !authLoading) {
      fetchProfileData();
    } else if (!authLoading && !user) {
      setIsLoading(false);
      setError("User not authenticated");
    }
  }, [user, authLoading]);

  // Check if we should open the edit modal (from profile completion modal)
  useEffect(() => {
    if (location.state?.openEditModal && profile) {
      setIsEditModalOpen(true);
      // Clear the state to prevent reopening on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state, profile]);

  const handleSettingChange = (key: keyof SettingsState) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleRefresh = () => {
    fetchProfileData();
  };

  const handleUpdateProfile = async (updatedData: {
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
    address?: string;
    dateOfBirth?: Date;
  }) => {
    try {
      // Check if phone number is being changed
      const isPhoneChanged =
        updatedData.phoneNumber &&
        profile?.phoneNumber &&
        updatedData.phoneNumber !== profile.phoneNumber;

      // Convert Date to string for API call
      const apiData = {
        ...updatedData,
        dateOfBirth: updatedData.dateOfBirth?.toISOString(),
      };

      const response = await updateUserAccount(apiData);

      if (response.success) {
        // Update local state with the new data
        setProfile((prev) => (prev ? { ...prev, ...updatedData } : null));

        toast({
          title: "Profile Updated",
          description: isPhoneChanged
            ? "Phone number updated. Please verify your new number."
            : "Your profile has been successfully updated.",
        });

        // If phone number changed, show verification prompt
        if (isPhoneChanged && updatedData.phoneNumber) {
          setTimeout(() => {
            setIsPhoneVerificationModalOpen(true);
          }, 1000);
        }

        // Refresh profile data to get the latest from server
        await fetchProfileData();
      } else {
        throw new Error(response.message || "Failed to update profile");
      }
    } catch (err: any) {
      console.error("Profile update error:", err);
      toast({
        title: "Update Failed",
        description:
          err.response?.data?.message ||
          err.message ||
          "Failed to update profile. Please try again.",
        variant: "destructive",
      });
      throw err;
    }
  };

  const handlePhoneVerificationSuccess = async () => {
    // Refresh profile data to get the updated verification status
    await fetchProfileData();
  };

  const handlePhoneVerificationModalClose = () => {
    setIsPhoneVerificationModalOpen(false);
  };

  const handleProfilePhotoUpdate = async (newPhotoUrl?: string) => {
    // Update local state immediately for better UX
    setProfile((prev) =>
      prev ? { ...prev, profilePhotoUrl: newPhotoUrl } : null,
    );

    // Refresh profile data to ensure consistency with server
    await fetchProfileData();
  };

  const formatRelativeTime = (date?: Date | string) => {
    if (!date) return "Never";
    const dateObj = typeof date === "string" ? new Date(date) : date;
    const now = new Date();
    const diffMs = now.getTime() - dateObj.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 60) return `${diffMins} minutes ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hours ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} days ago`;
  };

  const getStatusBadge = (status: UserProfile["status"]) => {
    const variants = {
      pending_verification: "bg-yellow-100 text-yellow-800",
      pending_invitation: "bg-blue-100 text-blue-800",
      pending_approval: "bg-orange-100 text-orange-800",
      email_verified: "bg-cyan-100 text-cyan-800",
      active: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      suspended: "bg-red-100 text-red-800",
    };

    const labels = {
      pending_verification: "Pending Verification",
      pending_invitation: "Pending Invitation",
      pending_approval: "Pending Approval",
      email_verified: "Email Verified",
      active: "Active",
      rejected: "Rejected",
      suspended: "Suspended",
    };

    return <Badge className={variants[status]}>{labels[status]}</Badge>;
  };

  const formatDate = (date?: Date | string) => {
    if (!date) return "Not available";
    const dateObj = typeof date === "string" ? new Date(date) : date;
    return dateObj.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (authLoading || isLoading) {
    return (
      <div className="h-full overflow-y-auto p-6 custom-scrollbar">
        <div className="max-w-7xl mx-auto">
          <div className="bg-stone-900 rounded-xl p-8 mb-6">
            <div className="flex items-center space-x-4">
              <Skeleton className="w-16 h-16 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="border-stone-200">
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                </CardHeader>
                <CardContent>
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

  if (error) {
    return (
      <div className="h-full overflow-y-auto p-6 custom-scrollbar">
        <div className="max-w-7xl mx-auto">
          <Card className="border-stone-200">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
              <h3 className="text-lg font-semibold text-stone-900 mb-2">
                Error Loading Profile
              </h3>
              <p className="text-stone-600 text-center mb-6">{error}</p>
              <Button
                onClick={handleRefresh}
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

  if (!profile) {
    return (
      <div className="h-full overflow-y-auto p-6 custom-scrollbar">
        <div className="max-w-7xl mx-auto">
          <EmptyState message="No profile data available" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-6 custom-scrollbar">
      <div className="max-w-7xl mx-auto">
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
                      src={profile.profilePhotoUrl}
                      alt={`${profile.firstName} ${profile.lastName}`}
                      onError={(e) => {
                        e.currentTarget.src = "";
                        e.currentTarget.style.display = "none";
                      }}
                    />
                    <AvatarFallback className="bg-stone-700 text-white text-lg">
                      {profile.firstName?.charAt(0)}
                      {profile.lastName?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <ProfilePictureUpload
                    currentPhotoUrl={profile.profilePhotoUrl}
                    onPhotoUpdate={handleProfilePhotoUpdate}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-1">
                    <h2 className="text-xl sm:text-2xl font-bold text-white truncate">
                      {profile.firstName} {profile.lastName}
                    </h2>
                    {getStatusBadge(profile.status)}
                  </div>
                  <p className="text-white/80 font-medium text-sm sm:text-base">
                    {profile.role
                      ?.replace("_", " ")
                      .replace(/\b\w/g, (l) => l.toUpperCase()) ||
                      "No role specified"}
                  </p>
                  {profile.isVerified && (
                    <p className="text-white/60 text-sm mt-1 flex items-center">
                      Verified Account{" "}
                      <CheckCircle className="ml-1 w-4 h-4 inline-block" />
                    </p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <Button
                  variant="secondary"
                  className="bg-white/10 text-white hover:bg-white/20 hover:text-white border-0 flex-1 sm:flex-none"
                >
                  <Smartphone className="mr-2 w-4 h-4" />
                  <span className="hidden sm:inline">App</span>
                  <span className="sm:hidden">App</span>
                </Button>
                <Button
                  variant="secondary"
                  className="bg-white/10 text-white hover:bg-white/20 hover:text-white border-0 flex-1 sm:flex-none"
                >
                  <MessageCircle className="mr-2 w-4 h-4" />
                  <span className="hidden sm:inline">Message</span>
                  <span className="sm:hidden">Msg</span>
                </Button>
                <Button
                  onClick={() => setIsEditModalOpen(true)}
                  variant="secondary"
                  className="bg-white/10 text-white hover:bg-white/20 hover:text-white border-0 flex-1 sm:flex-none"
                >
                  <Settings className="mr-2 w-4 h-4" />
                  <span className="hidden sm:inline">Settings</span>
                  <span className="sm:hidden">Settings</span>
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Platform Settings */}
          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-stone-900">
                Platform Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="text-sm font-normal text-stone-900 mb-3">
                  ACCOUNT
                </h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-stone-700">
                      Email me when someone follows me
                    </span>
                    <Switch
                      checked={settings.emailOnFollow}
                      onCheckedChange={() =>
                        handleSettingChange("emailOnFollow")
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-stone-700">
                      Email me when someone answers on my post
                    </span>
                    <Switch
                      checked={settings.emailOnReply}
                      onCheckedChange={() =>
                        handleSettingChange("emailOnReply")
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-stone-700">
                      Email me when someone mentions me
                    </span>
                    <Switch
                      checked={settings.emailOnMention}
                      onCheckedChange={() =>
                        handleSettingChange("emailOnMention")
                      }
                    />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-normal text-stone-900 mb-3">
                  APPLICATION
                </h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-stone-700">
                      New launches and projects
                    </span>
                    <Switch
                      checked={settings.newLaunches}
                      onCheckedChange={() => handleSettingChange("newLaunches")}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-stone-700">
                      Monthly product updates
                    </span>
                    <Switch
                      checked={settings.monthlyUpdates}
                      onCheckedChange={() =>
                        handleSettingChange("monthlyUpdates")
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-stone-700">
                      Subscribe to newsletter
                    </span>
                    <Switch
                      checked={settings.newsletter}
                      onCheckedChange={() => handleSettingChange("newsletter")}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Profile Information */}
          <Card className="border-stone-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold text-stone-900">
                  Profile Information
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-primary-500 hover:text-primary-600"
                  onClick={() => setIsEditModalOpen(true)}
                >
                  <Edit className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-normal text-stone-900 flex items-center">
                    <User className="w-4 h-4 mr-1 text-stone-400" />
                    First Name:
                  </label>
                  <p className="text-sm text-stone-600 mt-1">
                    {profile.firstName || "Not specified"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-normal text-stone-900 flex items-center">
                    <User className="w-4 h-4 mr-1 text-stone-400" />
                    Last Name:
                  </label>
                  <p className="text-sm text-stone-600 mt-1">
                    {profile.lastName || "Not specified"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-normal text-stone-900 flex items-center justify-between">
                    <div className="flex items-center">
                      <Phone className="w-4 h-4 mr-1 text-stone-400" />
                      Phone Number:
                    </div>
                    {profile.phoneNumber && (
                      <div className="flex items-center gap-2">
                        {profile.isPhoneVerified && (
                          <Badge
                            variant="secondary"
                            className="text-xs bg-green-100 text-green-800"
                          >
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Verified
                          </Badge>
                        )}
                        {!profile.isPhoneVerified && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setIsPhoneVerificationModalOpen(true)
                            }
                            className="text-xs h-7 px-2"
                          >
                            Verify
                          </Button>
                        )}
                      </div>
                    )}
                  </label>
                  <p className="text-sm text-stone-600 mt-1">
                    {profile.phoneNumber ? (
                      formatPhoneNumberForDisplay(profile.phoneNumber)
                    ) : (
                      <span className="text-stone-400 italic">
                        No phone number
                      </span>
                    )}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-normal text-stone-900 flex items-center">
                    <Mail className="w-4 h-4 mr-1 text-stone-400" />
                    Email:
                  </label>
                  <p className="text-sm text-stone-600 mt-1">{profile.email}</p>
                </div>
                <div>
                  <label className="text-sm font-normal text-stone-900 flex items-center">
                    <MapPin className="w-4 h-4 mr-1 text-stone-400" />
                    Address:
                  </label>
                  <p className="text-sm text-stone-600 mt-1">
                    {profile.address || (
                      <span className="text-stone-400 italic">
                        No address specified
                      </span>
                    )}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-normal text-stone-900 flex items-center">
                    <Calendar className="w-4 h-4 mr-1 text-stone-400" />
                    Date of Birth:
                  </label>
                  <p className="text-sm text-stone-600 mt-1">
                    {profile.dateOfBirth ? (
                      formatDate(profile.dateOfBirth)
                    ) : (
                      <span className="text-stone-400 italic">
                        Not specified
                      </span>
                    )}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-normal text-stone-900 flex items-center">
                    <Shield className="w-4 h-4 mr-1 text-stone-400" />
                    Account Status:
                  </label>
                  <div className="mt-1">{getStatusBadge(profile.status)}</div>
                </div>
                <div>
                  <label className="text-sm font-normal text-stone-900 flex items-center">
                    <Calendar className="w-4 h-4 mr-1 text-stone-400" />
                    Member Since:
                  </label>
                  <p className="text-sm text-stone-600 mt-1">
                    {profile.createdAt ? (
                      formatDate(profile.createdAt)
                    ) : (
                      <span className="text-stone-400 italic">
                        Not available
                      </span>
                    )}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-normal text-stone-900">
                    Social:
                  </label>
                  <div className="flex space-x-3 mt-2">
                    {profile.social?.facebook ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-1 h-auto text-blue-600 hover:text-blue-700"
                        asChild
                      >
                        <a
                          href={profile.social.facebook}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Facebook className="w-4 h-4" />
                        </a>
                      </Button>
                    ) : (
                      <div className="w-8 h-8 flex items-center justify-center rounded bg-stone-100">
                        <Facebook className="w-4 h-4 text-stone-400" />
                      </div>
                    )}
                    {profile.social?.twitter ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-1 h-auto text-blue-400 hover:text-blue-500"
                        asChild
                      >
                        <a
                          href={profile.social.twitter}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Twitter className="w-4 h-4" />
                        </a>
                      </Button>
                    ) : (
                      <div className="w-8 h-8 flex items-center justify-center rounded bg-stone-100">
                        <Twitter className="w-4 h-4 text-stone-400" />
                      </div>
                    )}
                    {profile.social?.instagram ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-1 h-auto text-pink-600 hover:text-pink-700"
                        asChild
                      >
                        <a
                          href={profile.social.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Instagram className="w-4 h-4" />
                        </a>
                      </Button>
                    ) : (
                      <div className="w-8 h-8 flex items-center justify-center rounded bg-stone-100">
                        <Instagram className="w-4 h-4 text-stone-400" />
                      </div>
                    )}
                  </div>
                  {!profile.social ||
                    (Object.keys(profile.social).length === 0 && (
                      <p className="text-stone-400 italic text-sm mt-2">
                        No social links connected
                      </p>
                    ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Statistics */}
          <Card className="border-stone-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold text-stone-900">
                  Account Statistics
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRefresh}
                  className="text-stone-500 hover:text-stone-700"
                >
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {stats ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-2 border-b border-stone-100">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-stone-500" />
                      <span className="text-sm text-stone-700">
                        Member Since
                      </span>
                    </div>
                    <span className="text-sm font-medium text-stone-900">
                      {profile.createdAt
                        ? formatDate(profile.createdAt)
                        : "Not available"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-stone-100">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-stone-500" />
                      <span className="text-sm text-stone-700">Last Login</span>
                    </div>
                    <span className="text-sm font-medium text-stone-900">
                      {profile.lastLogin
                        ? formatRelativeTime(profile.lastLogin)
                        : "Never"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-stone-100">
                    <div className="flex items-center">
                      <Smartphone className="w-4 h-4 mr-2 text-stone-500" />
                      <span className="text-sm text-stone-700">
                        Total Logins
                      </span>
                    </div>
                    <span className="text-sm font-medium text-stone-900">
                      {stats.totalLogins}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-stone-100">
                    <div className="flex items-center">
                      <User className="w-4 h-4 mr-2 text-stone-500" />
                      <span className="text-sm text-stone-700">
                        Documents Created
                      </span>
                    </div>
                    <span className="text-sm font-medium text-stone-900">
                      {stats.documentsCreated}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-stone-100">
                    <div className="flex items-center">
                      <Smartphone className="w-4 h-4 mr-2 text-stone-500" />
                      <span className="text-sm text-stone-700">
                        Last Activity
                      </span>
                    </div>
                    <span className="text-sm font-medium text-stone-900">
                      {stats.lastActivity}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center">
                      <Shield className="w-4 h-4 mr-2 text-stone-500" />
                      <span className="text-sm text-stone-700">
                        Storage Used
                      </span>
                    </div>
                    <span className="text-sm font-medium text-stone-900">
                      {stats.storageUsed}
                    </span>
                  </div>
                </div>
              ) : (
                <EmptyState message="Statistics not available" />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      <EditProfileModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        profile={profile}
        onUpdate={handleUpdateProfile}
      />
      <PhoneVerificationModal
        isOpen={isPhoneVerificationModalOpen}
        onClose={handlePhoneVerificationModalClose}
        phoneNumber={profile?.phoneNumber || ""}
        onVerificationSuccess={handlePhoneVerificationSuccess}
      />
      <Toaster />
    </div>
  );
}
