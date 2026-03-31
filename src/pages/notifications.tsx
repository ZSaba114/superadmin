import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Bell, Settings } from "lucide-react";
import { notificationsApi } from "../store/notificationRequests";
import {
  Notification,
  NotificationStatus,
  NotificationPriority,
} from "../types/notifications";
import { cn } from "@/lib/utils";

// Notification type colors and icons
const getNotificationStyles = (notification: Notification) => {
  const type = notification.type?.toLowerCase() || "general";

  switch (type) {
    case "organization_request":
      return {
        bgClass: "bg-blue-50 border-blue-200",
        iconClass: "text-blue-600",
        icon: Bell,
        badgeClass: "bg-blue-500",
      };
    case "success":
      return {
        bgClass: "bg-green-50 border-green-200",
        iconClass: "text-green-600",
        icon: Bell,
        badgeClass: "bg-green-500",
      };
    case "warning":
      return {
        bgClass: "bg-yellow-50 border-yellow-200",
        iconClass: "text-yellow-600",
        icon: Bell,
        badgeClass: "bg-yellow-500",
      };
    case "error":
      return {
        bgClass: "bg-red-50 border-red-200",
        iconClass: "text-red-600",
        icon: Bell,
        badgeClass: "bg-red-500",
      };
    default:
      return {
        bgClass: "bg-gray-50 border-gray-200",
        iconClass: "text-gray-600",
        icon: Bell,
        badgeClass: "bg-gray-500",
      };
  }
};

