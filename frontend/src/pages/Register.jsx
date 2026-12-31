import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { registerUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    try {
      await registerUser(name, email, password, phone);
      alert("Account created! A verification email has been sent to your inbox.");
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md border border-neutral-200 p-10 bg-white">
        <h1 className="font-serif-editorial text-3xl tracking-[0.2em] uppercase mb-2">Personal Details</h1>
        <p className="text-xs text-neutral-500 tracking-wider uppercase mb-8">
          Create your Zara profile (Use admin@zara.com for Admin access)
        </p>

        {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-[11px] tracking-widest uppercase mb-2">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Shanza Jabbar"
              className="w-full border-b border-neutral-400 py-2.5 text-sm focus:outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="block text-[11px] tracking-widest uppercase mb-2">E-Mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full border-b border-neutral-400 py-2.5 text-sm focus:outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="block text-[11px] tracking-widest uppercase mb-2">Mobile Number</label>
            <PhoneInput
              defaultCountry="PK"
              value={phone}
              onChange={setPhone}
              className="border-b border-neutral-400 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] tracking-widest uppercase mb-2">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full border-b border-neutral-400 py-2.5 text-sm focus:outline-none focus:border-black"
            />
          </div>

          <button type="submit" className="w-full bg-black text-white py-3.5 text-xs tracking-[0.25em] uppercase hover:bg-neutral-800 transition cursor-pointer">
            Create Account
          </button>
        </form>

        <p className="mt-8 text-center text-xs text-neutral-500">
          Already registered?{" "}
          <Link to="/login" className="text-black underline uppercase tracking-wider font-medium">
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;