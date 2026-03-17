// components/TopBar.tsx
import { useState, useRef, useEffect } from "react";
import { Bell, Search, Eye, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

interface Notification {
  id: string;
  message: string;
  time: string;
  read: boolean;
}

interface TopBarProps {
  notifications?: Notification[];
  userName?: string;
  userEmail?: string;
  onViewAsGuest?: () => void;
  onMenuClick?: () => void;
}

export function TopBar({
  notifications = [],
  userName = "John Doe",
  userEmail = "john@example.com",
  onViewAsGuest,
  onMenuClick,
}: TopBarProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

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

  return (
    <header className="sticky top-0 z-50 w-full p-3 border-b backdrop-blur">
      <div className="container mx-auto flex items-center justify-between px-4 h-16 gap-4">
        {/* Mobile Burger Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuClick}
          className="lg:hidden h-10 w-10 rounded-full text-stone-500 hover:text-stone-900 hover:bg-stone-100 active:scale-95 transition-all duration-150"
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
              searchFocused ? "text-stone-700" : "text-stone-400"
            }`}
          />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-400 focus:border-stone-400 focus:bg-white focus:shadow-md shadow-sm transition-all duration-200"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Bell Icon */}
          <div className="relative" ref={notifRef}>
            <Button
              variant="ghost"
              size="icon"
              className="relative h-10 w-10 rounded-full text-stone-500 hover:text-stone-900 hover:bg-stone-100 active:scale-95 transition-all duration-150"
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
              <div className="absolute right-0 mt-2 w-80 rounded-lg border border-stone-200 bg-white shadow-xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-stone-100 flex items-center justify-between bg-stone-50">
                  <span className="text-sm font-semibold text-stone-900">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <span className="text-xs font-medium text-white bg-red-500 rounded-full px-2 py-0.5">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <ul className="max-h-72 overflow-y-auto divide-y divide-stone-100">
                  {notifications.length === 0 ? (
                    <li className="px-4 py-8 text-sm text-center text-stone-400">
                      You're all caught up
                    </li>
                  ) : (
                    notifications.map((n) => (
                      <li
                        key={n.id}
                        className={`px-4 py-3 text-sm hover:bg-stone-50 active:bg-stone-100 transition-colors duration-150 cursor-pointer group ${
                          !n.read ? "bg-stone-50/80" : ""
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          {!n.read && (
                            <span className="mt-1.5 flex-shrink-0 h-1.5 w-1.5 rounded-full bg-stone-800" />
                          )}
                          <div className={!n.read ? "" : "pl-3.5"}>
                            <p
                              className={`text-stone-700 leading-snug ${!n.read ? "font-medium" : ""}`}
                            >
                              {n.message}
                            </p>
                            <p className="text-stone-400 text-xs mt-0.5">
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
              <Avatar className="w-11 h-11 border-2 border-stone-300 hover:border-stone-500 transition-colors duration-200">
                <AvatarImage src={"davy"} alt={"davy"} />
                <AvatarFallback className="bg-stone-700 text-white text-xs font-semibold">
                  {"davy"
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </button>

            {showProfile && (
              <div className="absolute right-0 mt-2 w-56 rounded-lg border border-stone-200 bg-white shadow-xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-stone-100 bg-stone-50">
                  <p className="text-sm font-semibold text-stone-900">
                    {userName}
                  </p>
                  <p className="text-xs text-stone-400 mt-0.5 truncate">
                    {userEmail}
                  </p>
                </div>
                <ul className="py-1">
                  {[
                    { label: "Profile" },
                    { label: "Settings" },
                    { label: "Logout", danger: true },
                  ].map(({ label, danger }) => (
                    <li key={label}>
                      <button
                        className={`w-full text-left px-4 py-2 text-sm transition-colors duration-150 ${
                          danger
                            ? "text-red-500 hover:bg-red-50 hover:text-red-600"
                            : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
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
            variant="outline"
            size="sm"
            className="
              flex items-center gap-1.5 text-sm font-medium rounded-lg px-3.5 py-2
              select-none antialiased cursor-pointer
              text-stone-50 border border-stone-900
              bg-gradient-to-b from-stone-600 to-stone-800
              shadow-[0_1px_0_rgba(255,255,255,0.12)_inset,0_-2px_0_rgba(0,0,0,0.3)_inset,0_2px_4px_rgba(0,0,0,0.2)]
              hover:from-stone-500 hover:to-stone-700
              hover:shadow-[0_1px_0_rgba(255,255,255,0.15)_inset,0_-2px_0_rgba(0,0,0,0.3)_inset,0_3px_6px_rgba(0,0,0,0.25)]
              active:from-stone-800 active:to-stone-900
              active:shadow-[0_1px_0_rgba(255,255,255,0.08)_inset,0_-1px_0_rgba(0,0,0,0.2)_inset]
              active:translate-y-px
              transition-all duration-150 ease-in-out
            "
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
