
import React from 'react';
// FIX: Use named imports for react-router-dom to fix module resolution issues.
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ProductProvider } from './context/ProductContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext'; // Import AuthProvider
import Header from './components/Header';
import Footer from './components/Footer';
import AIAssistant from './components/AIAssistant';
import AdminProtectedRoute from './components/admin/AdminProtectedRoute';
import ProtectedRoute from './components/auth/ProtectedRoute'; // Import ProtectedRoute
import Toast from './components/ui/Toast';
import WelcomeOverlay from './components/ui/WelcomeOverlay';

// Static page imports to ensure stability
import HomePage from './pages/HomePage';
import ProductListPage from './pages/ProductListPage';
import ProductDetailPage from './pages/ProductDetailPage';
import AdminPage from './pages/AdminPage';
import AdminLoginPage from './pages/AdminLoginPage';
import ContactPage from './pages/ContactPage';
import SupportPage from './pages/SupportPage';
import CheckoutPage from './pages/CheckoutPage';
import GiftFinderPage from './pages/GiftFinderPage';
import ShopTheLookPage from './pages/ShopTheLookPage';
import WishlistPage from './pages/WishlistPage';
import AIDesignerPage from './pages/AIDesignerPage';
import VirtualTryOnPage from './pages/VirtualTryOnPage';
import AIVideoCreatorPage from './pages/AIVideoCreatorPage';
import AIVisualSearchPage from './pages/AIVisualSearchPage';
import CartPage from './pages/CartPage';
import ProductFeedPage from './pages/ProductFeedPage';
import LoginPage from './pages/LoginPage'; // Import LoginPage
import ProfilePage from './pages/ProfilePage'; // Import ProfilePage

const PageContent = () => {
  const location = useLocation();
  // The key on the main element ensures that page transitions re-trigger animations.
  // The direct children of this main element will get the scroll-reveal animations applied.
  return (
    <main key={location.pathname} className="flex-grow container mx-auto px-4 py-12 page-container [&_>_div]:reveal-on-scroll">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductListPage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route 
          path="/admin" 
          element={
            <AdminProtectedRoute>
              <AdminPage />
            </AdminProtectedRoute>
          } 
        />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          } 
        />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/gift-finder" element={<GiftFinderPage />} />
        <Route path="/shop-the-look" element={<ShopTheLookPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/ai-designer" element={<AIDesignerPage />} />
        <Route path="/ai-video-creator" element={<AIVideoCreatorPage />} />
        <Route path="/ai-visual-search" element={<AIVisualSearchPage />} />
        <Route path="/virtual-try-on/:id" element={<VirtualTryOnPage />} />
        <Route path="/product-feed.xml" element={<ProductFeedPage />} />
      </Routes>
    </main>
  );
};

function App(): React.ReactNode {
  return (
    <ThemeProvider>
      <ToastProvider>
        <ProductProvider>
          <CartProvider>
            <AuthProvider>
              <HashRouter>
                <WelcomeOverlay />
                <div className="flex flex-col min-h-screen">
                  <Header />
                  <PageContent />
                  <Footer />
                </div>
                <AIAssistant />
                <Toast />
              </HashRouter>
            </AuthProvider>
          </CartProvider>
        </ProductProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;