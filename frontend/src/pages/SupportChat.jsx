import { useEffect, useState } from "react";
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from "firebase/firestore";
import { db } from "../config/firebase";
import { useAuth } from "../context/AuthContext";
import { Send } from "lucide-react";

const SupportChat = () => {
  const { user, userRole } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  useEffect(() => {
    const q = query(collection(db, "chats"), orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !user) return;
    await addDoc(collection(db, "chats"), {
      senderId: user.uid,
      senderName: userRole === "admin" ? "ZARA CONCIERGE (ADMIN)" : user.displayName || user.email,
      role: userRole,
      text,
      createdAt: serverTimestamp(),
    });
    setText("");
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="font-serif-editorial text-3xl tracking-[0.2em] uppercase mb-2">Zara Client Concierge</h1>
      <p className="text-xs text-neutral-500 tracking-wider uppercase mb-6">Real-Time Stylist & Order Support</p>

      <div className="border border-neutral-200 h-96 overflow-y-auto p-6 space-y-4 bg-neutral-50">
        {messages.map((m) => {
          const isMe = m.senderId === user?.uid;
          return (
            <div key={m.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
              <span className="text-[10px] tracking-widest uppercase text-neutral-400 mb-1">{m.senderName}</span>
              <div className={`px-4 py-2.5 text-xs max-w-md ${isMe ? "bg-black text-white" : "bg-white border border-neutral-200"}`}>
                {m.text}
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSend} className="flex border border-t-0 border-neutral-200">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask about sizing, styling, or delivery..."
          className="flex-1 px-4 py-3 text-xs focus:outline-none"
        />
        <button type="submit" className="bg-black text-white px-6 text-xs tracking-widest uppercase flex items-center gap-2 cursor-pointer">
          <Send className="w-3.5 h-3.5" /> Send
        </button>
      </form>
    </div>
  );
};

export default SupportChat;