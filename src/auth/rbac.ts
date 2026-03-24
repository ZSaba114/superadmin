// Role-based access control constants and utilities - Super Admin Only
export type UserRole =
  | "super_admin"
  | "hosting_admin"
  | "service_provider"
  | "hostel_staff"
  | "guest";

export const ROLE_HIERARCHY: Record<UserRole, number> = {
  guest: 0,
  hostel_staff: 1,
  service_provider: 2,
  hosting_admin: 3,
  super_admin: 4,
};

export const ROLE_DISPLAY_NAMES: Record<UserRole, string> = {
  guest: "Guest",
  hostel_staff: "Hostel Staff",
  service_provider: "Service Provider",
  hosting_admin: "Hosting Admin",
  super_admin: "Super Admin",
};

// Simplified for super admin frontend - super admin has all permissions
export const hasPermission = (
  _userRole: UserRole,
  _permission: string,
): boolean => {
  return true; // Super admin frontend only allows super admins who have all permissions
};

export const canAccessRole = (
  userRole: UserRole,
  requiredRole: UserRole,
): boolean => {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
};

export const getAccessibleRoles = (userRole: UserRole): UserRole[] => {
  const userLevel = ROLE_HIERARCHY[userRole];
  return Object.entries(ROLE_HIERARCHY)
    .filter(([_, level]) => level <= userLevel)
    .map(([role]) => role as UserRole);
};
