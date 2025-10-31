import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingCart,
  Menu,
  X,
  ChevronDown,
  XCircle,
  Clock,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCategories } from "../store/slices/categorySlice";
import ablogo from "../assets/ablogo.png";

const Navbar = ({ cartCount }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [showBanner, setShowBanner] = useState(true);
  const [timeLeft, setTimeLeft] = useState({
    hours: 2,
    minutes: 0,
    seconds: 0,
  });

  const dispatch = useDispatch();
  const { categories } = useSelector((state) => state.categories);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  // Countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0)
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0)
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        clearInterval(timer);
        return { hours: 0, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  return (
    <>
      {/* 🔥 Flash Sale Banner */}
      {showBanner && (
        <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white py-2 px-4 text-sm">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
            <div className="flex items-center gap-2">
              <Clock size={16} className="animate-pulse" />
              <span>FLASH SALE ENDS IN</span>
              <span className="font-bold bg-black/30 px-3 py-1 rounded-full">
                {timeLeft.hours.toString().padStart(2, "0")}:
                {timeLeft.minutes.toString().padStart(2, "0")}:
                {timeLeft.seconds.toString().padStart(2, "0")}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline">🎉 20% OFF Above Rs-5000</span>
              <button
                onClick={() => setShowBanner(false)}
                className="text-white hover:text-gray-200"
              >
                <XCircle size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🚚 Mini Banner */}
      <div className="bg-amber-500 text-black text-sm font-medium py-1 text-center">
        🚚 Free Shipping above Rs-3000 • ✅ 3-Day Returns • 🔒 Secure Payment
      </div>

      {/* 🧭 Main Navbar */}
      <header className="bg-gray-900 text-white sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <img
              src={ablogo}
              alt="logo"
              className="w-12 h-12 rounded-full border-2 border-amber-400"
            />
            <h1 className="text-2xl font-bold">
              ab<span className="text-amber-400">fragrance</span>
            </h1>
          </Link>

          {/* Desktop Menu */}
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/" className="hover:text-amber-200 transition">
              Home
            </Link>

            {/* Categories Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setIsCategoriesOpen(true)}
              onMouseLeave={() => setIsCategoriesOpen(false)}
            >
              <button className="flex items-center gap-1 hover:text-amber-200">
                Categories <ChevronDown size={16} />
              </button>
              {isCategoriesOpen && (
                <div className="absolute top-full left-0 mt-2 bg-white text-gray-800 shadow-xl rounded-lg w-48">
                  {categories.map((cat) => (
                    <Link
                      key={cat.name}
                      to={`/category/${cat.name
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                      className="block px-4 py-2 hover:bg-amber-50 hover:text-amber-600"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <Link
              to="/newarrivals"
              className="text-green-400 hover:text-green-300"
            >
              New Arrivals
            </Link>
            <Link
              to="/allproducts"
              className="text-green-400"
              onClick={toggleMenu}
            >
              All Products
            </Link>
            <Link to="/about" className="hover:text-amber-200">
              About
            </Link>
            <Link to="/contact" className="hover:text-amber-200">
              Contact
            </Link>
            <Link to="/trackorder" className="hover:text-amber-200">
              Track Order
            </Link>
          </nav>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            <Link to="/cart" className="relative">
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Mobile Menu Button */}
            <button className="md:hidden" onClick={toggleMenu}>
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* 📱 Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-gray-800 px-6 py-4 max-h-[80vh] overflow-y-auto border-t border-gray-700 animate-slideDown">
            <nav className="flex flex-col space-y-4">
              <Link
                to="/"
                className="hover:text-amber-200"
                onClick={toggleMenu}
              >
                Home
              </Link>
              <Link
                to="/allproducts"
                className="text-green-400"
                onClick={toggleMenu}
              >
                All Products
              </Link>

              <Link
                to="/newarrivals"
                className="text-green-400"
                onClick={toggleMenu}
              >
                New Arrivals
              </Link>

              {/* Categories Section */}
              <button
                onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
                className="flex justify-between items-center py-2 hover:text-amber-200"
              >
                <span>Categories</span>
                <ChevronDown
                  size={16}
                  className={`transition-transform ${
                    isCategoriesOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isCategoriesOpen && (
                <div className="pl-4 space-y-2 border-l border-gray-700">
                  {categories.map((cat) => (
                    <Link
                      key={cat.name}
                      to={`/category/${cat.name
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                      className="block text-gray-300 hover:text-amber-200"
                      onClick={toggleMenu}
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              )}

              <Link
                to="/about"
                className="hover:text-amber-200"
                onClick={toggleMenu}
              >
                About
              </Link>
              <Link
                to="/contact"
                className="hover:text-amber-200"
                onClick={toggleMenu}
              >
                Contact
              </Link>
              <Link
                to="/trackorder"
                className="hover:text-amber-200"
                onClick={toggleMenu}
              >
                Track Order
              </Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
};

export default Navbar;
