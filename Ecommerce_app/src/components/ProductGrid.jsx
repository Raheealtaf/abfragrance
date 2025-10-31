// src/components/ProductGrid.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiShoppingCart, FiStar, FiEye } from "react-icons/fi";
import { useCart } from "../pages/CartContext";
import { productAPI } from "../Services/api";

function ProductGrid() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCartNotification, setShowCartNotification] = useState(false);
  const [notificationProduct, setNotificationProduct] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getAllProducts();
      setProducts(response.data.data);
      setLoading(false);
    } catch (err) {
      console.error("Axios Fetch Error:", err);
      const errorMessage = err.response
        ? `Server Error: ${err.response.status} - ${
            err.response.data.message || "Check backend console."
          }`
        : "Network Error. Is the backend running?";
      setError(errorMessage);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleAddToCart = (product) => {
    if (product && product.stock > 0) {
      addToCart(product, 1);
      setNotificationProduct(product.name);
      setShowCartNotification(true);
      setTimeout(() => setShowCartNotification(false), 3000);
    }
  };

  const handleBuyNow = (product) => {
    if (product.stock > 0) {
      addToCart(product, 1);
      navigate(`/checkout`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-16 relative overflow-hidden">
      {/* Cart Notification */}
      {showCartNotification && (
        <div className="fixed top-20 right-4 bg-green-600 text-white px-6 py-3 rounded-xl shadow-xl z-50 animate-fadeIn flex items-center gap-2">
          <FiShoppingCart size={20} />
          <span className="font-medium">
            "{notificationProduct}" added to cart!
          </span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6">
        <h1 className="text-4xl font-bold text-gray-900 mb-12 text-center">
          Explore Our <span className="text-amber-500">Featured Scents</span>
        </h1>

        {/* Loading */}
        {loading && (
          <div className="text-center text-indigo-600">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <p>Fetching products...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="text-center bg-red-100 border border-red-400 text-red-700 p-4 rounded-lg max-w-lg mx-auto">
            🚨 {error}
          </div>
        )}

        {/* Empty */}
        {!loading && !error && products.length === 0 && (
          <p className="text-center text-gray-600">
            No products found in database.
          </p>
        )}

        {/* Product Grid */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-10">
            {products.map((product) => (
              <div
                key={product._id}
                className="group relative bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 border border-gray-200 hover:border-amber-400"
              >
                {/* Image */}
                <div
                  className="relative cursor-pointer overflow-hidden aspect-square"
                  onClick={() => navigate(`/product/${product._id}`)}
                >
                  <img
                    src={product.image || "https://via.placeholder.com/500"}
                    alt={product.name}
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                  />
                  {/* Overlay Icons */}
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-4 transition-all duration-300">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/product/${product._id}`);
                      }}
                      className="p-3 bg-white/90 rounded-full hover:bg-amber-400 text-gray-800 hover:text-black shadow-md transition"
                    >
                      <FiEye size={18} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(product);
                      }}
                      className="p-3 bg-white/90 rounded-full hover:bg-green-400 text-gray-800 hover:text-black shadow-md transition"
                    >
                      <FiShoppingCart size={18} />
                    </button>
                  </div>
                  {product.stock === 0 && (
                    <span className="absolute top-3 left-3 bg-red-600 text-white text-xs px-3 py-1 rounded-full shadow-md">
                      Out of Stock
                    </span>
                  )}
                </div>

                {/* Product Info */}
                <div className="p-5 flex flex-col">
                  <p className="text-sm text-gray-500 uppercase mb-1 tracking-wide">
                    {product.category || "Fragrance"}
                  </p>
                  <h3
                    className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-amber-500 cursor-pointer transition"
                    onClick={() => navigate(`/product/${product._id}`)}
                  >
                    {product.name}
                  </h3>

                  {/* ⭐ Filled Star Rating */}
                  <div className="flex items-center gap-1 mb-2">
                    {Array.from({ length: 5 }).map((_, i) => {
                      const randomRating = Math.floor(Math.random() * 3) + 3; // 3 to 5
                      return (
                        <FiStar
                          key={i}
                          className={`w-4 h-4 ${
                            i < randomRating
                              ? "text-yellow-400 fill-yellow-400"
                              : "text-gray-300"
                          }`}
                          fill={i < randomRating ? "currentColor" : "none"}
                        />
                      );
                    })}
                    <span className="text-xs text-gray-500 ml-1">
                      ({product.reviews || 3})
                    </span>
                  </div>

                  <p className="text-xl font-bold text-gray-900">
                    Rs.{product.price.toLocaleString()}
                  </p>

                  <div className="mt-4 flex gap-3">
                    <button
                      onClick={() => handleBuyNow(product)}
                      disabled={product.stock === 0}
                      className={`flex-1 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${
                        product.stock === 0
                          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                          : "bg-amber-500 text-black hover:bg-amber-600"
                      }`}
                    >
                      {product.stock === 0 ? "Sold Out" : "Buy Now"}
                    </button>
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={product.stock === 0}
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition ${
                        product.stock === 0
                          ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                          : "bg-gray-100 hover:bg-amber-400 text-gray-800 hover:text-black"
                      }`}
                    >
                      <FiShoppingCart size={18} />
                    </button>
                  </div>

                  {/* Stock Info */}
                  <p
                    className={`mt-3 text-xs font-medium ${
                      product.stock === 0
                        ? "text-red-600"
                        : product.stock > 5
                        ? "text-green-600"
                        : "text-orange-500"
                    }`}
                  >
                    {product.stock === 0
                      ? "Currently unavailable"
                      : product.stock > 5
                      ? `In stock (${product.stock} left)`
                      : `Hurry! Only ${product.stock} left`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductGrid;
