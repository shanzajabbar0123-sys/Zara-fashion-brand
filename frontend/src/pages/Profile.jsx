import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { db } from "../config/firebase";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Bell, Package, Trash2, Check } from "lucide-react";

const Profile = () => {
  const { user, userRole, deleteAccount } = useAuth();
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();

  // Real-Time Firestore Listener (Section 3.3 Requirement)
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "orders"), where("userId", "==", user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const liveOrders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setOrders(liveOrders);
    });
    return () => unsubscribe();
  }, [user]);

  const markAsRead = async (orderId) => {
    await updateDoc(doc(db, "orders", orderId), { unreadNotification: false });
  };

  const handleDeleteAccount = async () => {
    if (window.confirm("Are you sure you want to permanently delete your Zara account?")) {
      try {
        await deleteAccount();
        navigate("/register");
      } catch (err) {
        alert("Please re-login recently before deleting account: " + err.message);
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-neutral-200 pb-8 mb-10 gap-4">
        <div>
          <h1 className="font-serif-editorial text-3xl tracking-[0.2em] uppercase">{user?.displayName || "Zara Client"}</h1>
          <p className="text-xs text-neutral-500 mt-1">{user?.email} • Role: <span className="uppercase font-semibold text-black">{userRole}</span></p>
        </div>

        <button
          onClick={handleDeleteAccount}
          className="border border-red-600 text-red-600 px-4 py-2 text-[11px] tracking-widest uppercase hover:bg-red-600 hover:text-white transition flex items-center gap-1.5 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" /> Delete Account
        </button>
      </div>

      {/* Live Notifications & Order Tracking */}
      <h2 className="flex items-center gap-2 text-xs tracking-[0.25em] uppercase font-semibold mb-6">
        <Bell className="w-4 h-4" /> Real-Time Order Updates & Notifications ({orders.length})
      </h2>

      {orders.length === 0 ? (
        <p className="text-xs text-neutral-500 border border-neutral-200 p-8">No orders placed yet.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className={`border p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                order.unreadNotification ? "border-black bg-neutral-50" : "border-neutral-200"
              }`}
            >
              <div>
                <div className="flex items-center gap-3">
                  <Package className="w-4 h-4" />
                  <span className="text-xs font-semibold uppercase tracking-wider">Order #{order.id.slice(0, 8)}</span>
                  <span className="bg-black text-white px-2.5 py-0.5 text-[10px] tracking-widest uppercase">
                    {order.status}
                  </span>
                </div>
                <p className="text-xs text-neutral-500 mt-2">
                  Items: {order.items?.map((i) => `${i.name} (${i.size || "M"})`).join(", ")}
                </p>
                <p className="text-xs font-medium mt-1">Total: PKR {Number(order.totalAmount).toLocaleString()}</p>
              </div>

              {order.unreadNotification && (
                <button
                  onClick={() => markAsRead(order.id)}
                  className="border border-black px-3 py-1.5 text-[10px] tracking-widest uppercase hover:bg-black hover:text-white transition flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3 h-3" /> Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Profile;