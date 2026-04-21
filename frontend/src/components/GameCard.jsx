/**
 * GameCard.jsx - Premium game tile with hover animations and glassmorphism.
 */

import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Star, Calendar, Monitor } from "lucide-react";
import StarRating from "./StarRating";

export default function GameCard({ game }) {
  const genres = game.genre.split(",").slice(0, 2);

  return (
    <motion.div
      whileHover={{ y: -8 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      <Link
        to={`/games/${game.id}`}
        className="group block glass-card rounded-2xl overflow-hidden h-full flex flex-col"
      >
        {/* Cover image */}
        <div className="relative overflow-hidden aspect-[3/4]">
          <motion.img
            src={game.image_url || `https://placehold.co/400x600/0f0f1a/a855f7?text=${encodeURIComponent(game.title)}`}
            alt={game.title}
            className="w-full h-full object-cover"
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.6 }}
          />
          
          {/* Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
          
          {/* Year badge */}
          <div className="absolute top-3 right-3 glass px-2 py-1 rounded-lg flex items-center gap-1.5 backdrop-blur-md border-white/10">
            <Calendar size={12} className="text-violet-400" />
            <span className="text-[10px] font-bold text-white uppercase tracking-wider">
              {game.year}
            </span>
          </div>
          
          {/* Rating Floater */}
          <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-yellow-400/90 text-gray-900 px-2 py-0.5 rounded-lg text-xs font-black shadow-lg">
            <Star size={12} fill="currentColor" />
            {game.avg_rating.toFixed(1)}
          </div>
        </div>

        {/* Info Area */}
        <div className="p-4 flex-1 flex flex-col">
          <h3 className="font-bold text-white text-sm md:text-base leading-tight mb-2 group-hover:text-violet-400 transition-colors line-clamp-2">
            {game.title}
          </h3>

          {/* Genre tags */}
          <div className="flex flex-wrap gap-1 mb-3">
            {genres.map((g) => (
              <span
                key={g}
                className="text-[10px] bg-white/5 text-gray-400 border border-white/5 px-2 py-0.5 rounded-md"
              >
                {g.trim()}
              </span>
            ))}
          </div>

          <div className="mt-auto pt-3 border-t border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-gray-500">
              <Monitor size={12} />
              <span className="text-[10px] font-medium uppercase tracking-tighter truncate max-w-[80px]">
                {game.platform.split(",")[0]}
              </span>
            </div>
            
            <motion.span 
              initial={{ x: 10, opacity: 0 }}
              whileHover={{ x: 0, opacity: 1 }}
              className="text-[10px] font-bold text-violet-400 hidden group-hover:block"
            >
              DETAILS →
            </motion.span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
