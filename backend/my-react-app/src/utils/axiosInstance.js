// client/src/utils/axiosInstance.js

import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:5000/api', // Your backend API base URL
  withCredentials: true, // Crucial for sending HTTP-only cookies (refresh token)
});

// Request Interceptor: Attach access token to outgoing requests
axiosInstance.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem('accessToken'); // Get access token from local storage
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Handle expired access tokens and refresh them
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If the error is 401 (Unauthorized) and it's not the refresh token endpoint itself
    // and we haven't already tried to refresh for this request
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true; // Mark as retried to prevent infinite loops

      try {
        // Call the refresh token endpoint
        const response = await axiosInstance.post('/refresh-token'); // No need for full URL, baseURL is set
        const newAccessToken = response.data.accessToken;

        // Store the new access token
        localStorage.setItem('accessToken', newAccessToken);

        // Update the original request's header with the new token
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        // Retry the original request with the new access token
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // If refresh fails (e.g., refresh token expired or invalid),
        // clear tokens and redirect to login
        localStorage.removeItem('accessToken');
        // You might want to dispatch a logout action here if using Redux
        window.location.href = '/login'; // Redirect to login page
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;