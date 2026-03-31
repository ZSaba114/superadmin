import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import {
  Settings,
  Bell,
  Lock,
  CheckCircle,
  Mail,
  Smartphone,
  Globe,
} from "lucide-react";
import { useAuth } from "@/auth/AuthContext";
import { notificationsApi } from "@/store/notificationRequests";
import apiClient from "@/store/apiClient";
import ResetPasswordModal from "@/components/auth/ResetPasswordModal";

interface NotificationPreferences {
  organization_request: {
    enabled: boolean;
    channels: string[];
  };
  user_management: {
    enabled: boolean;
    channels: string[];
  };
  subscription: {
    enabled: boolean;
    channels: string[];
  };
  booking: {
    enabled: boolean;
    channels: string[];
  };
  security: {
    enabled: boolean;
    channels: string[];
  };
  general: {
    enabled: boolean;
    channels: string[];
  };
}

interface SettingsState {
  organizationRequests: boolean;
  userManagement: boolean;
  subscriptionUpdates: boolean;
  bookingNotifications: boolean;
  securityAlerts: boolean;
  generalUpdates: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
}

export default function SettingsPage() {
  const { success, error: toastError } = useToast();
  const {} = useAuth();
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  const [settings, setSettings] = useState<SettingsState>({
    organizationRequests: true,
    userManagement: false,
    subscriptionUpdates: true,
    bookingNotifications: false,
    securityAlerts: true,
    generalUpdates: false,
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
  });

  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isLoadingSettings, setIsLoadingSettings] = useState(false);

  // Load notification preferences on component mount
  useEffect(() => {
    const loadNotificationPreferences = async () => {
      try {
        setIsLoadingSettings(true);
        const preferences = await notificationsApi.getPreferences();

        console.log("🔍 Loaded preferences:", preferences);

        // Convert backend preferences to frontend settings with fallbacks
        const frontendSettings: SettingsState = {
          organizationRequests:
            preferences.data?.preferences?.organization_request?.enabled ??
            true,
          userManagement:
            preferences.data?.preferences?.user_management?.enabled ?? false,
          subscriptionUpdates:
            preferences.data?.preferences?.subscription?.enabled ?? true,
          bookingNotifications:
            preferences.data?.preferences?.booking?.enabled ?? false,
          securityAlerts:
            preferences.data?.preferences?.security?.enabled ?? true,
          generalUpdates:
            preferences.data?.preferences?.general?.enabled ?? false,
          emailNotifications:
            preferences.data?.preferences?.organization_request?.channels?.includes(
              "email",
            ) ?? true,
          pushNotifications:
            preferences.data?.preferences?.organization_request?.channels?.includes(
              "in_app",
            ) ?? true,
          smsNotifications:
            preferences.data?.preferences?.organization_request?.channels?.includes(
              "sms",
            ) ?? false,
        };

        console.log("🔍 Converted to frontend settings:", frontendSettings);
        setSettings(frontendSettings);
      } catch (error) {
        console.error("Failed to load notification preferences:", error);
        toastError({
          title: "Error",
          description: "Failed to load notification preferences",
        });
      } finally {
        setIsLoadingSettings(false);
      }
    };

    loadNotificationPreferences();
  }, []);

  const handleSettingChange = (key: keyof SettingsState) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Convert frontend settings to backend preferences format
  const convertToBackendPreferences = (): NotificationPreferences => {
    const channels: string[] = [];
    if (settings.emailNotifications) channels.push("email");
    if (settings.pushNotifications) channels.push("in_app");
    if (settings.smsNotifications) channels.push("sms");

    return {
      organization_request: {
        enabled: settings.organizationRequests,
        channels: settings.organizationRequests ? channels : [],
      },
      user_management: {
        enabled: settings.userManagement,
        channels: settings.userManagement ? channels : [],
      },
      subscription: {
        enabled: settings.subscriptionUpdates,
        channels: settings.subscriptionUpdates ? channels : [],
      },
      booking: {
        enabled: settings.bookingNotifications,
        channels: settings.bookingNotifications ? channels : [],
      },
      security: {
        enabled: settings.securityAlerts,
        channels: settings.securityAlerts ? channels : [],
      },
      general: {
        enabled: settings.generalUpdates,
        channels: settings.generalUpdates ? channels : [],
      },
    };
  };

  const handleSaveSettings = async () => {
    try {
      setIsSavingSettings(true);
      const backendPreferences = convertToBackendPreferences();
      await notificationsApi.updatePreferences(backendPreferences);
      success({
        title: "Success",
        description: "Notification settings saved successfully!",
      });
    } catch (error) {
      console.error("Failed to save notification preferences:", error);
      toastError({
        title: "Error",
        description: "Failed to save notification settings",
      });
    } finally {
      setIsSavingSettings(false);
    }
  };
  const handleResetPassword = async ({
    currentPassword,
    newPassword,
  }: {
    currentPassword: string;
    newPassword: string;
  }) => {
    setIsResettingPassword(true);
    try {
      // Call the new authenticated password reset API
      const response = await apiClient.post(
        "/api/auth/reset-authenticated-password",
        {
          currentPassword,
          newPassword,
        },
      );

      if (response.data.success) {
        success({
          title: "Password Reset Successful",
          description: "Your password has been updated successfully.",
        });
        setIsPasswordModalOpen(false);
      } else {
        toastError({
          title: "Error",
          description:
            response.data.message ||
            "Failed to reset password. Please check your current password and try again.",
        });
      }
    } catch (err: any) {
      toastError({
        title: "Error",
        description:
          err.response?.data?.message ||
          "Failed to reset password. Please check your current password and try again.",
      });
    } finally {
      setIsResettingPassword(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6 custom-scrollbar">
      <div className="max-w-7xl mx-auto">
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-stone-900 rounded-xl p-6 mb-6">
            <div className="flex items-center gap-3">
              <Settings className="w-8 h-8 text-white" />
              <div>
                <h1 className="text-2xl font-bold text-white">Settings</h1>
                <p className="text-white/80">
                  Manage your account preferences and security
                </p>
              </div>
            </div>
          </div>

          {isLoadingSettings ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Notification Settings Card Skeleton */}
              <Card className="border-stone-200">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Skeleton className="w-5 h-5" />
                    <Skeleton className="h-6 w-32" />
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Skeleton className="h-4 w-24 mb-3" />
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between"
                        >
                          <Skeleton className="h-4 w-40" />
                          <Skeleton className="w-12 h-6 rounded-full" />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Skeleton className="h-4 w-28 mb-3" />
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between"
                        >
                          <Skeleton className="h-4 w-36" />
                          <Skeleton className="w-12 h-6 rounded-full" />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Skeleton className="h-4 w-20 mb-3" />
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between"
                        >
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="w-12 h-6 rounded-full" />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="pt-4 border-t">
                    <Skeleton className="h-10 w-full" />
                  </div>
                </CardContent>
              </Card>

              {/* Password Reset Card Skeleton */}
              <Card className="border-stone-200">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Skeleton className="w-5 h-5" />
                    <Skeleton className="h-6 w-32" />
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Notification Settings Card */}
              <Card className="border-stone-200">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-stone-900 flex items-center gap-2">
                    <Bell className="w-5 h-5" />
                    Notification Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Organization Requests */}
                  <div>
                    <h4 className="text-sm font-normal text-stone-900 mb-3">
                      ORGANIZATION REQUESTS
                    </h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-stone-700">
                          New organization requests
                        </span>
                        <Switch
                          checked={settings.organizationRequests}
                          onCheckedChange={() =>
                            handleSettingChange("organizationRequests")
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* User Management */}
                  <div>
                    <h4 className="text-sm font-normal text-stone-900 mb-3">
                      USER MANAGEMENT
                    </h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-stone-700">
                          User registration notifications
                        </span>
                        <Switch
                          checked={settings.userManagement}
                          onCheckedChange={() =>
                            handleSettingChange("userManagement")
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* Subscription Updates */}
                  <div>
                    <h4 className="text-sm font-normal text-stone-900 mb-3">
                      SUBSCRIPTIONS
                    </h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-stone-700">
                          Subscription status changes
                        </span>
                        <Switch
                          checked={settings.subscriptionUpdates}
                          onCheckedChange={() =>
                            handleSettingChange("subscriptionUpdates")
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* Booking Notifications */}
                  <div>
                    <h4 className="text-sm font-normal text-stone-900 mb-3">
                      BOOKINGS
                    </h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-stone-700">
                          Booking confirmations and updates
                        </span>
                        <Switch
                          checked={settings.bookingNotifications}
                          onCheckedChange={() =>
                            handleSettingChange("bookingNotifications")
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* Security Alerts */}
                  <div>
                    <h4 className="text-sm font-normal text-stone-900 mb-3">
                      SECURITY
                    </h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-stone-700">
                          Security alerts and login attempts
                        </span>
                        <Switch
                          checked={settings.securityAlerts}
                          onCheckedChange={() =>
                            handleSettingChange("securityAlerts")
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* General Updates */}
                  <div>
                    <h4 className="text-sm font-normal text-stone-900 mb-3">
                      GENERAL
                    </h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-stone-700">
                          System updates and announcements
                        </span>
                        <Switch
                          checked={settings.generalUpdates}
                          onCheckedChange={() =>
                            handleSettingChange("generalUpdates")
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* Delivery Channels */}
                  <div>
                    <h4 className="text-sm font-normal text-stone-900 mb-3">
                      DELIVERY CHANNELS
                    </h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-stone-700 flex items-center gap-2">
                          <Mail className="w-4 h-4" />
                          Email notifications
                        </span>
                        <Switch
                          checked={settings.emailNotifications}
                          onCheckedChange={() =>
                            handleSettingChange("emailNotifications")
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-stone-700 flex items-center gap-2">
                          <Globe className="w-4 h-4" />
                          In-app notifications
                        </span>
                        <Switch
                          checked={settings.pushNotifications}
                          onCheckedChange={() =>
                            handleSettingChange("pushNotifications")
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-stone-700 flex items-center gap-2">
                          <Smartphone className="w-4 h-4" />
                          SMS notifications
                        </span>
                        <Switch
                          checked={settings.smsNotifications}
                          onCheckedChange={() =>
                            handleSettingChange("smsNotifications")
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <Button
                      onClick={handleSaveSettings}
                      disabled={isSavingSettings}
                      className="w-full"
                    >
                      {isSavingSettings ? (
                        <>
                          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Save Notification Settings
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Password Reset Card */}
              <Card className="border-stone-200">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-stone-900 flex items-center gap-2">
                    <Lock className="w-5 h-5" />
                    Password & Security
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <p className="text-sm text-stone-600">
                      Change your password to keep your account secure. We
                      recommend using a strong password with a mix of letters,
                      numbers, and symbols.
                    </p>
                    <Button
                      onClick={() => setIsPasswordModalOpen(true)}
                      variant="secondary"
                      className="w-full"
                    >
                      <Lock className="w-4 h-4 mr-2" />
                      Reset Password
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>

      <ResetPasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        onResetPassword={handleResetPassword}
        isResetting={isResettingPassword}
      />

      <Toaster />
    </div>
  );
}
