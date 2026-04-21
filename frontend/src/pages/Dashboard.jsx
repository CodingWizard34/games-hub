/**
 * Dashboard.jsx - User dashboard showing personalized ML recommendations,
 * recently rated games, and user profile stats.
 */

import React, { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { fetchRecommendations, fetchMyRatedGames } from "../services/api";
import { useAuth } from "../context/AuthContext";
import GameCard from "../components/GameCard";

export default function Dashboard() {
  const { user } = useAuth();

  const [recommendations, setRecommendations] = useState([]);
  const [ratedGames, setRatedGames]           = useState([]);
  const [recLoading, setRecLoading]           = useState(true);
  const [ratedLoading, setRatedLoading]       = useState(true);
  const [recError, setRecError]               = useState("");

  // Redirect unauthenticated users
  if (!user) return <Navigate to="/login" replace />;

  useEffect(() => {
    // Fetch personalized recommendations
    fetchRecommendations(user.id)
      .then((res) => setRecommendations(res.data))
      .catch((e) => setRecError(e.message))
      .finally(() => setRecLoading(false));

    // Fetch games the user has rated
    fetchMyRatedGames()
      .then((res) => setRatedGames(res.data))
      .catch(console.error)
      .finally(() => setRatedLoading(false));
  }, [user.id]);

  const recStrategy =
    ratedGames.length >= 3 ? "Collaborative Filtering" :
    ratedGames.length >= 1 ? "Content-Based Filtering" :
    "Top Rated (rate games to personalise!)";

  return (
    <div className="min-h-screen bg-gray-950 text-white px-4 py-10">
      <div className="max-w-7xl mx-auto space-y-10">

        {/* ── Profile header ── */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-pink-600
                          flex items-center justify-center text-2xl font-black text-white shadow-lg">
            {user.name[0].toUpperCase()}
          </div>
          <div>
            <h1 className="text-3xl font-black text-white">Welcome back, {user.name}!</h1>
            <p className="text-gray-400 text-sm mt-1">{user.email}</p>
          </div>
          <div className="sm:ml-auto flex gap-4">
            <div className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-center">
              <p className="text-2xl font-black text-violet-400">{ratedGames.length}</p>
              <p className="text-xs text-gray-500">Games Rated</p>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-center">
              <p className="text-2xl font-black text-pink-400">{recommendations.length}</p>
              <p className="text-xs text-gray-500">Recommendations</p>
            </div>
          </div>
        </div>

        {/* ── Recommendations ── */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
            <div>
              <h2 className="text-xl font-black text-white">🤖 Recommended For You</h2>
              <p className="text-xs text-gray-500 mt-1">
                Strategy: <span className="text-violet-400 font-semibold">{recStrategy}</span>
              </p>
            </div>
            <Link to="/explore" className="text-sm text-violet-400 hover:text-violet-300">
              Browse all games →
            </Link>
          </div>

          {recError && (
            <div className="bg-red-900/30 border border-red-700 text-red-300 rounded-xl p-4 mb-4">
              {recError}
            </div>
          )}

          {recLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {Array(5).fill(0).map((_, i) => (
                <div key={i} className="h-64 bg-gray-900 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : recommendations.length === 0 ? (
            <div className="bg-gray-900 border border-gray-800 border-dashed rounded-2xl p-10 text-center">
              <div className="text-4xl mb-3">🎮</div>
              <p className="text-gray-400 mb-4">Rate some games to get personalised recommendations!</p>
              <Link
                to="/explore"
                className="inline-block px-6 py-2 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-lg text-sm transition-colors"
              >
                Explore Games
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {recommendations.map((game) => (
                <div key={game.id} className="relative">
                  <div className="absolute -top-2 -right-2 z-10 w-6 h-6 bg-violet-600 rounded-full 
                                  flex items-center justify-center text-xs font-bold text-white shadow">
                    ✨
                  </div>
                  <GameCard game={game} />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ── How recommendations improve ── */}
        {ratedGames.length < 3 && (
          <div className="bg-violet-900/20 border border-violet-800 rounded-2xl p-5">
            <h3 className="font-bold text-violet-300 mb-2">📈 Improve Your Recommendations</h3>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-gray-800 rounded-full h-2">
                <div
                  className="bg-violet-500 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min((ratedGames.length / 3) * 100, 100)}%` }}
                />
              </div>
              <span className="text-xs text-gray-400">{ratedGames.length}/3 ratings for collaborative filtering</span>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Rate {3 - ratedGames.length} more game{3 - ratedGames.length !== 1 ? "s" : ""} to unlock collaborative filtering — our most accurate recommendation method.
            </p>
          </div>
        )}

        {/* ── Rated games ── */}
        {ratedGames.length > 0 && (
          <section>
            <h2 className="text-xl font-black text-white mb-5">⭐ Games You've Rated</h2>
            {ratedLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {Array(5).fill(0).map((_, i) => (
                  <div key={i} className="h-64 bg-gray-900 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {ratedGames.map((game) => (
                  <GameCard key={game.id} game={game} />
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
