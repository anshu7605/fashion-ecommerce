import React, { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Homepage from "./pages/Homepage.jsx"
import CategoriesPage from "./pages/Catagories.jsx"
import CategoriesResultPage from './pages/CategoriesResultPage.jsx'
import CartPage from "./pages/CartPage.jsx"
import WishlistPage from "./pages/WishlistPage.jsx"
import CheckoutPage from "./pages/CheckoutPage.jsx"
import SuccessPage from "./pages/SuccessPage.jsx"
import SigninPage from './pages/SigninPage.jsx'
import SignUpPage from './pages/SignUpPage.jsx'
import SearchPage from './pages/SearchPage.jsx'
import ProductNotFoundPage from './pages/ProductNotFoundPage.jsx'
import SearchResultsPage from './pages/SearchResultsPage.jsx'
import ForgotPasswordPage from "./pages/ForgotPasswordPage.jsx"
import ChangePassword from './pages/ChangePassword.jsx'
import AboutPage from './pages/AboutPage.jsx'
import Contact from './pages/Contact.jsx'
import ProductPage from "./pages/ProductPage.jsx"
import SingleProductPage from "./pages/SingleProductPage.jsx"   
import AddressPage from './pages/AddressPage.jsx'
import CouponPage from './pages/CouponPage.jsx'
import PaymentPage from './pages/PaymentPage.jsx'
import AdminPage from "./pages/AdminPage.jsx"
import AdminHome from "./pages/AdminHome.jsx"
import AdminLoginPage from "./pages/AdminLoginPage.jsx"
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx"
import ClubLevelsPage from "./pages/ClubLevelsPage.jsx"
import VisualSearchPage from "./pages/VisualSearchPage.jsx"
import NotificationsPage from "./pages/NotificationsPage.jsx"
import SplashScreen from "./pages/SplashScreen.jsx"
import { AppProvider } from "./context/AppContext.jsx"

const ProtectedRoute = ({ children }) => {
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  return isLoggedIn ? children : <Navigate to="/signin" replace />;
};

const PublicOnlyRoute = ({ children }) => {
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  return isLoggedIn ? <Navigate to="/" replace /> : children;
};

const AdminProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("adminToken") || "";
  return token ? children : <Navigate to="/admin-login" replace />;
};

const App = () => {
  const [showSplash, setShowSplash] = useState(
    () => sessionStorage.getItem("splashSeen") !== "true"
  );

  const handleSplashFinish = () => {
    sessionStorage.setItem("splashSeen", "true");
    setShowSplash(false);
  };

  return (
    <AppProvider>
      {showSplash && <SplashScreen onFinish={handleSplashFinish} />}
      <BrowserRouter>

        <Routes>

          <Route path="/admin-login" element={<AdminLoginPage />} />
          <Route path="/admin-dashboard" element={<AdminProtectedRoute><AdminDashboardPage /></AdminProtectedRoute>} />

          <Route
            path='/'
            element={
              <ProtectedRoute>
                <Homepage />
              </ProtectedRoute>
            }
          />

          <Route path='/categories' element={<ProtectedRoute><CategoriesPage /></ProtectedRoute>} />

          {/* FIXED ROUTE */}
          <Route path='/category/:category' element={<ProtectedRoute><CategoriesResultPage /></ProtectedRoute>} />

          <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
          <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
          <Route path="/success" element={<ProtectedRoute><SuccessPage /></ProtectedRoute>} />
          <Route path='/signin' element={<PublicOnlyRoute><SigninPage /></PublicOnlyRoute>} />
          <Route path="/signup" element={<PublicOnlyRoute><SignUpPage /></PublicOnlyRoute>} />
          <Route path="/search" element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />
          <Route path="/searchresultpage" element={<ProtectedRoute><SearchResultsPage /></ProtectedRoute>} />
          <Route path="/productnotfoundpage" element={<ProductNotFoundPage />} />
          <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPasswordPage /></PublicOnlyRoute>} />
          <Route path='/changepassword' element={<PublicOnlyRoute><ChangePassword/></PublicOnlyRoute>} />
          <Route path="/about" element={<ProtectedRoute><AboutPage /></ProtectedRoute>} />
          <Route path='/contact' element={<ProtectedRoute><Contact /></ProtectedRoute>} />
          <Route path="/products" element={<ProtectedRoute><ProductPage /></ProtectedRoute>} />
          <Route path="/products/:id" element={<ProtectedRoute><SingleProductPage /></ProtectedRoute>} />
          <Route path="/address" element={<ProtectedRoute><AddressPage /></ProtectedRoute>} />
          <Route path="/coupon" element={<ProtectedRoute><CouponPage /></ProtectedRoute>} />
          <Route path="/PaymentPage" element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute><AdminHome /></ProtectedRoute>} />
          <Route path="/admin/club-levels" element={<ProtectedRoute><ClubLevelsPage /></ProtectedRoute>} />
          <Route path="/admin/:section" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />
          <Route path="/visual-search" element={<ProtectedRoute><VisualSearchPage /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />

        </Routes>

      </BrowserRouter>
    </AppProvider>
  )
}

export default App