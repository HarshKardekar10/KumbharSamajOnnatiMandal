import axios from 'axios';
import { auth } from '../firebase'; // Import auth from your firebase config

// 1. Create a new axios instance with a base URL
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// 2. Add a "request interceptor" (the smart assistant)
// This function runs BEFORE every single request is sent.
api.interceptors.request.use(
  async (config) => {
    const user = auth.currentUser;
    if (user) {
      // If a user is logged in, get their most recent ID token
      const token = await user.getIdToken(true);
      // Attach the token to the Authorization header
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    // Handle any errors that occur during the request setup
    return Promise.reject(error);
  }
);

export default api;