const priorityMap = {
  [NotificationPriority.LOW]: "low",
  [NotificationPriority.NORMAL]: "normal",
  [NotificationPriority.MEDIUM]: "medium",
  [NotificationPriority.HIGH]: "high",
  [NotificationPriority.URGENT]: "urgent",
};

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [preferences, setPreferences] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch notifications on mount
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        const result = await notificationsApi.getNotifications({
          page: currentPage,
          limit: 20,
        });
        if (result.success) {
          setNotifications(result.data.notifications);
          setTotalPages(result.data.pagination.pages);
          setUnreadCount(result.data.unreadCount);
        }
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [currentPage]);

  // Fetch unread count
  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const result = await notificationsApi.getUnreadCount();
        if (result.success) {
          setUnreadCount(result.data.count);
        }
      } catch (error) {
        console.error("Failed to fetch unread count:", error);
      }
    };

    fetchUnreadCount();
  }, []);

  // Fetch preferences on mount
  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        const prefs = await notificationsApi.getPreferences();
        if (prefs.success) {
          setPreferences(prefs.data);
        }
      } catch (error) {
        console.error("Failed to fetch preferences:", error);
      }
    };

    fetchPreferences();
  }, []);

  const handleMarkAsRead = async (
    notificationId: string,
    notification?: Notification,
  ) => {
    try {
      await notificationsApi.markAsRead(notificationId);
      setNotifications((prev) =>
        prev.map((n) =>
          n._id === notificationId
            ? { ...n, status: NotificationStatus.READ }
            : n,
        ),
      );

      // Navigate to organization request details if it's an organization request
      if (
        notification?.type === "organization_request" &&
        notification.referenceId
      ) {
        window.location.href = `/organisation-requests/${notification.referenceId}`;
      }
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      setNotifications((prev) =>
        prev.map((n) => ({
          ...n,
          status: NotificationStatus.READ,
          readAt: new Date().toISOString(),
        })),
      );
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };

  const handlePreferenceChange = async (key: string, channel: string) => {
    if (!preferences) return;

    try {
      const updatedPreferences = {
        ...preferences,
        preferences: {
          ...preferences.preferences,
          [key]: {
            ...preferences.preferences[key],
            [channel]: !preferences.preferences[key]?.[channel],
          },
        },
      };

      await notificationsApi.updatePreferences(updatedPreferences);
      setPreferences(updatedPreferences);
    } catch (error) {
      console.error("Failed to update preferences:", error);
    }
  };

  const formatNotificationTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getNotificationTypeLabel = (type: string) => {
    return type
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  if (loading && !notifications.length) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <Bell className="h-8 w-8 animate-pulse text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Loading notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-6 custom-scrollbar">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Recent Notifications */}
        <Card className="border-stone-200">
          <CardHeader className="border-b border-stone-200">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold text-stone-900">
                Recent Notifications
              </CardTitle>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <Badge
                    variant="secondary"
                    className="bg-red-100 text-red-700"
                  >
                    {unreadCount} unread
                  </Badge>
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleMarkAllAsRead}
                  disabled={unreadCount === 0}
                >
                  Mark all as read
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-sm text-center text-muted-foreground">
                You're all caught up
              </div>
            ) : (
              <div className="divide-y divide-stone-200">
                {notifications.map((notification) => {
                  const styles = getNotificationStyles(notification);
                  const isUnread =
                    notification.status !== NotificationStatus.READ;
                  const priority = notification.priority || "normal";
                  const Icon = styles.icon;

                  return (
                    <div
                      key={notification._id}
                      className={`p-6 hover:bg-stone-50 transition-colors duration-200 cursor-pointer group ${
                        isUnread ? styles.bgClass : ""
                      }`}
                      onClick={() =>
                        handleMarkAsRead(notification._id, notification)
                      }
                    >
                      <div className="flex">
                        <div className="flex-shrink-0">
                          <div
                            className={cn(
                              "w-10 h-10 rounded-full flex items-center justify-center",
                              styles.bgClass,
                            )}
                          >
                            <Icon className={`w-5 h-5 ${styles.iconClass}`} />
                          </div>
                        </div>
                        <div className="ml-4 flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-normal text-stone-900">
                              {notification.title}
                            </p>
                            <div className="flex items-center gap-2">
                              <Badge
                                variant={
                                  priority === "urgent"
                                    ? "destructive"
                                    : "secondary"
                                }
                                className="text-xs"
                              >
                                {priorityMap[
                                  priority as NotificationPriority
                                ] || priority}
                              </Badge>
                              <span className="text-xs text-stone-500">
                                {formatNotificationTime(notification.createdAt)}
                              </span>
                            </div>
                          </div>
                          <p className="text-sm text-stone-600">
                            {notification.message || notification.text}
                          </p>
                          <div className="flex items-center gap-4 mt-2">
                            <Badge variant="outline" className="text-xs">
                              {getNotificationTypeLabel(notification.type)}
                            </Badge>
                            {notification.channels.includes("email") && (
                              <Badge variant="outline" className="text-xs">
                                Email
                              </Badge>
                            )}
                            {notification.channels.includes("sms") && (
                              <Badge variant="outline" className="text-xs">
                                SMS
                              </Badge>
                            )}
                            {notification.channels.includes("in_app") && (
                              <Badge variant="outline" className="text-xs">
                                In-App
                              </Badge>
                            )}
                          </div>
                        </div>
                        {isUnread && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 ml-2" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Notification Settings */}
        {preferences && (
          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-stone-900 flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Notification Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Quick Settings */}
                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-stone-900 mb-3">
                    Quick Settings
                  </h4>

                  {Object.entries(preferences.preferences)
                    .slice(0, 6)
                    .map(([key, pref]: [string, any]) => (
                      <div
                        key={key}
                        className="flex items-center justify-between py-2 border-b border-stone-100"
                      >
                        <div className="flex-1">
                          <p className="text-sm font-normal text-stone-900 capitalize">
                            {getNotificationTypeLabel(key)}
                          </p>
                          <p className="text-xs text-stone-500">
                            {pref?.email && "Email"}
                            {pref?.sms && ", SMS"}
                            {pref?.in_app && ", In-App"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={pref?.email || false}
                            onCheckedChange={() =>
                              handlePreferenceChange(key, "email")
                            }
                          />
                          <Switch
                            checked={pref?.sms || false}
                            onCheckedChange={() =>
                              handlePreferenceChange(key, "sms")
                            }
                          />
                          <Switch
                            checked={pref?.in_app || false}
                            onCheckedChange={() =>
                              handlePreferenceChange(key, "in_app")
                            }
                          />
                        </div>
                      </div>
                    ))}
                </div>

                {/* Quiet Hours */}
                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-stone-900 mb-3">
                    Quiet Hours
                  </h4>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-normal text-stone-900">
                        Enable quiet hours
                      </p>
                      <p className="text-xs text-stone-500">
                        {preferences.quietHours.startTime} -{" "}
                        {preferences.quietHours.endTime} (
                        {preferences.quietHours.timezone})
                      </p>
                    </div>
                    <Switch
                      checked={preferences.quietHours?.enabled || false}
                      onCheckedChange={() => {
                        // Handle quiet hours toggle
                      }}
                    />
                  </div>
                </div>

                {/* Frequency Limits */}
                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-stone-900 mb-3">
                    Frequency Limits
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-stone-600">Max per hour</p>
                      <p className="font-medium text-stone-900">
                        {preferences.frequencyLimits?.maxPerHour || 10}
                      </p>
                    </div>
                    <div>
                      <p className="text-stone-600">Max per day</p>
                      <p className="font-medium text-stone-900">
                        {preferences.frequencyLimits?.maxPerDay || 100}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-6 space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <span className="text-sm text-stone-600">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
