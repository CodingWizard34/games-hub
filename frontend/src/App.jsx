/**
 * App.jsx - Root component. Sets up React Router and AuthContext.
 */

import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar      from "./components/Navbar";
import Home        from "./pages/Home";
import Explore     from "./pages/Explore";
import GameDetail  from "./pages/GameDetail";
import Dashboard   from "./pages/Dashboard";
import Login       from "./pages/Login";
import Register    from "./pages/Register";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-950 font-sans">
          <Navbar />
          <Routes>
            <Route path="/"            element={<Home />} />
            <Route path="/explore"     element={<Explore />} />
            <Route path="/games/:id"   element={<GameDetail />} />
            <Route path="/dashboard"   element={<Dashboard />} />
            <Route path="/login"       element={<Login />} />
            <Route path="/register"    element={<Register />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
