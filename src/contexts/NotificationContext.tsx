import React, {
  createContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import {
  getSocket,
  NotificationEvent,
  UnreadCountEvent,
} from "../utils/socketClient";
import { notificationsApi } from "../store/notificationRequests";

// Types
interface Notification {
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
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  fetchNotifications: (page?: number, limit?: number) => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markMultipleAsRead: (notificationIds: string[]) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  refreshUnreadCount: () => Promise<void>;
}

// Create context
export const NotificationContext = createContext<
  NotificationContextType | undefined
>(undefined);

// Provider component
interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Fetch notifications from server
  const fetchNotifications = useCallback(async (page = 1, limit = 20) => {
    try {
      setLoading(true);
      const response = await notificationsApi.fetchNotifications(page, limit);

      if (response.success) {
        setNotifications(response.data.notifications);
        setUnreadCount(response.data.unreadCount);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Refresh unread count only
  const refreshUnreadCount = useCallback(async () => {
    try {
      const response = await notificationsApi.refreshUnreadCount();

      if (response.success) {
        setUnreadCount(response.data.count);
      }
    } catch (error) {
      console.error("Error fetching unread count:", error);
    }
  }, []);

  // Mark notification as read
  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      await notificationsApi.markAsRead(notificationId);

      // Update local state
      setNotifications((prev) =>
        prev.map((notif) =>
          notif._id === notificationId ? { ...notif, status: "read" } : notif,
        ),
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  }, []);

  // Mark multiple as read
  const markMultipleAsRead = useCallback(
    async (notificationIds: string[]) => {
      try {
        await notificationsApi.markMultipleAsRead(notificationIds);

        setNotifications((prev) =>
          prev.map((notif) =>
            notificationIds.includes(notif._id)
              ? { ...notif, status: "read" }
              : notif,
          ),
        );

        const markedCount = notificationIds.filter(
          (id) => notifications.find((n) => n._id === id)?.status === "unread",
        ).length;

        setUnreadCount((prev) => Math.max(0, prev - markedCount));
      } catch (error) {
        console.error("Error marking multiple as read:", error);
      }
    },
    [notifications],
  );

  // Mark all as read
  const markAllAsRead = useCallback(async () => {
    try {
      await notificationsApi.markAllAsRead();

      setNotifications((prev) =>
        prev.map((notif) => ({ ...notif, status: "read" })),
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  }, []);

  // Delete notification
  const deleteNotification = useCallback(
    async (notificationId: string) => {
      try {
        await notificationsApi.deleteNotification(notificationId);

        const deletedNotification = notifications.find(
          (n) => n._id === notificationId,
        );
        setNotifications((prev) =>
          prev.filter((notif) => notif._id !== notificationId),
        );

        if (deletedNotification?.status === "unread") {
          setUnreadCount((prev) => Math.max(0, prev - 1));
        }
      } catch (error) {
        console.error("Error deleting notification:", error);
      }
    },
    [notifications],
  );

  // Listen for real-time notifications
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    // Listen for new notifications in user's personal room
    const handleNewNotification = (notification: NotificationEvent) => {
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
    };

    // Listen for unread count updates
    const handleUnreadCountUpdate = (data: UnreadCountEvent) => {
      setUnreadCount(data.count);
    };

    socket.on("new-notification", handleNewNotification);
    socket.on("unread-count-updated", handleUnreadCountUpdate);

    return () => {
      socket.off("new-notification", handleNewNotification);
      socket.off("unread-count-updated", handleUnreadCountUpdate);
    };
  }, []);

  // Fetch initial notifications
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const value: NotificationContextType = {
    notifications,
    unreadCount,
    loading,
    fetchNotifications,
    markAsRead,
    markMultipleAsRead,
    markAllAsRead,
    deleteNotification,
    refreshUnreadCount,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

// Hook to use notification context
export const useNotifications = (): NotificationContextType => {
  const context = React.useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotifications must be used within NotificationProvider",
    );
  }
  return context;
};
