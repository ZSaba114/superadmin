import apiClient from "./apiClient";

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
