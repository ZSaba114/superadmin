import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export const initializeSocket = (token: string) => {
  if (socket) return socket;

  const backendUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

  socket = io(backendUrl, {
    auth: {
      token,
    },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
  });

  socket.on("connect", () => {
    console.log("✅ Socket.IO connected");
  });

  socket.on("disconnect", (reason) => {
    console.log("❌ Socket.IO disconnected:", reason);
  });

  socket.on("error", (error) => {
    console.error("Socket.IO error:", error);
  });

  // Store socket in window for global access if needed
  (window as any).socket = socket;

  return socket;
};

export const joinOrganization = (organizationId: string) => {
  if (socket) {
    socket.emit("join-organization", organizationId);
  }
};

export const leaveOrganization = (organizationId: string) => {
  if (socket) {
    socket.emit("leave-organization", organizationId);
  }
};

export const joinReference = (referenceType: string, referenceId: string) => {
  if (socket) {
    socket.emit("join-reference", referenceType, referenceId);
  }
};

export const leaveReference = (referenceType: string, referenceId: string) => {
  if (socket) {
    socket.emit("leave-reference", referenceType, referenceId);
  }
};

export const markNotificationRead = (notificationId: string) => {
  if (socket) {
    socket.emit("mark-notification-read", notificationId);
  }
};

export const markAllNotificationsRead = () => {
  if (socket) {
    socket.emit("mark-all-read");
  }
};

export const getSocket = (): Socket | null => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// Type definitions for socket events
export interface NotificationEvent {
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

export interface UnreadCountEvent {
  count: number;
}
