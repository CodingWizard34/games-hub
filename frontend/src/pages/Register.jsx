/**
 * Register.jsx - New user registration form.
 */

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate      = useNavigate();
  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm]   = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) { setError("Passwords do not match"); return; }
    if (password.length < 6)  { setError("Password must be at least 6 characters"); return; }

    setLoading(true);
    try {
      await register(name, email, password);
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4 py-12">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96
                        bg-pink-700/10 blur-[120px] rounded-full" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl shadow-lg">
              <span className="text-xl">🎮</span>
            </div>
            <span className="font-black text-white text-2xl tracking-tight">
              Games<span className="text-violet-500">Hub</span>
            </span>
          </Link>
          <p className="text-gray-400 mt-2 text-sm">Create your free account</p>
        </div>

        <div className="glass-card p-8 rounded-3xl shadow-2xl">
          <h2 className="text-2xl font-black text-white mb-6">Join GamesHub</h2>

          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-300 rounded-xl p-3 mb-5 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { label: "Full Name",        type: "text",     value: name,     setter: setName,     placeholder: "John Doe" },
              { label: "Email",            type: "email",    value: email,    setter: setEmail,    placeholder: "you@example.com" },
              { label: "Password",         type: "password", value: password, setter: setPassword, placeholder: "Min. 6 characters" },
              { label: "Confirm Password", type: "password", value: confirm,  setter: setConfirm,  placeholder: "Repeat password" },
            ].map(({ label, type, value, setter, placeholder }) => (
              <div key={label}>
                <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider block mb-1">
                  {label}
                </label>
                <input
                  type={type}
                  value={value}
                  onChange={(e) => setter(e.target.value)}
                  required
                  placeholder={placeholder}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm
                             focus:outline-none focus:border-violet-500 transition-colors placeholder-gray-600"
                />
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-60
                         text-white font-bold rounded-xl transition-colors text-sm mt-2"
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-violet-400 hover:text-violet-300 font-semibold">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
