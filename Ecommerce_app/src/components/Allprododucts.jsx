import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Loader2, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../pages/CartContext";
import Loader from "./Loader";

const AllProducts = () => {
  const navigate = useNavigate(); // ✅ get navigation function
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { addToCart } = useCart();
  const [showCartNotification, setShowCartNotification] = useState(false);
  const [notificationProduct, setNotificationProduct] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/products");
        setProducts(res.data.data || []);
      } catch (err) {
        console.error("Error fetching products:", err);
        setError("⚠️ Failed to load products. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);
  const handleBuyNow = (product, e) => {
    e.stopPropagation(); // Prevents the parent div's onClick from firing
    navigate(`/checkout`); // Navigates to the checkout page with the product ID
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <Loader className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-600 font-medium mt-10">{error}</div>
    );
  }

  const handleAddToCart = (product) => {
    if (product && product.stock > 0) {
      addToCart(product, 1);
      setNotificationProduct(product.name);
      setShowCartNotification(true);
      navigate(`/checkout`);

      setTimeout(() => {
        setShowCartNotification(false);
        setNotificationProduct("");
      }, 3000);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen py-14 font-[Arsenal]">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-14">
          <h1 className="text-4xl font-bold text-gray-800 tracking-tight">
            Our Exclusive Collection
          </h1>
          <p className="text-gray-600 mt-3 text-lg">
            Discover premium fragrances crafted with passion and perfection.
          </p>
          <div className="mt-2 flex justify-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className="w-5 h-5 text-yellow-400 fill-yellow-400"
              />
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <div
                key={product._id}
                className="group bg-white/80 backdrop-blur-sm border border-gray-100 rounded-2xl overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-2 transition-all duration-500"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={product.image || "/placeholder.jpg"}
                    alt={product.name}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  {product.discount > 0 && (
                    <span className="absolute top-3 left-3 bg-gradient-to-r from-red-600 to-pink-500 text-white text-xs font-semibold px-3 py-1 rounded-lg shadow">
                      {product.discount}% OFF
                    </span>
                  )}
                </div>

                <div className="p-5 text-center">
                  <h3 className="text-lg font-semibold text-gray-800 truncate group-hover:text-blue-600 transition">
                    {product.name}
                  </h3>
                  <p className="text-gray-500 text-sm mt-1 capitalize">
                    {product.category}
                  </p>

                  {/* Rating Stars */}
                  <div className="flex justify-center items-center mt-2 gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.round(product.rating || 0)
                            ? "text-yellow-400 fill-yellow-400"
                            : "text-gray-300"
                        }`}
                      />
                    ))}

                    <span className="text-xs text-gray-300 font-medium ml-1">
                      {product.rating?.toFixed(1) || "4.5"}
                    </span>

                    <span className="text-xs text-gray-400 ml-0.5">
                      ({product.totalReviews || 10})
                    </span>
                  </div>

                  {/* Price Section */}
                  <div className="mt-3 flex justify-center items-center gap-2">
                    <span className="text-blue-600 font-bold text-lg">
                      Rs {product.price}
                    </span>
                    {product.oldPrice && (
                      <span className="text-gray-400 line-through text-sm">
                        Rs {product.oldPrice}
                      </span>
                    )}
                  </div>

                  {/* Buttons */}
                  <div className="mt-5 flex justify-center gap-3">
                    <Link to={`/product/${product._id}`}>
                      <button className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-300 shadow-md hover:shadow-lg">
                        View Details
                      </button>
                    </Link>
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="px-4 py-2 text-sm bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:scale-105 transition-all duration-300 shadow-md hover:shadow-lg"
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 mt-10">
            No products available.
          </p>
        )}
      </div>
    </div>
  );
};

export default AllProducts;
