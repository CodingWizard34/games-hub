/**
 * Home.jsx - Premium Landing Page with Motion Effects.
 */

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, Star, Search, ArrowRight, Zap, Target, Layout } from "lucide-react";
import { fetchGames } from "../services/api";
import GameCard from "../components/GameCard";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  const [topGames, setTopGames] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGames({ min_rating: 4.5 })
      .then((res) => setTopGames(res.data.slice(0, 6)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="min-h-screen bg-[#030712] relative overflow-hidden">
      
      {/* ── Background Elements ── */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-violet-600/10 blur-[120px] rounded-full animate-nebula" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/10 blur-[120px] rounded-full animate-nebula" style={{ animationDelay: "-5s" }} />
      </div>

      {/* ── Hero Section ── */}
      <section className="relative z-10 pt-20 pb-32 px-6">
        <motion.div 
          className="max-w-5xl mx-auto text-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div 
            variants={itemVariants}
            className="inline-flex items-center gap-2 glass px-4 py-1.5 rounded-full mb-8 text-xs font-bold text-violet-400 border-violet-500/20 tracking-[0.2em] uppercase"
          >
            <Sparkles size={14} />
            GamesHub Next-Gen Discovery
          </motion.div>

          <motion.h1 
            variants={itemVariants}
            className="text-6xl md:text-8xl font-black tracking-tighter text-white mb-8 leading-[0.9]"
          >
            PLAY WHAT YOU <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-fuchsia-400 to-indigo-400 text-glow">
              ACTUALLY LOVE
            </span>
          </motion.h1>

          <motion.p 
            variants={itemVariants}
            className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed"
          >
            Discover over 3,000+ top-tier titles across PC, PS5, and PS4. 
            Our hybrid AI engine learns your playstyle to find your next obsession.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-5 justify-center items-center">
            <Link to="/explore" className="btn-primary flex items-center gap-2 group w-full sm:w-auto justify-center">
              Explore Library
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            {!user ? (
              <Link to="/register" className="btn-secondary flex items-center gap-2 w-full sm:w-auto justify-center">
                <Zap size={18} className="text-violet-400" />
                Join Community
              </Link>
            ) : (
              <Link to="/dashboard" className="btn-secondary flex items-center gap-2 w-full sm:w-auto justify-center">
                <Layout size={18} className="text-violet-400" />
                Your Dashboard
              </Link>
            )}
          </motion.div>
        </motion.div>
      </section>

      {/* ── Feature Grid ── */}
      <section className="relative z-10 py-24 border-y border-white/5 bg-white/[0.01]">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { 
              icon: <Target className="text-rose-400" />, 
              title: "Hyper-Personalized", 
              desc: "Deep-learning algorithms analyze your favorite genres to predict your next 10/10 experience." 
            },
            { 
              icon: <Search className="text-emerald-400" />, 
              title: "Elite Database", 
              desc: "Curated library of 3,000+ highly-rated games with official covers and technical metadata." 
            },
            { 
              icon: <Zap className="text-amber-400" />, 
              title: "Instant Discovery", 
              desc: "Powerful multi-platform filters let you find the exact game for your current mood." 
            },
          ].map((f, i) => (
            <motion.div 
              key={f.title}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-10 rounded-3xl"
            >
              <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-6 border border-white/5 shadow-inner">
                {f.icon}
              </div>
              <h3 className="text-xl font-bold text-white mb-4">{f.title}</h3>
              <p className="text-gray-400 leading-relaxed text-sm">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Trending Section ── */}
      <section className="relative z-10 py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <h2 className="text-sm font-bold text-violet-400 tracking-widest uppercase mb-2">Editor's Choice</h2>
              <h3 className="text-4xl font-black text-white">TOP RATED TITLES</h3>
            </div>
            <Link to="/explore" className="group flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm font-bold">
              VIEW FULL LIBRARY
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="aspect-[3/4] bg-white/5 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {topGames.map((game, i) => (
                <motion.div
                  key={game.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                >
                  <GameCard game={game} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
