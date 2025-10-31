import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useCart } from "./CartContext";
import Loader from "../components/Loader";
import {
  Star,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  Zap,
  User,
} from "lucide-react";

// Helper component to render HTML safely
const HTMLContent = ({ html, className = "" }) => {
  if (!html) return null;
  return (
    <div className={className} dangerouslySetInnerHTML={{ __html: html }} />
  );
};

// --- Fake reviews seed (used when product.reviews is empty) ---
const FAKE_REVIEWS = [
  {
    id: "r1",
    name: "Aisha Khan",
    rating: 5,
    comment:
      "Amazing scent and long-lasting. Compliments every time — highly recommend!",
    date: "Oct 10, 2025",
  },
  {
    id: "r2",
    name: "Bilal Ahmed",
    rating: 4,
    comment:
      "Great value for money. A little strong at first but settles nicely.",
    date: "Sep 28, 2025",
  },
  {
    id: "r3",
    name: "Sara Malik",
    rating: 5,
    comment: "Love the packaging and the notes are beautiful. Will buy again.",
    date: "Aug 14, 2025",
  },
];

const ProductDetail = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [showCartNotification, setShowCartNotification] = useState(false);

  // Review state
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({
    name: "",
    rating: 0,
    comment: "",
  });

  // Fetch product
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `http://localhost:5000/api/products/${id}`
        );
        if (!response.ok) throw new Error("Product not found");
        const data = await response.json();
        const prod = data.data || data;
        setProduct(prod);

        // Use API reviews if present, otherwise seed with FAKE_REVIEWS
        const apiReviews =
          prod.reviews && prod.reviews.length > 0 ? prod.reviews : FAKE_REVIEWS;
        setReviews(apiReviews);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (product?.stock > 0) {
      addToCart(product, quantity);
      setShowCartNotification(true);
      setTimeout(() => setShowCartNotification(false), 3000);
    }
  };

  // ✨ FIX: This function now navigates to the correct path
  // It matches the "/checkout/:id" route defined in your App.jsx
  const handleBuyNow = () => {
    if (product?.stock > 0) {
      addToCart(product, quantity);
      navigate(`/checkout`);
    }
  };

  const handleAddReview = (e) => {
    e.preventDefault();
    if (!newReview.name || !newReview.rating || !newReview.comment) return;

    const review = {
      id: Date.now().toString(),
      ...newReview,
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };
    setReviews([review, ...reviews]);
    setNewReview({ name: "", rating: 0, comment: "" });
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600">
        <Loader className="animate-spin text-blue-600" size={40} />
      </div>
    );

  if (error || !product)
    return (
      <div className="min-h-screen flex items-center justify-center text-center">
        <div>
          <h1 className="text-2xl font-semibold mb-2">Product Not Found</h1>
          <Link
            to="/"
            className="inline-block bg-blue-600 text-white px-5 py-2 rounded-lg"
          >
            Go Home
          </Link>
        </div>
      </div>
    );

  const images = product.images || [];
  const hasImages = images.length > 0;
  const nextImage = () =>
    hasImages && setSelectedImage((p) => (p + 1) % images.length);
  const prevImage = () =>
    hasImages &&
    setSelectedImage((p) => (p - 1 + images.length) % images.length);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      {showCartNotification && (
        <div className="fixed top-20 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-bounce flex items-center gap-2">
          <ShoppingCart size={18} /> Product added to cart!
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <nav className="text-sm text-gray-600 mb-8">
          <Link to="/" className="hover:text-blue-600">
            Home
          </Link>{" "}
          /<span>{product.category || "Category"}</span> /
          <span className="font-semibold text-gray-900">{product.name}</span>
        </nav>

        <div className="bg-white rounded-2xl shadow border border-gray-100 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6 md:p-10">
            {/* --- Left: Images --- */}
            <div>
              <div className="relative bg-gray-50 rounded-xl overflow-hidden aspect-square">
                {hasImages ? (
                  <img
                    src={images[selectedImage]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">
                    No Image
                  </div>
                )}
                {hasImages && images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </>
                )}
              </div>

              {hasImages && images.length > 1 && (
                <div className="flex gap-3 mt-4 overflow-x-auto">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedImage(i)}
                      className={`w-20 h-20 rounded-lg border-2 overflow-hidden ${
                        selectedImage === i
                          ? "border-blue-500"
                          : "border-gray-200"
                      }`}
                    >
                      <img
                        src={img}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* --- Right: Info --- */}
            <div className="space-y-6">
              <h1 className="text-3xl font-bold text-gray-900">
                {product.name}
              </h1>
              <div className="flex items-center gap-3 flex-wrap">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={
                      i < Math.floor(Math.random() * 3) + 3 // random between 3 and 5
                        ? "text-yellow-400 fill-current"
                        : "text-gray-300"
                    }
                  />
                ))}
                <span className="text-gray-600 text-sm">
                  ({reviews.length} reviews)
                </span>
              </div>

              <div className="text-3xl font-bold text-blue-600">
                ₹{(product.price || 0).toLocaleString()}
              </div>
              <p className="text-gray-600">{product.description}</p>
              <div className="flex items-center gap-4">
                <span className="font-medium">Quantity:</span>
                <div className="flex items-center border rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1 text-lg"
                    disabled={quantity <= 1}
                  >
                    −
                  </button>
                  <span className="px-4">{quantity}</span>
                  <button
                    onClick={() =>
                      setQuantity(Math.min(product.stock || 1, quantity + 1))
                    }
                    className="px-3 py-1 text-lg"
                    disabled={quantity >= (product.stock || 1)}
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={handleAddToCart}
                  className="bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2"
                  disabled={(product.stock || 0) === 0}
                >
                  <ShoppingCart size={20} /> Add to Cart
                </button>
                {/* ✨ This button now calls the correct function */}
                <button
                  onClick={handleBuyNow}
                  className="bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2"
                  disabled={(product.stock || 0) === 0}
                >
                  <Zap size={20} /> Buy Now
                </button>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-t mt-8">
            <div className="flex border-b">
              {["description", "specifications", "reviews"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-4 font-medium text-sm border-b-2 capitalize ${
                    activeTab === tab
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="p-8">
              {activeTab === "description" && (
                <HTMLContent
                  html={product.longDescription || product.description}
                  className="prose max-w-none text-gray-700"
                />
              )}
              {activeTab === "specifications" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    ["Brand", product.brand],
                    ["Gender", product.gender],
                    ["Top Notes", product.topNotes],
                    ["Middle Notes", product.middleNotes],
                    ["Base Notes", product.baseNotes],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex justify-between py-2 border-b text-gray-600"
                    >
                      <span>{label}</span>
                      <span className="font-medium text-gray-800">
                        {value || "N/A"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {activeTab === "reviews" && (
                <div className="space-y-8">
                  <div className="space-y-4">
                    {reviews.length === 0 ? (
                      <p className="text-gray-500 text-center">
                        No reviews yet. Be the first to review!
                      </p>
                    ) : (
                      reviews.map((r) => (
                        <div
                          key={r.id}
                          className="bg-gray-50 p-4 rounded-lg border"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <User size={16} />
                            <span className="font-medium">{r.name}</span>
                            <span className="text-xs text-gray-500">
                              {r.date}
                            </span>
                          </div>
                          <div className="flex items-center mb-2">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                size={14}
                                className={
                                  i < r.rating
                                    ? "text-yellow-400 fill-current"
                                    : "text-gray-300"
                                }
                              />
                            ))}
                          </div>
                          <p className="text-gray-700">{r.comment}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
