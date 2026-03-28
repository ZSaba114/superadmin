import apiClient from "./apiClient";
import { format } from "date-fns";

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  address?: string;
  dateOfBirth?: string;
  profilePhotoUrl?: string;
  role:
    | "super_admin"
    | "hosting_admin"
    | "service_provider"
    | "hostel_staff"
    | "guest";
  status:
    | "pending_verification"
    | "pending_invitation"
    | "pending_approval"
    | "email_verified"
    | "active"
    | "rejected"
    | "suspended"
    | "archived";
  lastLogin: string;
  isVerified: boolean;
  isPhoneVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UsersResponse {
  success: boolean;
  message?: string;
  data: {
    users: User[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalUsers: number;
      limit: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
  };
}

export interface GetUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export const getUserAccount = async () => {
  try {
    const response = await apiClient.get("/api/users/account");
    return response.data;
  } catch (err: any) {
    console.log("error", err.response?.data || err.message || err);
    throw err;
  }
};

export const updateUserAccount = async (userData: {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  address?: string;
  dateOfBirth?: string;
}) => {
  try {
    const response = await apiClient.put("/api/users/account", userData);
    return response.data;
  } catch (err: any) {
    console.log("error", err.response?.data || err.message || err);
    throw err;
  }
};

export const uploadProfilePicture = async (file: File) => {
  const formData = new FormData();
  formData.append("profilePicture", file);

  try {
    const response = await apiClient.post(
      "/api/users/upload-profile",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return response.data;
  } catch (error: any) {
    console.error("Profile picture upload error:", error);
    throw error;
  }
};

export const uploadUserProfilePicture = async (
  targetUserId: string,
  file: File,
) => {
  const formData = new FormData();
  formData.append("profilePicture", file);

  try {
    const response = await apiClient.post(
      `/api/users/${targetUserId}/upload-profile`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return response.data;
  } catch (error: any) {
    console.error("Admin profile picture upload error:", error);
    throw error;
  }
};

export const deleteProfilePicture = async () => {
  try {
    const response = await apiClient.delete("/api/users/profile-picture");
    return response.data;
  } catch (err: any) {
    console.log("error", err.response?.data || err.message || err);
    throw err;
  }
};

export const sendPhoneVerificationCode = async () => {
  try {
    const response = await apiClient.post("/api/users/send-phone-verification");
    return response.data;
  } catch (err: any) {
    console.log("error", err.response?.data || err.message || err);
    throw err;
  }
};

export const verifyPhoneNumber = async (verificationCode: string) => {
  try {
    const response = await apiClient.post("/api/users/verify-phone", {
      verificationCode,
    });
    return response.data;
  } catch (err: any) {
    console.log("error", err.response?.data || err.message || err);
    throw err;
  }
};

export const getAllUsers = async (params: GetUsersParams = {}) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      role,
      status,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = params;

    const queryParams = new URLSearchParams();
    queryParams.append("page", page.toString());
    queryParams.append("limit", limit.toString());
    queryParams.append("sortBy", sortBy);
    queryParams.append("sortOrder", sortOrder);

    if (search) {
      queryParams.append("search", search);
    }

    if (role) {
      queryParams.append("role", role);
    }

    if (status) {
      queryParams.append("status", status);
    }

    const response = await apiClient.get(
      `/api/users/all?${queryParams.toString()}`,
    );
    return response.data as UsersResponse;
  } catch (err: any) {
    console.log(
      "Error fetching users:",
      err.response?.data || err.message || err,
    );

    // Handle specific auth errors
    if (err.response?.status === 401) {
      throw new Error("Authentication required - please log in again");
    }
    if (err.response?.status === 403) {
      throw new Error("Access denied - super admin privileges required");
    }

    throw err;
  }
};

export const updateUserStatus = async (userId: string, status: string) => {
  try {
    const response = await apiClient.put(`/api/users/${userId}/status`, {
      status,
    });
    return response.data;
  } catch (err: any) {
    console.log(
      "Error updating user status:",
      err.response?.data || err.message || err,
    );

    // Handle specific auth errors
    if (err.response?.status === 401) {
      throw new Error("Authentication required - please log in again");
    }
    if (err.response?.status === 403) {
      throw new Error("Access denied - super admin privileges required");
    }

    throw err;
  }
};

export const updateUserById = async (
  userId: string,
  userData: {
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
    address?: string;
    dateOfBirth?: string;
    role?: string;
  },
) => {
  try {
    const response = await apiClient.put(`/api/users/${userId}`, userData);
    return response.data;
  } catch (err: any) {
    console.log(
      "Error updating user:",
      err.response?.data || err.message || err,
    );

    // Handle specific auth errors
    if (err.response?.status === 401) {
      throw new Error("Authentication required - please log in again");
    }
    if (err.response?.status === 403) {
      throw new Error("Access denied - super admin privileges required");
    }

    throw err;
  }
};

export const createUser = async (userData: {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  address?: string;
  dateOfBirth?: string;
  role: string;
  password: string;
}) => {
  try {
    const response = await apiClient.post("/api/users/create", userData);
    return response.data;
  } catch (err: any) {
    console.log(
      "Error creating user:",
      err.response?.data || err.message || err,
    );

    // Handle specific auth errors
    if (err.response?.status === 401) {
      throw new Error("Authentication required - please log in again");
    }
    if (err.response?.status === 403) {
      throw new Error("Access denied - super admin privileges required");
    }

    throw err;
  }
};

// Helper function to transform user data for the frontend table
export const transformUserForTable = (user: User) => {
  return {
    id: user._id,
    name: `${user.firstName} ${user.lastName}`,
    email: user.email,
    role: user.role,
    status: mapBackendStatusToFrontend(user.status),
    lastLogin: format(new Date(user.lastLogin), "MMM dd, yyyy"),
    createdAt: format(new Date(user.createdAt), "MMM dd, yyyy"),
    avatar: user.profilePhotoUrl || "",
    phoneNumber: user.phoneNumber || "",
    address: user.address || "",
    dateOfBirth: user.dateOfBirth
      ? format(new Date(user.dateOfBirth), "MMM dd, yyyy")
      : "",
    isVerified: user.isVerified,
    isPhoneVerified: user.isPhoneVerified,
    originalUser: user,
  };
};

// Helper function to map backend status to frontend status
const mapBackendStatusToFrontend = (
  backendStatus: string,
):
  | "pending_verification"
  | "pending_invitation"
  | "pending"
  | "email_verified"
  | "active"
  | "deactivated"
  | "rejected"
  | "suspended"
  | "archived" => {
  switch (backendStatus) {
    case "pending_verification":
      return "pending_verification";
    case "pending_invitation":
      return "pending_invitation";
    case "pending_approval":
      return "pending";
    case "email_verified":
      return "email_verified";
    case "active":
      return "active";
    case "deactivated":
      return "deactivated";
    case "rejected":
      return "rejected";
    case "suspended":
      return "suspended";
    case "archived":
      return "archived";
    default:
      return "pending";
  }
};
