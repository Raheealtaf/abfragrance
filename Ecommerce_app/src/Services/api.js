// src/services/api.js
import axios from "axios";

const API_URL = "http://localhost:5000/api";

// Public API (no auth required)
export const publicAPI = axios.create({
  baseURL: API_URL,
});

// Protected API (with auth)
export const protectedAPI = axios.create({
  baseURL: API_URL,
});

// Add token to protected requests
protectedAPI.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      // FIX: Used template literal for the token string
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// -------------------------------------------------------------------
// 1. Product API functions
// -------------------------------------------------------------------
export const productAPI = {
  // Public endpoints
  getAllProducts: () => publicAPI.get("/products"),
  // FIX: Used template literal for the ID
  getProduct: (id) => publicAPI.get(`/products/${id}`),
  getFeaturedProducts: () => publicAPI.get("/products/featured"),
  getNewArrivals: () => publicAPI.get("/products/new"),
  getSaleProducts: () => publicAPI.get("/products/sale"),
  // FIX: Used template literal for the category
  getProductsByCategory: (category) =>
    publicAPI.get(`/products/category/${category}`),

  // Admin endpoints
  createProduct: (productData) =>
    protectedAPI.post("/products/addProduct", productData),
  // FIX: Used template literal for the ID
  updateProduct: (id, productData) =>
    protectedAPI.put(`/products/${id}`, productData),
  // FIX: Used template literal for the ID
  deleteProduct: (id) => protectedAPI.delete(`/products/${id}`),
};

// -------------------------------------------------------------------
// 2. Order API functions
// -------------------------------------------------------------------
export const orderAPI = {
  // Customer endpoints
  createOrder: (orderData) => protectedAPI.post("/orders", orderData),
  getMyOrders: () => protectedAPI.get("/orders/my-orders"),
  // FIX: Used template literal for the ID
  getOrder: (id) => protectedAPI.get(`/orders/${id}`),

  // Admin endpoints
  getAllOrders: (params) => protectedAPI.get("/orders", { params }),
  // FIX: Used template literal for the ID
  confirmPacking: (id, data) =>
    protectedAPI.patch(`/orders/${id}/confirm-packing`, data),
  // FIX: Used template literal for the ID
  updateOrderStatus: (id, status) =>
    protectedAPI.patch(`/orders/${id}/status`, { status }),
  // FIX: Used template literal for the ID
  updatePaymentStatus: (id, paymentStatus) =>
    protectedAPI.patch(`/orders/${id}/payment-status`, { paymentStatus }),
  // FIX: Used template literal for the ID
  deleteOrder: (id) => protectedAPI.delete(`/orders/${id}`),
  // FIX: Used template literal for the ID
  dispatchOrder: (id) => protectedAPI.post(`/orders/dispatch/${id}`),
  getOrderDetails: (id) => protectedAPI.get(`/orders/getOrderDetails/${id}`),
  orderDeliverd: (id) => protectedAPI.post(`/orders/orderDeliverd/${id}`),
};

// -------------------------------------------------------------------
// 3. Admin API functions
// -------------------------------------------------------------------
export const adminAPI = {
  getDashboardData: () => protectedAPI.get("/admin/dashboard"),
  getAnalytics: (dateRange) =>
    protectedAPI.get("/admin/analytics", { params: { dateRange } }),
};

// -------------------------------------------------------------------
// 4. Customer/User Management API functions
// -------------------------------------------------------------------
export const customerAPI = {
  // Admin endpoints
  getAllCustomers: () => protectedAPI.get("/admin/customers"),
  // FIX: Used template literal for the ID
  getCustomer: (id) => protectedAPI.get(`/admin/customers/${id}`),
  // FIX: Used template literal for the ID
  updateCustomer: (id, data) =>
    protectedAPI.put(`/admin/customers/${id}`, data),
  // FIX: Used template literal for the ID
  deleteCustomer: (id) => protectedAPI.delete(`/admin/customers/${id}`),
  createCustomer: (data) => protectedAPI.post("/admin/customers", data),

  // Customer analytics
  getCustomerStats: () => protectedAPI.get("/admin/customers/stats"),
  // FIX: Used template literal for the ID
  getCustomerOrders: (id) => protectedAPI.get(`/admin/customers/${id}/orders`),
};
