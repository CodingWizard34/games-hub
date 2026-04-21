/**
 * GameDetail.jsx - Premium game detail view with motion effects and glassmorphism.
 */

import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Star, 
  Calendar, 
  Monitor, 
  Building2, 
  MessageSquare, 
  ChevronLeft, 
  Info,
  Clock,
  ExternalLink,
  ShieldCheck
} from "lucide-react";
import { fetchGame, submitRating, submitReview } from "../services/api";
import { useAuth } from "../context/AuthContext";
import StarRating from "../components/StarRating";

export default function GameDetail() {
  const { id }               = useParams();
  const { user }             = useAuth();
  const [game, setGame]      = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]    = useState("");

  const [userRating, setUserRating]     = useState(0);
  const [ratingMsg, setRatingMsg]       = useState("");
  const [ratingLoading, setRatingLoading] = useState(false);

  const [comment, setComment]           = useState("");
  const [reviewMsg, setReviewMsg]       = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
    fetchGame(id)
      .then((res) => setGame(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleRating = async (val) => {
    if (!user) return;
    setUserRating(val);
    setRatingLoading(true);
    setRatingMsg("");
    try {
      const res = await submitRating(Number(id), val);
      setRatingMsg(`✅ Rating saved!`);
      setGame((g) => ({ ...g, avg_rating: res.data.new_avg }));
    } catch (e) {
      setRatingMsg(`❌ ${e.message}`);
    } finally {
      setRatingLoading(false);
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setReviewLoading(true);
    setReviewMsg("");
    try {
      await submitReview(Number(id), comment);
      setReviewMsg("✅ Review submitted!");
      setComment("");
      const res = await fetchGame(id);
      setGame(res.data);
    } catch (e) {
      setReviewMsg(`❌ ${e.message}`);
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#030712] flex items-center justify-center">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        className="w-12 h-12 border-4 border-violet-500/20 border-t-violet-500 rounded-full"
      />
    </div>
  );

  if (error || !game) return (
    <div className="min-h-screen bg-[#030712] flex items-center justify-center px-6">
      <div className="text-center glass-card p-12 rounded-3xl max-w-md w-full">
        <Info size={48} className="mx-auto text-red-400 mb-6" />
        <p className="text-xl font-bold text-white mb-6">{error || "Game not found"}</p>
        <Link to="/explore" className="btn-primary w-full inline-flex items-center justify-center gap-2">
          <ChevronLeft size={18} />
          Return to Library
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#030712] text-white">
      
      {/* ── Hero Banner ── */}
      <div className="relative h-[450px] md:h-[500px] overflow-hidden border-b border-white/5">
        <motion.img
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.3 }}
          transition={{ duration: 1 }}
          src={game.image_url || `https://placehold.co/1200x600/0f0f1a/a855f7?text=${encodeURIComponent(game.title)}`}
          alt=""
          className="w-full h-full object-cover blur-xl"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/80 to-transparent" />
        
        <div className="absolute inset-0">
          <div className="max-w-7xl mx-auto px-6 h-full flex flex-col justify-end pb-12">
            <motion.div 
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col md:flex-row gap-8 items-end md:items-center"
            >
              {/* Poster Art */}
              <div className="w-40 md:w-56 shrink-0 relative flex-shrink-0 group">
                <img
                  src={game.image_url || `https://placehold.co/400x600/0f0f1a/a855f7?text=${encodeURIComponent(game.title)}`}
                  alt={game.title}
                  className="w-full aspect-[3/4] object-cover rounded-2xl shadow-2xl ring-1 ring-white/20"
                />
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-violet-900/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>

              {/* Title Info */}
              <div className="flex-1 space-y-4">
                <div className="flex flex-wrap gap-2">
                  {game.genre.split(",").slice(0, 3).map((g) => (
                    <span key={g} className="text-[10px] font-black uppercase tracking-widest px-3 py-1 bg-violet-500/10 text-violet-400 border border-violet-500/20 rounded-full">
                      {g.trim()}
                    </span>
                  ))}
                </div>
                <h1 className="text-4xl md:text-6xl font-black tracking-tighter leading-tight">{game.title}</h1>
                <div className="flex flex-wrap items-center gap-6 text-gray-400 text-sm">
                  <div className="flex items-center gap-2">
                    <Star size={18} className="text-yellow-400" fill="currentColor" />
                    <span className="text-white font-black text-xl">{game.avg_rating.toFixed(1)}</span>
                    <span className="text-gray-500">/ 5.0</span>
                  </div>
                  <div className="hidden md:block w-px h-4 bg-white/10" />
                  <div className="flex items-center gap-2">
                    <Calendar size={16} />
                    {game.year}
                  </div>
                  <div className="hidden md:block w-px h-4 bg-white/10" />
                  <div className="flex items-center gap-2 max-w-[200px] truncate">
                    <Monitor size={16} />
                    {game.platform}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* ── Main Layout ── */}
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Column (8/12) */}
        <div className="lg:col-span-8 space-y-12">
          
          {/* About Section */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Info size={20} className="text-violet-500" />
              Intelligence Briefing
            </h2>
            <div className="glass-card p-8 rounded-3xl border-white/5 leading-relaxed text-gray-300 space-y-4">
              <p>{game.description}</p>
            </div>
          </motion.section>

          {/* Tags Section */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-xl font-bold mb-6">Metadata Keywords</h2>
            <div className="flex flex-wrap gap-2">
              {game.genre.split(",").map((g) => (
                <Link
                  key={g}
                  to={`/explore?genre=${g.trim()}`}
                  className="px-4 py-2 bg-white/5 hover:bg-violet-500/10 border border-white/5 hover:border-violet-500/30 text-gray-400 hover:text-violet-400 rounded-xl text-sm font-medium transition-all"
                >
                  {g.trim()}
                </Link>
              ))}
            </div>
          </motion.section>

          {/* Reviews List */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
              <MessageSquare size={20} className="text-violet-500" />
              Community Intel ({game.reviews?.length ?? 0})
            </h2>
            
            <div className="space-y-4">
              {game.reviews?.length === 0 ? (
                <div className="glass-card p-12 text-center rounded-3xl border-dashed">
                  <p className="text-gray-500">No transmissions recorded yet.</p>
                </div>
              ) : (
                game.reviews?.map((r, i) => (
                  <motion.div 
                    key={r.id} 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="glass-card p-6 rounded-2xl flex gap-4"
                  >
                    <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center font-bold text-white shadow-lg">
                      {r.user?.name?.[0]?.toUpperCase() ?? "?"}
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-white text-sm">
                        {r.user?.name ?? "Anonymous Operative"}
                      </p>
                      <p className="text-gray-400 text-sm leading-relaxed">{r.comment}</p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.section>
        </div>

        {/* Right Column (4/12) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Tech Specs Card */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-8 rounded-3xl space-y-6 border-violet-500/10"
          >
            <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-4">Technical Specs</h3>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <Monitor className="text-violet-500 shrink-0" size={20} />
                <div>
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Platform</p>
                  <p className="text-white font-medium">{game.platform}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <Clock className="text-violet-500 shrink-0" size={20} />
                <div>
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Release Year</p>
                  <p className="text-white font-medium">{game.year}</p>
                </div>
              </div>

              {game.developer && (
                <div className="flex items-start gap-4">
                  <Building2 className="text-violet-500 shrink-0" size={20} />
                  <div>
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Developer</p>
                    <p className="text-white font-medium">{game.developer}</p>
                  </div>
                </div>
              )}

              {game.publisher && game.publisher !== game.developer && (
                <div className="flex items-start gap-4">
                  <ShieldCheck className="text-violet-500 shrink-0" size={20} />
                  <div>
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Publisher</p>
                    <p className="text-white font-medium">{game.publisher}</p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* User Interaction Card */}
          <div className="space-y-4">
            {user ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* Rating Input */}
                <div className="glass-card p-8 rounded-3xl">
                  <h4 className="font-bold mb-4">Assign Rating</h4>
                  <StarRating value={userRating} onChange={handleRating} size="lg" />
                  <AnimatePresence>
                    {ratingMsg && (
                      <motion.p 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-xs mt-4 text-violet-400 font-bold"
                      >
                        {ratingMsg}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                {/* Review Input */}
                <div className="glass-card p-8 rounded-3xl">
                  <h4 className="font-bold mb-4">Submit Review</h4>
                  <form onSubmit={handleReview} className="space-y-4">
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Input field mission report..."
                      rows={4}
                      className="w-full bg-white/5 border border-white/5 focus:border-violet-500/50 text-white text-sm rounded-2xl p-4 transition-all outline-none resize-none"
                    />
                    <button
                      type="submit"
                      disabled={reviewLoading || !comment.trim()}
                      className="btn-primary w-full py-4"
                    >
                      {reviewLoading ? "Broadcasting..." : "Submit Mission Report"}
                    </button>
                    {reviewMsg && <p className="text-xs text-center text-gray-400">{reviewMsg}</p>}
                  </form>
                </div>
              </motion.div>
            ) : (
              <div className="glass-card p-8 rounded-3xl text-center space-y-6">
                <p className="text-gray-400 text-sm">Join the network to rate and review this transmission.</p>
                <Link to="/login" className="btn-primary w-full inline-block">
                  Authenticate User
                </Link>
              </div>
            )}
            
            <Link to="/explore" className="btn-secondary w-full inline-flex items-center justify-center gap-2">
              <ChevronLeft size={18} />
              Back to Catalog
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}

