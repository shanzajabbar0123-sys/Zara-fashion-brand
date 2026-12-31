import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../config/firebase";
import { useAuth } from "../context/AuthContext";
import { Trash2, CreditCard, CheckCircle } from "lucide-react";

const Cart = ({ cart, onRemoveFromCart, onClearCart }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [address, setAddress] = useState("");
  const [cardNumber, setCardNumber] = useState("4242 •••• •••• 4242");
  const [placingOrder, setPlacingOrder] = useState(false);

  const totalAmount = cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user) return navigate("/login");
    if (cart.length === 0) return;

    setPlacingOrder(true);
    try {
      await addDoc(collection(db, "orders"), {
        userId: user.uid,
        userEmail: user.email,
        userName: user.displayName || "Zara Client",
        items: cart,
        totalAmount,
        shippingAddress: address,
        paymentMethod: "Sandbox Card (" + cardNumber.slice(-4) + ")",
        status: "Order Placed",
        unreadNotification: true,
        createdAt: serverTimestamp(),
      });
      onClearCart();
      navigate("/profile");
    } catch (err) {
      alert("Checkout error: " + err.message);
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <h1 className="font-serif-editorial text-3xl tracking-[0.2em] uppercase mb-8">Shopping Bag ({cart.length})</h1>

      {cart.length === 0 ? (
        <div className="border border-neutral-200 p-16 text-center">
          <p className="text-xs tracking-widest uppercase text-neutral-500 mb-6">Your Zara shopping bag is empty.</p>
          <Link to="/" className="bg-black text-white px-8 py-3 text-xs tracking-[0.2em] uppercase">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Items List */}
          <div className="lg:col-span-2 space-y-6">
            {cart.map((item, idx) => (
              <div key={`${item.id}-${idx}`} className="flex gap-5 border-b border-neutral-200 pb-6">
                <img src={item.imageUrl} alt={item.name} className="w-24 h-32 object-cover bg-neutral-100" />
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs tracking-[0.15em] uppercase font-semibold">{item.name}</h3>
                    <p className="text-xs text-neutral-500 mt-1">Size: {item.size || "M"} | Qty: {item.qty}</p>
                    <p className="text-xs font-medium mt-2">PKR {(Number(item.price) * item.qty).toLocaleString()}</p>
                  </div>
                  <button
                    onClick={() => onRemoveFromCart(item.id, item.size)}
                    className="inline-flex items-center gap-1 text-[11px] text-neutral-400 hover:text-black uppercase tracking-wider cursor-pointer w-fit"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Sandbox Payment Checkout */}
          <form onSubmit={handleCheckout} className="border border-neutral-200 p-8 h-fit bg-neutral-50 space-y-5">
            <h2 className="text-xs tracking-[0.2em] uppercase font-semibold border-b border-neutral-200 pb-3">
              Order Summary & Sandbox Checkout
            </h2>

            <div className="flex justify-between text-xs">
              <span className="text-neutral-500 uppercase">Subtotal</span>
              <span>PKR {totalAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-neutral-500 uppercase">Complimentary Delivery</span>
              <span>PKR 0</span>
            </div>
            <div className="flex justify-between text-sm font-semibold border-t border-neutral-200 pt-3">
              <span className="uppercase tracking-wider">Total</span>
              <span>PKR {totalAmount.toLocaleString()}</span>
            </div>

            <div>
              <label className="block text-[10px] tracking-widest uppercase mb-1.5">Delivery Address (Lahore / Pakistan)</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House #, Street, DHA / Gulberg, Lahore"
                className="w-full border border-neutral-300 bg-white p-2.5 text-xs focus:outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-[10px] tracking-widest uppercase mb-1.5">
                <CreditCard className="w-3.5 h-3.5" /> Test Card (Sandbox Mode)
              </label>
              <input
                type="text"
                required
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                className="w-full border border-neutral-300 bg-white p-2.5 text-xs font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={placingOrder}
              className="w-full bg-black text-white py-3.5 text-xs tracking-[0.25em] uppercase hover:bg-neutral-800 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              {placingOrder ? "Processing..." : "Authorize Payment"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Cart;