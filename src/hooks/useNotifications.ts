import { useNotifications } from '../contexts/NotificationContext';

// Re-export the hook from context for consistency with guide structure
export { useNotifications };

// Additional utility hooks for notifications
export const useUnreadCount = () => {
  const { unreadCount, refreshUnreadCount } = useNotifications();
  return { unreadCount, refreshUnreadCount };
};

export const useNotificationActions = () => {
  const { markAsRead, markMultipleAsRead, markAllAsRead, deleteNotification } = useNotifications();
  return { markAsRead, markMultipleAsRead, markAllAsRead, deleteNotification };
};

export const useNotificationList = () => {
  const { notifications, loading, fetchNotifications } = useNotifications();
  return { notifications, loading, fetchNotifications };
};
