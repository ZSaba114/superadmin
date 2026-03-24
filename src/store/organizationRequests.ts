import apiClient from "./apiClient";

export interface Organization {
  _id: string;
  name: string;
  type: string;
  subscriptionPlan: string;
  address: string;
  city: string;
  country: string;
  timezone: string;
  currency: string;
  phoneNumber: string;
  email: string;
  status: string;
  logo?: string;
  createdBy: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Property {
  _id: string;
  name: string;
  type: string;
  address: string;
  city: string;
  country: string;
  timezone: string;
  currency: string;
  phoneNumber: string;
  email: string;
  status: string;
  organization: string;
  createdBy: string;
  website?: string;
  starRating?: number;
  taxNumber?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      role: string;
      status: string;
    };
    organization: {
      id: string;
      name: string;
      type: string;
      status: string;
      subscriptionPlan: string;
    };
    property: {
      id: string;
      name: string;
      type: string;
      status: string;
      organization: string;
    };
  };
}

export interface OrganizationsResponse {
  success: boolean;
  data: {
    organizations: Organization[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalOrganizations: number;
      limit: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
  };
}

export interface GetOrganizationsParams {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

// Approve request and create organization, property, and user
export const approveRequest = async (requestId: string, notes?: string) => {
  try {
    const response = await apiClient.post(
      `/api/organizations/approve/${requestId}`,
      {
        notes: notes || "",
      },
    );
    return response.data as ApprovalResponse;
  } catch (err: any) {
    console.log(
      "Error approving request:",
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

// Get all organizations
export const getOrganizations = async (params: GetOrganizationsParams = {}) => {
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

    if (status && status !== "all") {
      queryParams.append("status", status);
    }

    if (search) {
      queryParams.append("search", search);
    }

    const response = await apiClient.get(
      `/api/organizations?${queryParams.toString()}`,
    );
    return response.data as OrganizationsResponse;
  } catch (err: any) {
    console.log(
      "Error fetching organizations:",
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
