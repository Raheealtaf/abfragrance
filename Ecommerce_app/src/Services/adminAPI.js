import axios from "axios";

const API_URL = "http://localhost:5000/api";

// ======================================================
// 🧠 Create a configured Axios instance
// ======================================================
const adminAPI = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// ======================================================
// 🔐 Interceptors — Attach token + Handle errors globally
// ======================================================
adminAPI.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error("🔴 Request interceptor error:", error);
    return Promise.reject(error);
  }
);

adminAPI.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("🔴 Response error:", {
      url: error.config?.url,
      status: error.response?.status,
      message: error.message,
    });

    // Auto logout if token expired / unauthorized
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/admin/login";
    }

    return Promise.reject(error);
  }
);

// ======================================================
// 📦 PRODUCT MANAGEMENT
// ======================================================
export const productAPI = {
  getAllProducts: (params) => adminAPI.get("/products", { params }),
  getProductById: (id) => adminAPI.get(`/products/${id}`),
  createProduct: (productData) =>
    adminAPI.post("/admin/products/new", productData),
  updateProduct: (id, productData) =>
    adminAPI.put(`/admin/products/${id}`, productData),
  deleteProduct: (id) => adminAPI.delete(`/admin/products/${id}`),
};

// ======================================================
// 🏷 CATEGORY MANAGEMENT
// ======================================================
export const categoryAPI = {
  getAllCategories: () => adminAPI.get("/categories"),
  createCategory: (categoryData) =>
    adminAPI.post("/admin/categories/new", categoryData),
  deleteCategory: (id) => adminAPI.delete(`/admin/categories/${id}`),
};

// ======================================================
// 🧾 ORDER MANAGEMENT
// ======================================================
export const orderAPI = {
  getAllOrders: (params) => adminAPI.get("/admin/orders", { params }),
  getOrderById: (id) => adminAPI.get(`/admin/orders/${id}`),
  confirmPacking: (orderId, { adminId }) =>
    adminAPI.post(`/admin/orders/confirm-packing/${orderId}`, { adminId }),
  dispatchOrder: (orderId) => adminAPI.post(`/dispatch/${orderId}`),
  updateOrderStatus: (id, status) =>
    adminAPI.put(`/admin/orders/${id}`, { status }),
  deleteOrder: (id) => adminAPI.delete(`/admin/orders/${id}`),
};

// ======================================================
// 📊 ANALYTICS & DASHBOARD MANAGEMENT
// ======================================================
export const analyticsAPI = {
  // ✅ Fetch admin dashboard summary data
  getDashboardData: () => adminAPI.get("/admin/analytics/dashboard"),

  // ✅ Fetch detailed analytics by date range
  // dateRange will be something like "7d", "30d", etc.
  getAnalytics: (dateRange) =>
    adminAPI.get("/admin/analytics", { params: { dateRange } }),

  // ✅ Reset revenue stats
  resetRevenueData: () => adminAPI.post("/admin/analytics/reset-revenue"),
};

// Export base API instance (optional)
export { adminAPI };
