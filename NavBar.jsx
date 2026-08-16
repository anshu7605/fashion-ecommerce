import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  FiMenu,
  FiX,
  FiSearch,
  FiShoppingBag,
  FiUser,
  FiHeart,
  FiBell,
  FiCamera,
  FiArrowLeft,
  FiArrowRight
} from "react-icons/fi";

const NavBar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const isHome = location.pathname === "/";

  const runSearch = () => {
    const query = searchQuery.trim();
    if (!query) {
      navigate("/search");
      return;
    }
    navigate(`/searchresultpage?query=${encodeURIComponent(query)}`);
  };

  return (
    <>
      {/* Announcement */}
      <div className="bg-black text-white text-center text-xs py-2">
        FREE SHIPPING ON ORDERS OVER ₹799
      </div>

      <nav className="bg-white border-b shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center h-16">

          {/* Logo */}
          <Link to="/" className="text-2xl font-bold tracking-widest">
            MAISON
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">

            {/* Back & Forward Buttons */}
            {!isHome && (
              <div className="flex items-center gap-2">

                <button
                  onClick={() => navigate(-1)}
                  className="p-1 rounded hover:bg-gray-200"
                >
                  <FiArrowLeft size={20} />
                </button>

                <button
                  onClick={() => navigate(1)}
                  className="p-1 rounded hover:bg-gray-200"
                >
                  <FiArrowRight size={20} />
                </button>

              </div>
            )}

            <Link
              to="/categories"
              className="font-medium hover:text-orange-500"
            >
              Categories
            </Link>

          </div>

          {/* Home search bar */}
          {isHome && (
            <div className="hidden md:flex items-center gap-2 flex-1 max-w-md mx-6">
              <div className="relative flex-1">
                <FiSearch className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && runSearch()}
                  placeholder="Search products..."
                  className="w-full border rounded-xl pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200"
                />
              </div>
              <button
                onClick={runSearch}
                className="bg-black text-white px-4 py-2 rounded-xl text-sm"
              >
                Search
              </button>
            </div>
          )}

          {/* Right Icons */}
          <div className="flex items-center gap-4">

            <button onClick={() => navigate("/search")} title="Search">
              <FiSearch size={20} />
            </button>

            <button onClick={() => navigate("/visual-search")} title="Scan similar product">
              <FiCamera size={20} />
            </button>

            <button onClick={() => navigate("/notifications")} title="Notifications">
              <FiBell size={20} />
            </button>

            <Link to="/cart">
              <FiShoppingBag size={20} />
            </Link>

            <Link to="/wishlist">
              <FiHeart size={20} />
            </Link>

            <Link to={localStorage.getItem("isLoggedIn") === "true" ? "/admin" : "/signin"} title="Admin / Profile">
              <FiUser size={20} />
            </Link>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>

          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden bg-white border-t">

            {!isHome && (
              <div className="flex justify-around py-3 border-b">

                <button
                  onClick={() => navigate(-1)}
                  className="flex items-center gap-1"
                >
                  <FiArrowLeft /> Back
                </button>

                <button
                  onClick={() => navigate(1)}
                  className="flex items-center gap-1"
                >
                  Forward <FiArrowRight />
                </button>

              </div>
            )}

            <Link
              to="/categories"
              className="block px-4 py-3 border-b"
              onClick={() => setMenuOpen(false)}
            >
              Categories
            </Link>

            <button
              className="block w-full text-left px-4 py-3"
              onClick={() => {
                navigate("/search");
                setMenuOpen(false);
              }}
            >
              Search
            </button>

            <button
              className="block w-full text-left px-4 py-3 border-t"
              onClick={() => {
                navigate("/visual-search");
                setMenuOpen(false);
              }}
            >
              Camera Scan
            </button>

            <button
              className="block w-full text-left px-4 py-3"
              onClick={() => {
                navigate("/notifications");
                setMenuOpen(false);
              }}
            >
              Notifications
            </button>

            <button
              className="block w-full text-left px-4 py-3"
              onClick={() => {
                navigate("/wishlist");
                setMenuOpen(false);
              }}
            >
              Wishlist
            </button>

            <button
              className="block w-full text-left px-4 py-3"
              onClick={() => {
                navigate("/cart");
                setMenuOpen(false);
              }}
            >
              Cart
            </button>

            <button
              className="block w-full text-left px-4 py-3"
              onClick={() => {
                navigate(localStorage.getItem("isLoggedIn") === "true" ? "/admin" : "/signin");
                setMenuOpen(false);
              }}
            >
              Admin
            </button>

          </div>
        )}
      </nav>
    </>
  );
};

export default NavBar;