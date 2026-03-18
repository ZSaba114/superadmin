// components/TopBar.tsx
import { useState, useRef, useEffect } from "react";
import { Bell, Search, Eye, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/auth/AuthContext";
import { useNavigate } from "react-router-dom";

interface Notification {
  id: string;
  message: string;
  time: string;
  read: boolean;
}

interface TopBarProps {
  notifications?: Notification[];
  onViewAsGuest?: () => void;
  onMenuClick?: () => void;
}

export function TopBar({
  notifications = [],
  onViewAsGuest,
  onMenuClick,
}: TopBarProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleProfileClick = () => {
    navigate("/profile");
    setShowProfile(false);
  };

  const handleSettingsClick = () => {
    // Navigate to settings when implemented
    setShowProfile(false);
  };

  const handleLogout = async () => {
    const { logout } = useAuth();
    await logout();
    setShowProfile(false);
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

        {/* Search Bar — emphasized with shadow and width transition */}
        <div
          className={`relative transition-all duration-300 ease-in-out ${
            searchFocused ? "flex-[1.2]" : "flex-1"
          } max-w-sm ${!onMenuClick ? "flex-1" : "hidden lg:flex"}`}
        >
          <Search
            className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none transition-colors duration-200 ${
              searchFocused ? "text-foreground" : "text-muted-foreground"
            }`}
          />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:bg-card focus:shadow-md shadow-sm transition-all duration-200"
          />
        </div>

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
                  {unreadCount > 0 && (
                    <span className="text-xs font-medium text-card-foreground bg-accent rounded-full px-2 py-0.5">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <ul className="max-h-72 overflow-y-auto divide-y divide-border">
                  {notifications.length === 0 ? (
                    <li className="px-4 py-8 text-sm text-center text-muted-foreground">
                      You're all caught up
                    </li>
                  ) : (
                    notifications.map((n) => (
                      <li
                        key={n.id}
                        className={`px-4 py-3 text-sm hover:bg-muted active:bg-muted transition-colors duration-150 cursor-pointer group ${
                          !n.read ? "bg-muted/80" : ""
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          {!n.read && (
                            <span className="mt-1.5 flex-shrink-0 h-1.5 w-1.5 rounded-full bg-foreground" />
                          )}
                          <div className={!n.read ? "pl-3.5" : ""}>
                            <p
                              className={`text-foreground leading-snug ${!n.read ? "font-medium" : ""}`}
                            >
                              {n.message}
                            </p>
                            <p className="text-muted-foreground text-xs mt-0.5">
                              {n.time}
                            </p>
                          </div>
                        </div>
                      </li>
                    ))
                  )}
                </ul>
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
                    { label: "Logout", onClick: handleLogout, danger: true },
                  ].map(({ label, onClick, danger }) => (
                    <li key={label}>
                      <button
                        onClick={onClick}
                        className={`w-full text-left px-4 py-2 text-sm transition-colors duration-150 font-body ${
                          danger
                            ? "text-destructive hover:bg-destructive/10 hover:text-destructive-foreground"
                            : "text-foreground hover:bg-muted hover:text-foreground"
                        }`}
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
