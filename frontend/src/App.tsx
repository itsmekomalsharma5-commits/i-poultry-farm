import React from 'react';
import { BrowserRouter, Routes, Route, Outlet, Link } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { SettingsProvider } from './context/SettingsContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { WhatsAppFloat } from './components/layout/WhatsAppFloat';
import { ToastContainer } from './components/common/ToastContainer';
import { ProtectedRoute } from './components/layout/ProtectedRoute';

import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ChicksPage, ChickenPage, EggsPage, PoultryFeedPage } from './pages/CategoryPages';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { AdvanceBookingPage } from './pages/AdvanceBookingPage';
import { BookingConfirmationPage } from './pages/BookingConfirmationPage';
import { AboutFarmPage } from './pages/AboutFarmPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage, RegisterPage, ResetPasswordPage, AdminLoginPage } from './pages/AuthPages';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { MyOrdersPage } from './pages/MyOrdersPage';
import { MyBookingsPage } from './pages/MyBookingsPage';

import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminBookingsPage } from './pages/admin/AdminBookingsPage';
import { AdminInventoryPage } from './pages/admin/AdminInventoryPage';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

const StorefrontShell: React.FC = () => (
  <div className="min-h-screen flex flex-col">
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
    <WhatsAppFloat />
  </div>
);

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <SettingsProvider>
          <AuthProvider>
            <CartProvider>
              <BrowserRouter>
                <Routes>
                  {/* Public & Customer Storefront Routes */}
                  <Route element={<StorefrontShell />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/shop" element={<ShopPage />} />
                    <Route path="/chicks" element={<ChicksPage />} />
                    <Route path="/chicken" element={<ChickenPage />} />
                    <Route path="/eggs" element={<EggsPage />} />
                    <Route path="/poultry-feed" element={<PoultryFeedPage />} />
                    <Route path="/products/:idOrSlug" element={<ProductDetailsPage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route
                      path="/order-confirmation/:id"
                      element={
                        <ProtectedRoute>
                          <OrderConfirmationPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route path="/advance-booking" element={<AdvanceBookingPage />} />
                    <Route path="/booking-confirmation/:id" element={<BookingConfirmationPage />} />
                    <Route path="/about" element={<AboutFarmPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/reset-password" element={<ResetPasswordPage />} />
                    <Route path="/admin/login" element={<AdminLoginPage />} />

                    <Route
                      path="/dashboard"
                      element={
                        <ProtectedRoute>
                          <CustomerDashboardPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/my-orders"
                      element={
                        <ProtectedRoute>
                          <MyOrdersPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/my-bookings"
                      element={
                        <ProtectedRoute>
                          <MyBookingsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="*"
                      element={
                        <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
                          <h1 className="font-display font-extrabold text-3xl text-stone-900 dark:text-white">
                            Page Not Found
                          </h1>
                          <p className="text-sm text-stone-500">
                            The farm page you are looking for does not exist or may have moved.
                          </p>
                          <Link
                            to="/"
                            className="inline-block px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold"
                          >
                            Back to Home
                          </Link>
                        </div>
                      }
                    />
                  </Route>

                  {/* Admin Dashboard Routes */}
                  <Route
                    path="/admin/dashboard"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/products"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminProductsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/orders"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminOrdersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/bookings"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminBookingsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/inventory"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminInventoryPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/customers"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminCustomersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/reports"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminReportsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/settings"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminSettingsPage />
                      </ProtectedRoute>
                    }
                  />
                </Routes>
              </BrowserRouter>
              <ToastContainer />
            </CartProvider>
          </AuthProvider>
        </SettingsProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
