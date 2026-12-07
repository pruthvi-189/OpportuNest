import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  withCredentials: true,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || (error.code === 'ECONNABORTED'
      ? 'The request timed out. Please try again.'
      : 'Unable to reach OpportuNest. Check that the API is running.');
    return Promise.reject(Object.assign(new Error(message), { status: error.response?.status, details: error.response?.data?.errors }));
  }
);

export default api;
