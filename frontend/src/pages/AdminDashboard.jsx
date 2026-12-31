import { useEffect, useState } from "react";
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, serverTimestamp, onSnapshot } from "firebase/firestore";
import { db } from "../config/firebase";
import { Plus, Edit3, Trash2, CheckCircle } from "lucide-react";

const AdminDashboard = () => {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    category: "WOMAN",
    price: "",
    imageUrl: "",
    description: "",
    tags: "",
  });

  const loadProducts = () => {
    getDocs(collection(db, "products"))
      .then((snap) => setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() }))))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    loadProducts();
    const unsubOrders = onSnapshot(collection(db, "orders"), (snap) => {
      setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsubOrders();
  }, []);

  const handleSaveProduct = (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.toUpperCase(),
      category: form.category,
      price: Number(form.price),
      imageUrl: form.imageUrl || "https://unsplash.com",
      description: form.description,
      tags: form.tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean),
    };

    if (editingId) {
      updateDoc(doc(db, "products", editingId), payload)
        .then(() => {
          setEditingId(null);
          setForm({ name: "", category: "WOMAN", price: "", imageUrl: "", description: "", tags: "" });
          loadProducts();
        })
        .catch((err) => alert(err.message));
    } else {
      addDoc(collection(db, "products"), { ...payload, createdAt: serverTimestamp() })
        .then(() => {
          setForm({ name: "", category: "WOMAN", price: "", imageUrl: "", description: "", tags: "" });
          loadProducts();
        })
        .catch((err) => alert(err.message));
    }
  };

  const handleEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      category: p.category,
      price: p.price,
      imageUrl: p.imageUrl,
      description: p.description,
      tags: (p.tags || []).join(", "),
    });
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this Zara product?")) return;
    deleteDoc(doc(db, "products", id))
      .then(() => loadProducts())
      .catch((err) => alert(err.message));
  };

  const handleStatusChange = async (orderId, newStatus) => {
    await updateDoc(doc(db, "orders", orderId), {
      status: newStatus,
      unreadNotification: true,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <h1 className="font-serif-editorial text-3xl tracking-[0.2em] uppercase mb-2">Zara Atelier Admin</h1>
      <p className="text-xs text-neutral-500 tracking-wider uppercase mb-10">Manage Seasonal Catalog & Live Client Orders</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Create / Update Form */}
        <form onSubmit={handleSaveProduct} className="border border-neutral-200 p-6 space-y-4 h-fit">
          <h2 className="text-xs tracking-[0.2em] uppercase font-semibold flex items-center gap-2">
            <Plus className="w-4 h-4" /> {editingId ? "Update Garment" : "Add New Garment"}
          </h2>

          <input
            type="text"
            required
            placeholder="Garment Title (e.g. Tailored Wool Blazer)"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border border-neutral-300 p-2.5 text-xs"
          />

          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="border border-neutral-300 p-2.5 text-xs uppercase"
            >
              <option value="WOMAN">WOMAN</option>
              <option value="MAN">MAN</option>
              <option value="ACCESSORIES">ACCESSORIES</option>
            </select>

            <input
              type="number"
              required
              placeholder="Price (PKR)"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="border border-neutral-300 p-2.5 text-xs"
            />
          </div>

          <input
            type="url"
            placeholder="Image URL (Unsplash / Cloudinary)"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            className="w-full border border-neutral-300 p-2.5 text-xs"
          />

          <input
            type="text"
            placeholder="Semantic Tags (e.g. winter, formal, party, silk)"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            className="w-full border border-neutral-300 p-2.5 text-xs"
          />

          <textarea
            rows="3"
            required
            placeholder="Editorial description & fabric composition..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full border border-neutral-300 p-2.5 text-xs"
          />

          <button type="submit" className="w-full bg-black text-white py-3 text-xs tracking-[0.2em] uppercase cursor-pointer">
            {editingId ? "Save Changes" : "Publish to Store"}
          </button>
        </form>

        {/* Products List & Orders */}
        <div className="lg:col-span-2 space-y-12">
          <div>
            <h2 className="text-xs tracking-[0.2em] uppercase font-semibold mb-4">Firestore Catalog ({products.length})</h2>
            <div className="space-y-3">
              {products.map((p) => (
                <div key={p.id} className="border border-neutral-200 p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img src={p.imageUrl} alt={p.name} className="w-12 h-16 object-cover bg-neutral-100" />
                    <div>
                      <p className="text-xs font-semibold uppercase">{p.name}</p>
                      <p className="text-[11px] text-neutral-500">{p.category} • PKR {Number(p.price).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(p)} className="p-2 border border-neutral-300 hover:border-black cursor-pointer">
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(p.id)} className="p-2 border border-red-200 text-red-600 hover:bg-red-600 hover:text-white cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Orders Management */}
          <div>
            <h2 className="text-xs tracking-[0.2em] uppercase font-semibold mb-4 flex items-center gap-2">
              <CheckCircle className="w-4 h-4" /> Live Client Orders ({orders.length})
            </h2>
            <div className="space-y-3">
              {orders.map((o) => (
                <div key={o.id} className="border border-neutral-200 p-4 flex flex-wrap justify-between items-center gap-4">
                  <div>
                    <p className="text-xs font-semibold">{o.userName} ({o.userEmail})</p>
                    <p className="text-[11px] text-neutral-500">PKR {Number(o.totalAmount).toLocaleString()} • {o.shippingAddress}</p>
                  </div>
                  <select
                    value={o.status}
                    onChange={(e) => handleStatusChange(o.id, e.target.value)}
                    className="border border-black px-3 py-1.5 text-xs uppercase"
                  >
                    <option value="Order Placed">Order Placed</option>
                    <option value="Dispatched">Dispatched</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;