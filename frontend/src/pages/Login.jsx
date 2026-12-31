import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const { loginUser, loginWithGoogle, resetPassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await loginUser(email, password);
      navigate("/");
    } catch (err) {
      setError("Invalid credentials. Please check your email and password.");
    }
  };

  const handleGoogle = async () => {
    setError("");
    try {
      await loginWithGoogle();
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReset = async () => {
    if (!email) return setError("Please enter your email address first to reset password.");
    try {
      await resetPassword(email);
      setMessage("Password reset link sent to your email.");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md border border-neutral-200 p-10 bg-white">
        <h1 className="font-serif-editorial text-3xl tracking-[0.2em] uppercase mb-2">Log In</h1>
        <p className="text-xs text-neutral-500 tracking-wider uppercase mb-8">Access your Zara account</p>

        {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs">{error}</div>}
        {message && <div className="mb-4 p-3 bg-neutral-100 border border-black text-black text-xs">{message}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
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
            <label className="block text-[11px] tracking-widest uppercase mb-2">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border-b border-neutral-400 py-2.5 text-sm focus:outline-none focus:border-black"
            />
          </div>

          <div className="flex justify-end">
            <button type="button" onClick={handleReset} className="text-[11px] underline tracking-wider text-neutral-600 hover:text-black cursor-pointer">
              Forgotten your password?
            </button>
          </div>

          <button type="submit" className="w-full bg-black text-white py-3.5 text-xs tracking-[0.25em] uppercase hover:bg-neutral-800 transition cursor-pointer">
            Sign In
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px bg-neutral-200 flex-1" />
          <span className="text-[10px] tracking-widest text-neutral-400 uppercase">OR</span>
          <div className="h-px bg-neutral-200 flex-1" />
        </div>

        <button
          onClick={handleGoogle}
          className="w-full border border-black py-3 text-xs tracking-[0.2em] uppercase hover:bg-neutral-100 transition cursor-pointer"
        >
          Continue with Google
        </button>

        <p className="mt-8 text-center text-xs text-neutral-500">
          Need an account?{" "}
          <Link to="/register" className="text-black underline uppercase tracking-wider font-medium">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;