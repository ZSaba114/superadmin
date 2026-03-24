import apiClient from "./apiClient";
import { format } from "date-fns";

export interface AdminRequest {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  secondEmail?: string;
  phone: string;
  secondPhone?: string;
  taxNumber: string;
  companyName: string;
  country: string;
  city: string;
  address: string;
  postalCode: string;
  website?: string;
  businessType?: string;
  stars?: number;
  logo?: string;
  completedSteps: {
    personal: boolean;
    business: boolean;
    additional: boolean;
  };
  status: "in_progress" | "accepted" | "refused" | "blocked";
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminRequestsResponse {
  success: boolean;
  data: {
    requests: AdminRequest[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalRequests: number;
      limit: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
  };
}

export interface GetRequestsParams {
  page?: number;
  limit?: number;
  status?: "in_progress" | "accepted" | "refused" | "blocked";
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export const getAdminRequests = async (params: GetRequestsParams = {}) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      search,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = params;

    const queryParams = new URLSearchParams();
    queryParams.append("page", page.toString());
    queryParams.append("limit", limit.toString());
    queryParams.append("sortBy", sortBy);
    queryParams.append("sortOrder", sortOrder);

    if (status) {
      queryParams.append("status", status);
    }

    if (search) {
      queryParams.append("search", search);
    }

    const response = await apiClient.get(
      `/api/request/admin?${queryParams.toString()}`,
    );
    return response.data as AdminRequestsResponse;
  } catch (err: any) {
    console.log(
      "Error fetching admin requests:",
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

export const getRequestById = async (requestId: string) => {
  try {
    const response = await apiClient.get(`/api/request/admin/${requestId}`);
    return response.data;
  } catch (err: any) {
    console.log(
      "Error fetching request by ID:",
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

export const updateRequestStatus = async (
  requestId: string,
  status: "in progress" | "accepted" | "refused" | "blocked",
  notes?: string,
) => {
  try {
    console.log(
      ` UPDATING REQUEST STATUS - ID: ${requestId}, Status: ${status}`,
    );

    const response = await apiClient.put(
      `/api/request/admin/${requestId}/status`,
      {
        status,
        notes: notes || "",
      },
    );

    console.log(
      ` REQUEST STATUS UPDATED SUCCESSFULLY - ID: ${requestId}, New Status: ${status}`,
    );
    return response.data;
  } catch (err: any) {
    console.log(
      "Error updating request status:",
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

// Helper function to transform request data for the frontend table
export const transformRequestForTable = (request: AdminRequest) => {
  return {
    id: request._id,
    name: `${request.firstName} ${request.lastName}`,
    email: request.email,
    organisation: request.companyName,
    country: request.country,
    status: mapBackendStatusToFrontend(request.status),
    requestedAt: format(new Date(request.createdAt), "MMM dd, yyyy"),
    avatar: request.logo || "",
    originalRequest: request,
  };
};

// Helper function to map backend status to frontend status
const mapBackendStatusToFrontend = (
  backendStatus: string,
): "pending" | "approved" | "rejected" | "blocked" => {
  switch (backendStatus) {
    case "in_progress":
      return "pending";
    case "accepted":
      return "approved";
    case "refused":
      return "rejected";
    case "blocked":
      return "blocked";
    default:
      return "pending";
  }
};
