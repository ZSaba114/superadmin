export interface Notification {
  _id: string;
  title: string;
  text: string;
  type: string;
  priority: string;
  status: string;
  userConcerned: string;
  organizationId?: string;
  referenceId?: string;
  referenceType?: string;
  extraData: any;
  actions: any[];
  channels: string[];
  deliveryStatus: any;
  createdAt: string;
  updatedAt: string;
  category?: string; // Add category for UI purposes
  message?: string; // Add message alias for text
}

export enum NotificationStatus {
  UNREAD = "unread",
  READ = "read",
}

export enum NotificationType {
  SYSTEM = "system",
  USER_MANAGEMENT = "user_management",
  ORGANIZATION_REQUEST = "organization_request",
  SUBSCRIPTION = "subscription",
  BOOKING = "booking",
  SECURITY = "security",
  GENERAL = "general",
}

export enum NotificationCategory {
  INFO = "info",
  SUCCESS = "success",
  WARNING = "warning",
  ERROR = "error",
}

export enum NotificationPriority {
  LOW = "low",
  MEDIUM = "medium",
  NORMAL = "normal",
  HIGH = "high",
  URGENT = "urgent",
}

export enum NotificationChannel {
  IN_APP = "in_app",
  EMAIL = "email",
  SMS = "sms",
}
