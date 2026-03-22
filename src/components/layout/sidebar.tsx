import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  User,
  Table,
  Bell,
  CreditCard,
  BookOpen,
  LogIn,
  UserPlus,
  X,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { logout } from "@/store/authRequests";

const LOGO_URL = import.meta.env.VITE_LOGO_URL;

const navItems = [
  {
    title: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Profile",
    href: "/profile",
    icon: User,
  },
  {
    title: "Tables",
    href: "/tables",
    icon: Table,
  },
  {
    title: "Notifications",
    href: "/notifications",
    icon: Bell,
  },
  {
    title: "Subscriptions",
    href: "/subscriptions",
    icon: CreditCard,
  },
];

const authItems = [
  {
    title: "Log out",
    href: "/auth/sign-in",
    icon: LogOut,
  },
];

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      window.location.href = "/auth/sign-in";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <aside className="w-60 bg-card lg:bg-transparent flex flex-col relative z-10 h-full border-r border-border lg:border-0">
      {/* Brand Header */}
      <div className="relative z-10">
        {/* Close button for mobile */}
        {onClose && (
          <div className="flex justify-end mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="lg:hidden p-1 text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        )}
        <div className="flex justify-center">
          <div className="max-w-md">
            <img
              src={LOGO_URL}
              alt="GuestClic Logo"
              className="mx-auto object-contain"
              style={{ height: "75px", width: "auto", maxWidth: "100%" }}
            />
            <h1 className="text-lg font-semibold text-foreground font-display text-center">
              GuestClic Dashboard
            </h1>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 relative z-10">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.href;

          return (
            <NavLink key={item.href} to={item.href}>
              <div
                className={cn(
                  "flex items-center text-sm font-medium rounded-lg cursor-pointer font-body",
                  isActive
                    ? "px-3 py-2 shadow-sm hover:shadow-md bg-primary hover:bg-primary-600 relative bg-gradient-to-b from-primary to-primary-600 border border-primary-900 text-primary-foreground hover:bg-gradient-to-b hover:from-primary-600 hover:to-primary-600 hover:border-primary-900 after:absolute after:inset-0 after:rounded-[inherit] after:box-shadow after:shadow-[inset_0_1px_0px_rgba(255,255,255,0.25),inset_0_-2px_0px_rgba(0,0,0,0.35)] after:pointer-events-none duration-300 ease-in align-middle select-none text-center antialiased"
                    : "px-3 py-2 text-muted-foreground hover:bg-muted transition-colors duration-200 border border-transparent",
                )}
              >
                <Icon className="mr-3 w-4 h-4" />
                {item.title}
              </div>
            </NavLink>
          );
        })}

        {/* Auth Section */}
        <div className="pt-4 border-t border-border mt-4">
          {authItems.map((item) => {
            const Icon = item.icon;

            return (
              <Button
                key={item.href}
                variant="ghost"
                className="flex items-center text-sm font-medium rounded-lg cursor-pointer px-3 py-2 text-muted-foreground hover:bg-muted transition-colors duration-200 border border-transparent font-body"
                onClick={item.title === "Log out" ? handleLogout : undefined}
              >
                <Icon className="mr-3 w-4 h-4" />
                {item.title}
              </Button>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}
