import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { Settings, Bell, Lock, CheckCircle } from "lucide-react";
import { useAuth } from "@/auth/AuthContext";
import apiClient from "@/store/apiClient";
import ResetPasswordModal from "@/components/auth/ResetPasswordModal";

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

export default function SettingsPage() {
  const { toast } = useToast();
  const {} = useAuth();
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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

  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const handleSettingChange = (key: keyof SettingsState) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveSettings = async () => {
    setIsSavingSettings(true);
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast({
        title: "Warning",
        description: "Feature not implemented yet.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSavingSettings(false);
      setIsLoading(false);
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
        toast({
          title: "Password Reset Successful",
          description: "Your password has been updated successfully.",
        });
        setIsPasswordModalOpen(false);
      } else {
        toast({
          title: "Error",
          description:
            response.data.message ||
            "Failed to reset password. Please check your current password and try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Password reset error:", error);
      toast({
        title: "Error",
        description: "Failed to reset password. Please try again.",
        variant: "destructive",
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

          {isLoading ? (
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
                  {/* Account Notifications */}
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

                  {/* Application Notifications */}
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
                          onCheckedChange={() =>
                            handleSettingChange("newLaunches")
                          }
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
                          onCheckedChange={() =>
                            handleSettingChange("newsletter")
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* General Notifications */}
                  <div>
                    <h4 className="text-sm font-normal text-stone-900 mb-3">
                      GENERAL
                    </h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-stone-700">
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
                        <span className="text-sm text-stone-700">
                          Push notifications
                        </span>
                        <Switch
                          checked={settings.pushNotifications}
                          onCheckedChange={() =>
                            handleSettingChange("pushNotifications")
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-stone-700">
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
