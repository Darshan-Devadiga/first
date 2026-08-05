import api from "../api/axios";
import { publicApi } from "../api/axios";

// Check user status
export const checkUserStatus = async (username) => {
  try {
    const response = await publicApi.get(`/api/public/check-user/${username}`);
    return response.data;
  } catch (error) {
    console.error("Error checking user status:", error);
    return "Error checking user: " + (error.response?.data?.message || error.message);
  }
};

// Activate user
export const activateUser = async (username) => {
  try {
    const response = await publicApi.post(`/api/public/activate-user/${username}`);
    return response.data;
  } catch (error) {
    console.error("Error activating user:", error);
    return "Error activating user: " + (error.response?.data?.message || error.message);
  }
};

// List all users
export const listAllUsers = async () => {
  try {
    const response = await publicApi.get(`/api/public/list-users`);
    return response.data;
  } catch (error) {
    console.error("Error listing users:", error);
    return "Error listing users: " + (error.response?.data?.message || error.message);
  }
};
