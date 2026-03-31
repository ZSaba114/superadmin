import { NavLink, useLocation } from "react-router-dom";

import { useState } from "react";

import { cn } from "@/lib/utils";

import {
  LayoutDashboard,
  User,
  Table,
  Bell,
  CreditCard,
  X,
  LogOut,
  ChevronDown,
  Users,
  FileText,
  Archive,
  Settings,
  LucideProps,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { logout } from "@/store/authRequests";

import type { ForwardRefExoticComponent, RefAttributes } from "react";

const LOGO_URL = import.meta.env.VITE_LOGO_URL;

interface NavItem {
  title: string;

  href: string;

  icon: ForwardRefExoticComponent<
    Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>
  >;

  hasSubmenu?: boolean;

  submenu?: NavItem[];
}

const navItems: NavItem[] = [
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
    title: "Users",

    href: "/users",

    icon: Users,
  },

  {
    title: "Organisation Requests",

    href: "/organisation-requests",

    icon: FileText,
  },

  {
    title: "Archive",

    href: "#",

    icon: Archive,

    hasSubmenu: true,

    submenu: [
      {
        title: "Users",

        href: "/archive/users",

        icon: Users,
      },
    ],
  },
  /*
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
  */
  {
    title: "Settings",

    href: "/settings",

    icon: Settings,
  },
];

const authItems: NavItem[] = [
  {
    title: "Log out",

    href: "/auth/sign-in",

    icon: LogOut,
  },
];

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const location = useLocation();

  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const [activeParent, setActiveParent] = useState<string | null>(null);

  // Helper function to check if a route is active
  const isRouteActive = (
    href: string,
    pathname: string = location.pathname,
  ) => {
    if (href === "/") return pathname === "/";
    if (href === "/settings") return pathname === "/settings";
    if (href === "/users")
      return (
        pathname.startsWith("/users") && !pathname.startsWith("/archive/users")
      );
    if (href === "/organisation-requests")
      return pathname.startsWith("/organisation-requests");
    if (href === "/archive/users") return pathname.startsWith("/archive/users");
    return pathname === href;
  };

  const toggleSubmenu = (title: string) => {
    setActiveParent(title);

    const newExpanded = new Set(expandedItems);

    if (newExpanded.has(title)) {
      newExpanded.delete(title);

      setActiveParent(null);
    } else {
      newExpanded.add(title);
    }

    setExpandedItems(newExpanded);
  };

  const handleParentClick = (title: string) => {
    setActiveParent(title);
  };

  const handleLogout = async () => {
    try {
      await logout();

      window.location.href = `${import.meta.env.VITE_BASE_PATH || ""}/auth/sign-in`;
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

          const isActive = item.href ? isRouteActive(item.href) : false;

          const isExpanded = expandedItems.has(item.title);

          const isParentActive = activeParent === item.title;

          if (item.hasSubmenu && item.submenu) {
            return (
              <div key={item.title}>
                <div
                  className={cn(
                    "flex items-center text-sm font-medium rounded-lg cursor-pointer font-body",

                    isParentActive
                      ? "px-3 py-2 shadow-sm hover:shadow-md bg-primary hover:bg-primary-600 relative bg-gradient-to-b from-primary to-primary-600 border border-primary-900 text-primary-foreground hover:bg-gradient-to-b hover:from-primary-600 hover:to-primary-600 hover:border-primary-900 after:absolute after:inset-0 after:rounded-[inherit] after:box-shadow after:shadow-[inset_0_1px_0px_rgba(255,255,255,0.25),inset_0_-2px_0px_rgba(0,0,0,0.35)] after:pointer-events-none duration-300 ease-in align-middle select-none antialiased"
                      : "px-3 py-2 text-muted-foreground hover:bg-muted transition-colors duration-200 border border-transparent",
                  )}
                  onClick={() => {
                    handleParentClick(item.title);

                    toggleSubmenu(item.title);
                  }}
                >
                  <Icon className="mr-3 w-4 h-4" />

                  {item.title}

                  <ChevronDown
                    className={cn(
                      "ml-auto w-4 h-4 transition-transform duration-200",

                      isExpanded && "rotate-180",
                    )}
                  />
                </div>

                {isExpanded && (
                  <div className="ml-4 mt-1 space-y-1">
                    {item.submenu.map((subItem) => {
                      const SubIcon = subItem.icon;

                      const isSubActive = isRouteActive(subItem.href);

                      return (
                        <NavLink
                          key={subItem.href}
                          to={subItem.href}
                          onClick={() => setActiveParent(null)}
                        >
                          <div
                            className={cn(
                              "flex items-center text-sm font-medium rounded-lg cursor-pointer font-body px-3 py-2 text-muted-foreground hover:bg-muted transition-colors duration-200 border border-transparent",

                              isSubActive &&
                                "px-3 py-2 shadow-sm hover:shadow-md bg-primary hover:bg-primary-600 relative bg-gradient-to-b from-primary to-primary-600 border border-primary-900 text-primary-foreground hover:bg-gradient-to-b hover:from-primary-600 hover:to-primary-600 hover:border-primary-900 after:absolute after:inset-0 after:rounded-[inherit] after:box-shadow after:shadow-[inset_0_1px_0px_rgba(255,255,255,0.25),inset_0_-2px_0px_rgba(0,0,0,0.35)] after:pointer-events-none duration-300 ease-in align-middle select-none antialiased",
                            )}
                          >
                            <SubIcon className="mr-3 w-4 h-4" />

                            {subItem.title}
                          </div>
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return (
            <NavLink
              key={item.href}
              to={item.href || "#"}
              onClick={() => setActiveParent(null)}
            >
              <div
                className={cn(
                  "flex items-center text-sm font-medium rounded-lg cursor-pointer font-body",

                  isActive && !activeParent
                    ? "px-3 py-2 shadow-sm hover:shadow-md bg-primary hover:bg-primary-600 relative bg-gradient-to-b from-primary to-primary-600 border border-primary-900 text-primary-foreground hover:bg-gradient-to-b hover:from-primary-600 hover:to-primary-600 hover:border-primary-900 after:absolute after:inset-0 after:rounded-[inherit] after:box-shadow after:shadow-[inset_0_1px_0px_rgba(255,255,255,0.25),inset_0_-2px_0px_rgba(0,0,0,0.35)] after:pointer-events-none duration-300 ease-in align-middle select-none antialiased"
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
