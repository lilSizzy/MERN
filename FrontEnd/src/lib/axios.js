import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5001/api'
});
<h1>Testing git
</h1>
// Request interceptor to automatically attach JWT token
api.interceptors.request.use(
  (config) => {
    const userStr = localStorage.getItem("bookloop_user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user && user.token) {
          config.headers.Authorization = `Bearer ${user.token}`;
        }
      } catch (e) {
        console.error("Error parsing user from localStorage", e);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;