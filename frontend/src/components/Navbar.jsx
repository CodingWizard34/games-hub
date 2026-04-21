/**
 * Navbar.jsx - Top navigation bar with glassmorphism and motion effects.
 */

import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Gamepad2, Compass, LayoutDashboard, LogOut, User, Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
    setMenuOpen(false);
  };

  const menuItems = [
    { label: "Home", path: "/", icon: <Gamepad2 size={18} /> },
    { label: "Explore", path: "/explore", icon: <Compass size={18} /> },
    ...(user ? [{ label: "Dashboard", path: "/dashboard", icon: <LayoutDashboard size={18} /> }] : []),
  ];

  return (
    <nav className="sticky top-0 z-50 glass border-b border-white/5 py-3">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <motion.div 
              whileHover={{ rotate: -10, scale: 1.1 }}
              className="p-2 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl shadow-lg shadow-violet-900/30"
            >
              <Gamepad2 size={24} className="text-white" />
            </motion.div>
            <span className="font-black text-xl tracking-tight text-white group-hover:text-violet-400 transition-colors">
              Games<span className="text-violet-500">Hub</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            {menuItems.map((item) => (
              <Link 
                key={item.path}
                to={item.path}
                className="relative px-4 py-2 text-sm font-medium transition-colors"
              >
                <div className={`flex items-center gap-2 ${location.pathname === item.path ? "text-white" : "text-gray-400 hover:text-white"}`}>
                  {item.icon}
                  {item.label}
                </div>
                {location.pathname === item.path && (
                  <motion.div 
                    layoutId="nav-glow"
                    className="absolute inset-0 bg-violet-500/10 rounded-lg -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </Link>
            ))}
          </div>

          {/* Auth Section */}
          <div className="hidden md:flex items-center gap-5">
            {user ? (
              <div className="flex items-center gap-4 pl-4 border-l border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-xs font-bold ring-2 ring-violet-500/20">
                    {user.name[0].toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-gray-200">{user.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                  title="Logout"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link to="/login" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary py-2 text-sm">
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 text-gray-400 hover:text-white"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden absolute top-full left-0 w-full glass border-b border-white/10 p-6 flex flex-col gap-4 shadow-2xl"
          >
            {menuItems.map((item) => (
              <Link 
                key={item.path}
                to={item.path} 
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 text-lg font-medium ${location.pathname === item.path ? "text-violet-400" : "text-gray-300"}`}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
            <div className="h-px bg-white/10 my-2" />
            {user ? (
              <button 
                onClick={handleLogout}
                className="flex items-center gap-3 text-lg font-medium text-red-400"
              >
                <LogOut size={18} />
                Logout
              </button>
            ) : (
              <div className="flex flex-col gap-4">
                <Link to="/login" onClick={() => setMenuOpen(false)} className="text-center font-medium text-gray-400">Sign In</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary text-center">Get Started</Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
