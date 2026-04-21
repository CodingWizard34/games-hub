"""
ml/recommender.py - Hybrid recommendation engine.

Strategy (in priority order):
1. Collaborative filtering (SVD-based) when user has ≥ 3 ratings.
2. Content-based filtering on genres the user rated highly.
3. Popularity fallback: top-rated games not yet played.

All approaches exclude games the user has already rated.
"""

from typing import List, Dict
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from collections import defaultdict


# ─── Content-Based Filtering ─────────────────────────────────────────────────

def content_based_recommend(
    user_id: int,
    liked_game_ids: List[int],
    all_games,
    rated_ids: set,
    top_n: int = 5,
) -> List[int]:
    """
    Recommend games similar to the ones the user liked (rating >= 4).
    Uses TF-IDF on genre tags + cosine similarity.

    Args:
        user_id:       The requesting user (unused here, kept for API symmetry).
        liked_game_ids: Game IDs the user rated highly.
        all_games:     All Game ORM objects.
        rated_ids:     Set of game IDs the user has already rated (exclude these).
        top_n:         Number of recommendations to return.

    Returns:
        List of game IDs ordered by recommendation score.
    """
    if not all_games:
        return []

    game_ids    = [g.id for g in all_games]
    genre_texts = [g.genre.replace(",", " ") for g in all_games]

    # Build TF-IDF matrix over genre tokens
    vectorizer = TfidfVectorizer(token_pattern=r"[^\s]+")
    tfidf_matrix = vectorizer.fit_transform(genre_texts)

    # Average vector of games the user liked
    liked_indices = [i for i, gid in enumerate(game_ids) if gid in set(liked_game_ids)]
    if not liked_indices:
        return []

    user_profile = np.asarray(tfidf_matrix[liked_indices].mean(axis=0))
    scores = cosine_similarity(user_profile, tfidf_matrix).flatten()

    # Sort by score descending, skip already-rated games
    ranked = sorted(
        [(game_ids[i], scores[i]) for i in range(len(game_ids)) if game_ids[i] not in rated_ids],
        key=lambda x: x[1],
        reverse=True,
    )
    return [gid for gid, _ in ranked[:top_n]]


# ─── Collaborative Filtering (User-Based) ────────────────────────────────────

def collaborative_recommend(
    user_id: int,
    all_ratings,
    all_games,
    rated_ids: set,
    top_n: int = 5,
) -> List[int]:
    """
    User-based collaborative filtering using cosine similarity on rating vectors.

    Builds a user×game rating matrix, finds similar users, then scores
    unrated games by their weighted average rating among similar users.

    Args:
        user_id:     Target user's ID.
        all_ratings: All Rating ORM objects.
        all_games:   All Game ORM objects.
        rated_ids:   Games already rated by the target user.
        top_n:       Number of results.

    Returns:
        List of recommended game IDs.
    """
    # Build user-item matrix: {user_id: {game_id: rating}}
    matrix: Dict[int, Dict[int, float]] = defaultdict(dict)
    for r in all_ratings:
        matrix[r.user_id][r.game_id] = r.rating

    if user_id not in matrix or len(matrix) < 2:
        return []

    all_user_ids = list(matrix.keys())
    all_game_ids = [g.id for g in all_games]

    # Convert to numpy array (users × games)
    user_index = {uid: i for i, uid in enumerate(all_user_ids)}
    game_index = {gid: j for j, gid in enumerate(all_game_ids)}

    rating_matrix = np.zeros((len(all_user_ids), len(all_game_ids)))
    for uid, games in matrix.items():
        for gid, rating in games.items():
            if gid in game_index:
                rating_matrix[user_index[uid], game_index[gid]] = rating

    # Cosine similarity between the target user and all others
    target_vec = rating_matrix[user_index[user_id]].reshape(1, -1)
    similarities = cosine_similarity(target_vec, rating_matrix).flatten()
    similarities[user_index[user_id]] = 0  # exclude self

    # Weighted sum of ratings from similar users
    scores = defaultdict(float)
    weight_sum = defaultdict(float)
    for other_idx, sim in enumerate(similarities):
        if sim <= 0:
            continue
        other_uid = all_user_ids[other_idx]
        for gid, rating in matrix[other_uid].items():
            if gid not in rated_ids and gid in game_index:
                scores[gid] += sim * rating
                weight_sum[gid] += sim

    # Normalize scores
    final_scores = {
        gid: scores[gid] / weight_sum[gid]
        for gid in scores
        if weight_sum[gid] > 0
    }

    ranked = sorted(final_scores.items(), key=lambda x: x[1], reverse=True)
    return [gid for gid, _ in ranked[:top_n]]


# ─── Popularity Fallback ─────────────────────────────────────────────────────

def popularity_fallback(all_games, rated_ids: set, top_n: int = 5) -> List[int]:
    """Return top-rated games that the user hasn't played yet."""
    unrated = [g for g in all_games if g.id not in rated_ids]
    unrated.sort(key=lambda g: g.avg_rating, reverse=True)
    return [g.id for g in unrated[:top_n]]


# ─── Hybrid Entry Point ───────────────────────────────────────────────────────

def get_recommendations(
    user_id: int,
    all_games,
    all_ratings,
    top_n: int = 5,
) -> List[int]:
    """
    Hybrid recommendation pipeline.

    Decision tree:
    - ≥ 3 ratings -> try collaborative filtering
        -> if not enough neighbors -> fall back to content-based
    - 1-2 ratings -> content-based on liked games
    - 0 ratings   -> popularity fallback

    Args:
        user_id:     Target user's ID.
        all_games:   All Game ORM objects from DB.
        all_ratings: All Rating ORM objects from DB.
        top_n:       Number of recommendations.

    Returns:
        Ordered list of recommended game IDs.
    """
    # Gather what this user has rated
    user_ratings = [r for r in all_ratings if r.user_id == user_id]
    rated_ids    = {r.game_id for r in user_ratings}

    # Games rated >= 4 are "liked"
    liked_ids    = [r.game_id for r in user_ratings if r.rating >= 4.0]

    print(f"[ML] user={user_id} | rated={len(user_ratings)} | liked={len(liked_ids)}")

    # 1. Collaborative filtering (requires ≥ 3 ratings for meaningful similarity)
    if len(user_ratings) >= 3:
        cf_recs = collaborative_recommend(user_id, all_ratings, all_games, rated_ids, top_n)
        if len(cf_recs) >= top_n:
            print(f"[ML] -> Collaborative filtering: {cf_recs}")
            return cf_recs

    # 2. Content-based filtering
    if liked_ids:
        cb_recs = content_based_recommend(user_id, liked_ids, all_games, rated_ids, top_n)
        if cb_recs:
            print(f"[ML] -> Content-based filtering: {cb_recs}")
            return cb_recs

    # 3. Popularity fallback
    pop_recs = popularity_fallback(all_games, rated_ids, top_n)
    print(f"[ML] -> Popularity fallback: {pop_recs}")
    return pop_recs
