import apiClient from "./apiClient";

// Get dashboard overview statistics
export const getDashboardOverview = async () => {
  try {
    const response = await apiClient.get("/api/stats/overview");
    return response.data;
  } catch (error) {
    console.error("Error fetching dashboard overview:", error);
    throw error;
  }
};

// Get user statistics
export const getUserStats = async () => {
  try {
    const response = await apiClient.get("/api/stats/users");
    return response.data;
  } catch (error) {
    console.error("Error fetching user stats:", error);
    throw error;
  }
};

// Get organization statistics
export const getOrganizationStats = async () => {
  try {
    const response = await apiClient.get("/api/stats/organizations");
    return response.data;
  } catch (error) {
    console.error("Error fetching organization stats:", error);
    throw error;
  }
};

// Get request statistics
export const getRequestStats = async () => {
  try {
    const response = await apiClient.get("/api/stats/requests");
    return response.data;
  } catch (error) {
    console.error("Error fetching request stats:", error);
    throw error;
  }
};

// Get geographic distribution statistics
export const getGeographicStats = async () => {
  try {
    const response = await apiClient.get("/api/stats/geographic");
    return response.data;
  } catch (error) {
    console.error("Error fetching geographic stats:", error);
    throw error;
  }
};

// Get all statistics in parallel
export const getAllStats = async () => {
  try {
    const [overview, userStats, orgStats, requestStats, geographicStats] =
      await Promise.all([
        getDashboardOverview(),
        getUserStats(),
        getOrganizationStats(),
        getRequestStats(),
        getGeographicStats(),
      ]);

    return {
      overview: overview.data,
      users: userStats.data,
      organizations: orgStats.data,
      requests: requestStats.data,
      geographic: geographicStats.data,
    };
  } catch (error) {
    console.error("Error fetching all stats:", error);
    throw error;
  }
};
