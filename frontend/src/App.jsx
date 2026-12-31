import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "./config/firebase";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";
import SupportChat from "./pages/SupportChat";
import StoreLocator from "./pages/StoreLocator";

const AppContent = () => {
  const { user } = useAuth();
  const [cart, setCart] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return setUnreadCount(0);
    const q = query(
      collection(db, "orders"),
      where("userId", "==", user.uid),
      where("unreadNotification", "==", true)
    );
    const unsub = onSnapshot(q, (snap) => setUnreadCount(snap.size));
    return () => unsub();
  }, [user]);

  const handleAddToCart = (product) => {
    setCart((prev) => {
      const size = product.size || "M";
      const existing = prev.find((item) => item.id === product.id && (item.size || "M") === size);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id && (item.size || "M") === size ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, size, qty: 1 }];
    });
  };

  const handleRemoveFromCart = (id, size = "M") => {
    setCart((prev) => prev.filter((item) => !(item.id === id && (item.size || "M") === size)));
  };

  const handleClearCart = () => setCart([]);

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Navbar cartCount={cart.reduce((s, i) => s + i.qty, 0)} unreadCount={unreadCount} />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home onAddToCart={handleAddToCart} />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/product/:id" element={<ProductDetail onAddToCart={handleAddToCart} />} />
            <Route path="/stores" element={<StoreLocator />} />
            <Route
              path="/cart"
              element={<Cart cart={cart} onRemoveFromCart={handleRemoveFromCart} onClearCart={handleClearCart} />}
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/support"
              element={
                <ProtectedRoute>
                  <SupportChat />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;