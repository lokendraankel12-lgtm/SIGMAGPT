export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export const getAuthHeaders = (extraHeaders = {}) => {
  const token = localStorage.getItem("sigmaToken");
  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extraHeaders,
  };
};