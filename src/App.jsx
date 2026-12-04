import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import { SocketProvider } from "./context/SocketContext";
import { MenuProvider } from "./context/MenuContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import BottomNav from "./components/BottomNav";
import Home from "./pages/Home";
import CategoryDetailPage from "./pages/CategoryDetailPage";
import RestaurantDetail from "./pages/RestaurantDetail";
import CartPage from "./pages/CartPage";
import OrdersPage from "./pages/OrdersPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import SellerDashboard from "./pages/SellerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import DeliveryDashboard from "./pages/DeliveryDashboard";
import OrderTrackingPage from "./pages/OrderTrackingPage";
import "./App.css";

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <MenuProvider>
          <CartProvider>
            <BrowserRouter>
              <div className="min-h-screen flex flex-col bg-[#0B0C0E] text-[#F5F2EB]">
                <Navbar />
                <main className="flex-1 pb-16 md:pb-0">
                  <Routes>
                    {/* Public & Customer Routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/menu" element={<CategoryDetailPage />} />
                    <Route path="/category/:categorySlug" element={<CategoryDetailPage />} />
                    <Route path="/restaurant/:id" element={<RestaurantDetail />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/orders" element={<OrdersPage />} />

                    {/* Order Tracking */}
                    <Route
                      path="/track/:orderId"
                      element={
                        <ProtectedRoute allowedRoles={["user", "admin", "delivery"]}>
                          <OrderTrackingPage />
                        </ProtectedRoute>
                      }
                    />

                    {/* Auth Routes */}
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />

                    {/* Protected Seller Portal */}
                    <Route
                      path="/seller"
                      element={
                        <ProtectedRoute allowedRoles={["seller", "admin"]}>
                          <SellerDashboard />
                        </ProtectedRoute>
                      }
                    />

                    {/* Protected Admin Portal */}
                    <Route
                      path="/admin"
                      element={
                        <ProtectedRoute allowedRoles={["admin"]}>
                          <AdminDashboard />
                        </ProtectedRoute>
                      }
                    />

                    {/* Protected Delivery Partner Portal */}
                    <Route
                      path="/delivery/dashboard"
                      element={
                        <ProtectedRoute allowedRoles={["delivery", "admin"]}>
                          <DeliveryDashboard />
                        </ProtectedRoute>
                      }
                    />
                  </Routes>
                </main>
                <Footer />
                <BottomNav />
              </div>
            </BrowserRouter>
          </CartProvider>
        </MenuProvider>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
