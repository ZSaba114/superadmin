import apiClient from "./apiClient";

export const notificationsApi = {
  // Fetch notifications from server
  fetchNotifications: async (page = 1, limit = 20) => {
    try {
      const response = await apiClient.get(
        "/api/notifications/user-notifications",
        {
          params: { page, limit },
        },
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching notifications:", error);
      throw error;
    }
  },

  // Alias for fetchNotifications to match existing usage
  getNotifications: async (params?: { page?: number; limit?: number }) => {
    return notificationsApi.fetchNotifications(params?.page, params?.limit);
  },

  // Refresh unread count only
  refreshUnreadCount: async () => {
    try {
      const response = await apiClient.get("/api/notifications/unread-count");
      return response.data;
    } catch (error) {
      console.error("Error fetching unread count:", error);
      throw error;
    }
  },

  // Alias for refreshUnreadCount to match existing usage
  getUnreadCount: async () => {
    return notificationsApi.refreshUnreadCount();
  },

  // Get notification preferences
  getPreferences: async () => {
    try {
      const response = await apiClient.get("/api/notifications/preferences");
      return response.data;
    } catch (error) {
      console.error("Error fetching notification preferences:", error);
      throw error;
    }
  },

  // Update notification preferences
  updatePreferences: async (preferences: any) => {
    try {
      const response = await apiClient.put("/api/notifications/preferences", {
        preferences,
      });
      return response.data;
    } catch (error) {
      console.error("Error updating notification preferences:", error);
      throw error;
    }
  },

  // Mark notification as read
  markAsRead: async (notificationId: string) => {
    try {
      const response = await apiClient.put(
        `/api/notifications/${notificationId}/read`,
      );
      return response.data;
    } catch (error) {
      console.error("Error marking notification as read:", error);
      throw error;
    }
  },

  // Mark multiple as read
  markMultipleAsRead: async (notificationIds: string[]) => {
    try {
      const response = await apiClient.put("/api/notifications/read-multiple", {
        notificationIds,
      });
      return response.data;
    } catch (error) {
      console.error("Error marking multiple as read:", error);
      throw error;
    }
  },

  // Mark all as read
  markAllAsRead: async () => {
    try {
      const response = await apiClient.put("/api/notifications/read-all");
      return response.data;
    } catch (error) {
      console.error("Error marking all as read:", error);
      throw error;
    }
  },

  // Delete notification
  deleteNotification: async (notificationId: string) => {
    try {
      const response = await apiClient.delete(
        `/api/notifications/${notificationId}`,
      );
      return response.data;
    } catch (error) {
      console.error("Error deleting notification:", error);
      throw error;
    }
  },
};
