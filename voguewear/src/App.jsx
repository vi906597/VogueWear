
import React from "react";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Hero from "./components/Hero";
import Categories from "./components/Categories";
import Products from "./components/Products";

import MyOrders from "./pages/MyOrders";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import Login from "./pages/Login";
import ProductDetails from "./pages/ProductDetails";
import Profile from "./pages/Profile";
import TrackOrder from "./pages/TrackOrder";

import AdminLogin from "./admin/AdminLogin";
import AdminDashboard from "./admin/AdminDashboard";
import AdminProducts from "./admin/AdminProducts";
import AdminOrders from "./admin/AdminOrders";
import AdminCustomers from "./admin/AdminCustomers";

import { CartProvider } from "./context/CartContext";

import "./App.css";

function App() {
  const currentPath = window.location.pathname;

  // ADMIN ROUTES
  if (currentPath === "/admin") {
    return <AdminLogin />;
  }

  const adminToken = localStorage.getItem("voguewear_admin_token");

  if (currentPath.startsWith("/admin/") && !adminToken) {
    window.location.replace("/admin");
    return null;
  }

  if (currentPath === "/admin/dashboard") {
    return <AdminDashboard />;
  }

  if (currentPath === "/admin/products") {
    return <AdminProducts />;
  }

  if (currentPath === "/admin/orders") {
    return <AdminOrders />;
  }

  if (currentPath === "/admin/customers") {
    return <AdminCustomers />;
  }

  // CUSTOMER WEBSITE
  return (
    <CartProvider>
      <Navbar />

      <main>
        {currentPath === "/login" ? (
          <Login />
        ) : currentPath === "/profile" ? (
          <Profile />
        ) : currentPath === "/my-orders" ? (
          <MyOrders />
        ) : currentPath === "/track-order" ? (
          <TrackOrder />
        ) : currentPath === "/cart" ? (
          <Cart />
        ) : currentPath === "/checkout" ? (
          <Checkout />
        ) : currentPath === "/order-success" ? (
          <OrderSuccess />
        ) : currentPath.startsWith("/product/") ? (
          <ProductDetails />
        ) : (
          <>
            <Hero />
            <Categories />
            <Products />
          </>
        )}
      </main>

      <Footer />
    </CartProvider>
  );
}

export default App;
