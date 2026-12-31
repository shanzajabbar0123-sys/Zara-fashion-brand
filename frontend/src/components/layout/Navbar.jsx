import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ShoppingBag, User, ShieldCheck, LogOut, MessageSquare, Bell } from "lucide-react";

const Navbar = ({ cartCount = 0, unreadCount = 0 }) => {
  const { user, userRole, logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutUser();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Left Navigation */}
        <nav className="hidden md:flex items-center space-x-8 text-xs tracking-[0.2em] uppercase font-medium">
          <Link to="/" className="hover:opacity-60 transition">Collection</Link>
          <Link to="/stores" className="hover:opacity-60 transition">Stores</Link>
          {user && (
            <Link to="/support" className="flex items-center gap-1.5 hover:opacity-60 transition">
              <MessageSquare className="w-3.5 h-3.5" />
              Concierge
            </Link>
          )}
        </nav>

        {/* Center Luxury Brand Wordmark */}
        <Link to="/" className="font-serif-editorial text-4xl md:text-5xl tracking-[0.28em] font-semibold uppercase select-none">
          ZARA
        </Link>

        {/* Right Actions */}
        <div className="flex items-center space-x-5 text-xs tracking-[0.15em] uppercase">
          {user ? (
            <>
              {userRole === "admin" && (
                <Link
                  to="/admin"
                  className="flex items-center gap-1.5 bg-black text-white px-3 py-1.5 text-[11px] tracking-widest hover:bg-neutral-800 transition"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin
                </Link>
              )}

              <Link to="/profile" className="relative hover:opacity-60 transition flex items-center gap-1">
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-black text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>

              <Link to="/profile" className="hover:opacity-60 transition flex items-center gap-1">
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Account</span>
              </Link>

              <button onClick={handleLogout} className="hover:opacity-60 transition flex items-center gap-1 cursor-pointer">
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:opacity-60 transition">Log In</Link>
              <Link to="/register" className="border border-black px-4 py-2 hover:bg-black hover:text-white transition">
                Join
              </Link>
            </>
          )}

          <Link to="/cart" className="relative hover:opacity-60 transition flex items-center gap-1">
            <ShoppingBag className="w-4 h-4" />
            <span className="text-[11px]">({cartCount})</span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Navbar;