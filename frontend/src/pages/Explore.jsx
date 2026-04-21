/**
 * Explore.jsx - Browse all games with refined filters and motion transitions.
 */

import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Filter, X, SlidersHorizontal, ChevronRight, Gamepad2 } from "lucide-react";
import { fetchGames } from "../services/api";
import GameCard from "../components/GameCard";

const GENRES    = ["Action", "Adventure", "Arcade", "Fighting", "Hack and slash", "Indie", "Platform", "Puzzle", "Racing", "Real Time Strategy", "RPG", "Simulator", "Sport", "Strategy", "Turn-based strategy"];
const PLATFORMS = ["PC", "PS5", "PS4"];
const RATINGS   = [{ label: "Any Rating", value: "" }, { label: "4.5+ Stars", value: 4.5 }, { label: "4.0+ Stars", value: 4.0 }, { label: "3.5+ Stars", value: 3.5 }];

export default function Explore() {
  const [games, setGames]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState("");
  const [selectedGenre, setGenre]   = useState("");
  const [selectedPlatform, setPlatform] = useState("");
  const [minRating, setMinRating]   = useState("");
  const [error, setError]           = useState("");

  const loadGames = useCallback(() => {
    setLoading(true);
    setError("");
    const params = {};
    if (selectedGenre)   params.genre      = selectedGenre;
    if (selectedPlatform) params.platform  = selectedPlatform;
    if (minRating)       params.min_rating = minRating;

    fetchGames(params)
      .then((res) => setGames(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [selectedGenre, selectedPlatform, minRating]);

  useEffect(() => { loadGames(); }, [loadGames]);

  const filtered = games.filter((g) =>
    g.title.toLowerCase().includes(search.toLowerCase())
  );

  const clearFilters = () => {
    setGenre(""); setPlatform(""); setMinRating(""); setSearch("");
  };

  return (
    <div className="min-h-screen bg-[#030712] relative">
      {/* Glow Background */}
      <div className="absolute top-0 right-0 w-[40%] h-[40%] bg-violet-600/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 py-16 relative z-10">
        
        {/* Header */}
        <div className="mb-12">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3 mb-4"
          >
            <div className="p-2 glass rounded-lg text-violet-400">
              <Gamepad2 size={24} />
            </div>
            <nav className="text-sm font-medium text-gray-500 flex items-center gap-2">
              <span className="hover:text-white cursor-pointer transition-colors">Home</span>
              <ChevronRight size={14} />
              <span className="text-white">Explore Library</span>
            </nav>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-black text-white"
          >
            ALL <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">GAMES</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-gray-400 mt-2"
          >
            Dive into 3,000+ titles and find your next favorite obsession.
          </motion.p>
        </div>

        {/* ── Filters ── */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-8 rounded-3xl mb-12 shadow-2xl"
        >
          <div className="flex items-center gap-2 mb-6 text-white font-bold uppercase tracking-tighter">
            <SlidersHorizontal size={18} className="text-violet-400" />
            Advanced Filters
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Search */}
            <div className="space-y-2">
              <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest pl-1">Search Database</label>
              <div className="relative group">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-violet-400 transition-colors" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Title, series, keywords..."
                  className="w-full bg-white/5 border border-white/5 hover:border-white/10 focus:border-violet-500/50 text-white rounded-2xl pl-12 pr-4 py-3 text-sm transition-all outline-none"
                />
              </div>
            </div>

            {/* Genre */}
            <div className="space-y-2">
              <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest pl-1">Preferred Genre</label>
              <select
                value={selectedGenre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full bg-white/5 border border-white/5 hover:border-white/10 focus:border-violet-500/50 text-white rounded-2xl px-4 py-3 text-sm transition-all outline-none appearance-none cursor-pointer"
              >
                <option value="" className="bg-gray-900 italic">All Genres</option>
                {GENRES.map((g) => <option key={g} value={g} className="bg-gray-900">{g}</option>)}
              </select>
            </div>

            {/* Platform */}
            <div className="space-y-2">
              <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest pl-1">Target Platform</label>
              <select
                value={selectedPlatform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full bg-white/5 border border-white/5 hover:border-white/10 focus:border-violet-500/50 text-white rounded-2xl px-4 py-3 text-sm transition-all outline-none appearance-none cursor-pointer"
              >
                <option value="" className="bg-gray-900 italic">All Platforms</option>
                {PLATFORMS.map((p) => <option key={p} value={p} className="bg-gray-900">{p}</option>)}
              </select>
            </div>

            {/* Rating */}
            <div className="space-y-2">
              <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest pl-1">Minimum Rating</label>
              <select
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                className="w-full bg-white/5 border border-white/5 hover:border-white/10 focus:border-violet-500/50 text-white rounded-2xl px-4 py-3 text-sm transition-all outline-none appearance-none cursor-pointer"
              >
                {RATINGS.map((r) => <option key={r.label} value={r.value} className="bg-gray-900">{r.label}</option>)}
              </select>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {/* Active Chip Visualization */}
              {[selectedGenre, selectedPlatform, minRating].filter(Boolean).map((val, i) => (
                <span key={i} className="flex items-center gap-2 bg-violet-500/10 text-violet-400 text-[10px] font-black uppercase tracking-wider px-3 py-1.5 rounded-full border border-violet-500/20">
                  {val}
                </span>
              ))}
            </div>
            
            {(selectedGenre || selectedPlatform || minRating || search) && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-white transition-colors uppercase tracking-widest"
              >
                <X size={14} /> Clear All
              </button>
            )}
          </div>
        </motion.div>

        {/* ── Results Area ── */}
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8"
            >
              {[...Array(10)].map((_, i) => (
                <div key={i} className="aspect-[3/4] bg-white/5 rounded-2xl animate-pulse" />
              ))}
            </motion.div>
          ) : filtered.length === 0 ? (
            <motion.div 
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-32 glass-card rounded-3xl"
            >
              <Search size={48} className="mx-auto text-gray-600 mb-6" />
              <h3 className="text-2xl font-bold text-white mb-2">No missions found.</h3>
              <p className="text-gray-500 mb-8 max-w-sm mx-auto">Try broadening your search criteria or changing genres to find more games.</p>
              <button onClick={clearFilters} className="btn-primary py-2 text-sm">Reset Filters</button>
            </motion.div>
          ) : (
            <motion.div 
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between px-2">
                <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">
                  Transmission received: {filtered.length} games matching
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
                {filtered.map((game, i) => (
                  <motion.div
                    key={game.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: (i % 10) * 0.05 }}
                  >
                    <GameCard game={game} />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
