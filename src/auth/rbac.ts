// Role-based access control constants and utilities
export type UserRole = "super_admin" | "hosting_admin" | "service_provider" | "hostel_staff" | "guest";

export const ROLE_HIERARCHY: Record<UserRole, number> = {
  guest: 0,
  hostel_staff: 1,
  service_provider: 2,
  hosting_admin: 3,
  super_admin: 4,
};

export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  guest: [
    "view:profile",
    "view:own_bookings",
    "create:booking",
    "update:own_profile",
  ],
  hostel_staff: [
    "view:profile",
    "view:own_bookings",
    "create:booking",
    "update:own_profile",
    "view:bookings",
    "manage:check_in",
    "manage:check_out",
    "view:guest_info",
  ],
  service_provider: [
    "view:profile",
    "view:own_bookings",
    "create:booking",
    "update:own_profile",
    "view:bookings",
    "manage:services",
    "view:service_reports",
  ],
  hosting_admin: [
    "view:profile",
    "view:own_bookings",
    "create:booking",
    "update:own_profile",
    "view:bookings",
    "manage:bookings",
    "manage:users",
    "view:reports",
    "manage:settings",
    "view:analytics",
  ],
  super_admin: [
    "*", // All permissions
  ],
};

export const ROLE_DISPLAY_NAMES: Record<UserRole, string> = {
  guest: "Guest",
  hostel_staff: "Hostel Staff",
  service_provider: "Service Provider",
  hosting_admin: "Hosting Admin",
  super_admin: "Super Admin",
};

export const hasPermission = (userRole: UserRole, permission: string): boolean => {
  if (userRole === "super_admin") return true; // Super admin has all permissions
  
  const permissions = ROLE_PERMISSIONS[userRole];
  return permissions.includes("*") || permissions.includes(permission);
};

export const canAccessRole = (userRole: UserRole, requiredRole: UserRole): boolean => {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
};

export const getAccessibleRoles = (userRole: UserRole): UserRole[] => {
  const userLevel = ROLE_HIERARCHY[userRole];
  return Object.entries(ROLE_HIERARCHY)
    .filter(([_, level]) => level <= userLevel)
    .map(([role]) => role as UserRole);
};
