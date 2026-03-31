// components/TopBar.tsx
import { useState, useRef, useEffect } from "react";
import { Bell, Eye, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { SearchBar } from "@/components/ui/searchbar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/auth/AuthContext";
import { useNavigate } from "react-router-dom";
import { logout } from "@/store/authRequests";
import { useNotifications } from "@/hooks/useNotifications";

// Notification type colors and icons
const getNotificationStyles = (notification: any) => {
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

interface TopBarProps {
  onViewAsGuest?: () => void;
  onMenuClick?: () => void;
}

export function TopBar({ onViewAsGuest, onMenuClick }: TopBarProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const handleProfileClick = () => {
    navigate("/profile");
    setShowProfile(false);
  };

  const handleSettingsClick = () => {
    navigate("/settings");
    setShowProfile(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
      window.location.href = `${import.meta.env.VITE_BASE_PATH || ""}/auth/sign-in`;
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const handleNotificationClick = async (notification: any) => {
    if (notification.status === "unread") {
      await markAsRead(notification._id);
    }
    setShowNotifications(false);

    // Navigate to organization request details if it's an organization request
    if (
      notification.type === "organization_request" &&
      notification.referenceId
    ) {
      navigate(`/organisation-requests/${notification.referenceId}`);
    }
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  const handleDeleteNotification = async (
    e: React.MouseEvent,
    notificationId: string,
  ) => {
    e.stopPropagation();
    await deleteNotification(notificationId);
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60),
    );

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setShowProfile(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const userName = user ? `${user.firstName} ${user.lastName}` : "Guest User";
  const userEmail = user?.email || "guest@example.com";
  const userInitials = user
    ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
    : "GU";

  return (
    <header className="sticky top-0 z-50 w-full p-3 border-b border-border backdrop-blur">
      <div className="container mx-auto flex items-center justify-between px-4 h-16 gap-4">
        {/* Mobile Burger Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuClick}
          className="lg:hidden h-10 w-10 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted active:scale-95 transition-all duration-150"
        >
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle menu</span>
        </Button>

        {/* Search Bar */}
        <SearchBar hideOnMobile={!onMenuClick} />

        <div className="flex items-center gap-2">
          {/* Bell Icon */}
          <div className="relative" ref={notifRef}>
            <Button
              variant="ghost"
              size="icon"
              className="relative h-10 w-10 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted active:scale-95 transition-all duration-150"
              onClick={() => {
                setShowNotifications((prev) => !prev);
                setShowProfile(false);
              }}
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                </span>
              )}
              <span className="sr-only">Notifications</span>
            </Button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 rounded-lg border border-border bg-card shadow-xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-border flex items-center justify-between bg-muted">
                  <span className="text-sm font-semibold text-foreground font-display">
                    Notifications
                  </span>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <>
                        <span className="text-xs font-medium text-card-foreground bg-accent rounded-full px-2 py-0.5">
                          {unreadCount} new
                        </span>
                        <button
                          onClick={handleMarkAllAsRead}
                          className="text-xs text-primary hover:underline"
                        >
                          Mark all read
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <ul className="max-h-72 overflow-y-auto divide-y divide-border">
                  {notifications.length === 0 ? (
                    <li className="px-4 py-8 text-sm text-center text-muted-foreground">
                      You're all caught up
                    </li>
                  ) : (
                    notifications.slice(0, 10).map((notification) => {
                      const styles = getNotificationStyles(notification);
                      return (
                        <li
                          key={notification._id}
                          className={`px-4 py-3 text-sm hover:bg-muted active:bg-muted transition-colors duration-150 cursor-pointer group ${
                            notification.status === "unread"
                              ? styles.bgClass
                              : ""
                          }`}
                          onClick={() => handleNotificationClick(notification)}
                        >
                          <div className="flex items-start gap-2">
                            {notification.status === "unread" && (
                              <span
                                className={`mt-1.5 flex-shrink-0 h-1.5 w-1.5 rounded-full ${styles.iconClass}`}
                              />
                            )}
                            <div
                              className={
                                notification.status === "unread" ? "pl-3.5" : ""
                              }
                            >
                              <p
                                className={`text-foreground leading-snug ${notification.status === "unread" ? "font-medium" : ""}`}
                              >
                                {notification.title}
                              </p>
                              <p className="text-muted-foreground text-xs mt-0.5">
                                {notification.text}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs text-muted-foreground">
                                  {formatTime(notification.createdAt)}
                                </span>
                                <Badge variant="outline" className="text-xs">
                                  {notification.type === "organization_request"
                                    ? "Request"
                                    : notification.type}
                                </Badge>
                              </div>
                            </div>
                            <button
                              onClick={(e) =>
                                handleDeleteNotification(e, notification._id)
                              }
                              className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-muted-foreground hover:text-destructive"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        </li>
                      );
                    })
                  )}
                </ul>
                {notifications.length > 10 && (
                  <div className="px-4 py-3 border-t border-border text-center">
                    <button
                      onClick={() => navigate("/notifications")}
                      className="text-xs text-primary hover:underline"
                    >
                      View all notifications
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Profile Icon */}
          <div className="relative" ref={profileRef}>
            <button
              className="rounded-full transition-all duration-150"
              onClick={() => {
                setShowProfile((prev) => !prev);
                setShowNotifications(false);
              }}
            >
              <Avatar className="w-11 h-11 border-2 border-border hover:border-primary transition-colors duration-200">
                <AvatarImage src={user?.profilePhotoUrl} alt={userName} />
                <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold font-display">
                  {userInitials}
                </AvatarFallback>
              </Avatar>
            </button>

            {showProfile && (
              <div className="absolute right-0 mt-2 w-56 rounded-lg border border-border bg-card shadow-xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-border bg-muted">
                  <p className="text-sm font-semibold text-foreground font-display">
                    {userName}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {userEmail}
                  </p>
                </div>
                <ul className="py-1">
                  {[
                    { label: "Profile", onClick: handleProfileClick },
                    { label: "Settings", onClick: handleSettingsClick },
                    { label: "Logout", onClick: handleLogout },
                  ].map(({ label, onClick }) => (
                    <li key={label}>
                      <button
                        onClick={onClick}
                        className="w-full text-left px-4 py-2 text-sm transition-colors duration-150 font-body text-foreground hover:bg-muted hover:text-foreground"
                      >
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* View as Guest Button — refined 3D press feel */}
          <Button
            onClick={onViewAsGuest}
            size="sm"
            className="w-full btn-primary font-body"
          >
            <Eye className="h-4 w-4" />
            View as Guest
          </Button>
        </div>
      </div>
    </header>
  );
}

export default TopBar;
