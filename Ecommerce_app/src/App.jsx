import "./App.css";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

// ========== COMMON COMPONENTS ==========
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Whatsapp from "./components/WhatsAppButton";
import ScrollToTop from "./components/ScrollToTop";
import Layout from "./components/Layout";
import { CartProvider } from "./pages/CartContext";

// ========== FRONTEND PAGES ==========
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Cart from "./pages/Cart";
import ProductDetails from "./pages/ProductDetail";
import CheckoutPage from "./pages/Checkoutpage";
import OrderSuccess from "./pages/OrderSuccess";
import Privacypolicy from "./pages/Privacypolicy";
import Termspage from "./pages/Termspage";
import Shipping from "./pages/Shipping";
import Faqs from "./pages/Faqs";
import AlllProducts from "./components/Allprododucts";
import Newarrivals from "./components/Newarrivals";
import CategoryProducts from "./pages/CategoryProducts";
import MyOrders from "./pages/customer/MyOrders";
import OrderDetailPage from "./pages/customer/OrderDetail";
import TrackOrder from "./pages/customer/TrackOrder";

// ========== ADMIN COMPONENTS ==========
import AdminLayout from "./components/Admin/AdminLayout";
import AdminDashboard from "./components/Admin/Dashboard";
import AdminProducts from "./pages/admin/Products";
import AdminOrders from "./pages/admin/Orders";
import AdminCustomers from "./pages/admin/Customers";
import AdminCategories from "./pages/admin/Categories";
import AdminAnalytics from "./pages/admin/Analytics";
import AdminCoupons from "./pages/admin/Coupons";
import AdminLogin from "./Auth/AdminLogin";

// ========== SIMPLE ADMIN LOGIN SYSTEM ==========
// Protect admin routes
const ProtectedAdminRoute = ({ children }) => {
  const isAdmin = localStorage.getItem("isAdmin");
  return isAdmin ? children : <Navigate to="/admin/login" />;
};

// Public route (only show login if not logged in)
const PublicAdminRoute = ({ children }) => {
  const isAdmin = localStorage.getItem("isAdmin");
  return isAdmin ? <Navigate to="/admin/dashboard" /> : children;
};

function App() {
  const location = useLocation();

  return (
    <>
      <CartProvider>
        <ScrollToTop />

        {/* Show Navbar & WhatsApp only on frontend */}
        {!location.pathname.startsWith("/admin") && (
          <>
            <Navbar />
            <Whatsapp
              phone="923294856302"
              message="Hi Welcome to abfragrance, I need more info!"
            />
          </>
        )}

        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            {/* ================= FRONTEND ROUTES ================= */}
            <Route
              path="/"
              element={
                <Layout>
                  <Home />
                </Layout>
              }
            />
            <Route
              path="/about"
              element={
                <Layout>
                  <About />
                </Layout>
              }
            />
            <Route
              path="/contact"
              element={
                <Layout>
                  <Contact />
                </Layout>
              }
            />
            <Route
              path="/cart"
              element={
                <Layout>
                  <Cart />
                </Layout>
              }
            />
            <Route
              path="/product/:id"
              element={
                <Layout>
                  <ProductDetails />
                </Layout>
              }
            />
            <Route
              path="/checkout"
              element={
                <Layout>
                  <CheckoutPage />
                </Layout>
              }
            />
            <Route
              path="/order-success"
              element={
                <Layout>
                  <OrderSuccess />
                </Layout>
              }
            />
            <Route
              path="/privacypolicy"
              element={
                <Layout>
                  <Privacypolicy />
                </Layout>
              }
            />
            <Route
              path="/terms"
              element={
                <Layout>
                  <Termspage />
                </Layout>
              }
            />
            <Route
              path="/shipping"
              element={
                <Layout>
                  <Shipping />
                </Layout>
              }
            />
            <Route
              path="/faqs"
              element={
                <Layout>
                  <Faqs />
                </Layout>
              }
            />

            <Route
              path="/allproducts"
              element={
                <Layout>
                  <AlllProducts />
                </Layout>
              }
            />
            <Route
              path="/newarrivals"
              element={
                <Layout>
                  <Newarrivals />
                </Layout>
              }
            />
            <Route
              path="/category/:categoryName"
              element={
                <Layout>
                  <CategoryProducts />
                </Layout>
              }
            />
            <Route path="/my-orders" element={<MyOrders />} />
            <Route path="/orders/:id" element={<OrderDetailPage />} />
            <Route path="/trackorder" element={<TrackOrder />} />

            {/* ================= ADMIN ROUTES ================= */}
            <Route
              path="/admin/login"
              element={
                <PublicAdminRoute>
                  <AdminLogin />
                </PublicAdminRoute>
              }
            />

            <Route
              path="/admin/*"
              element={
                <ProtectedAdminRoute>
                  <AdminLayout>
                    <Routes>
                      <Route path="dashboard" element={<AdminDashboard />} />
                      <Route path="products" element={<AdminProducts />} />
                      <Route path="orders" element={<AdminOrders />} />
                      <Route path="customers" element={<AdminCustomers />} />
                      <Route path="categories" element={<AdminCategories />} />
                      <Route path="analytics" element={<AdminAnalytics />} />
                      <Route path="coupons" element={<AdminCoupons />} />
                      <Route path="" element={<Navigate to="dashboard" />} />
                    </Routes>
                  </AdminLayout>
                </ProtectedAdminRoute>
              }
            />

            {/* Fallback Route */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </AnimatePresence>

        {/* Show Footer only for frontend */}
        {!location.pathname.startsWith("/admin") && <Footer />}
      </CartProvider>
    </>
  );
}

export default App;
