"""
routers/recommendations.py - Returns personalized game recommendations.
Delegates to the ML engine for hybrid content + collaborative filtering.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db, Game, Rating, User
from schemas import GameOut
from auth_utils import get_current_user
from ml.recommender import get_recommendations

router = APIRouter()


@router.get("/{user_id}", response_model=List[GameOut])
def recommend(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Return top-5 personalized game recommendations for a user.
    - Uses collaborative filtering when the user has ≥3 ratings
    - Falls back to content-based filtering on genres they like
    - Falls back to top-rated games for new users
    """
    if current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Cannot fetch recommendations for another user")

    all_games   = db.query(Game).all()
    all_ratings = db.query(Rating).all()

    recommended_ids = get_recommendations(user_id, all_games, all_ratings, top_n=5)

    # Preserve recommendation order
    game_map = {g.id: g for g in all_games}
    return [game_map[gid] for gid in recommended_ids if gid in game_map]


@router.get("/me/rated", response_model=List[GameOut])
def my_rated_games(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return games the current user has already rated."""
    rated_game_ids = [r.game_id for r in db.query(Rating).filter(Rating.user_id == current_user.id).all()]
    return db.query(Game).filter(Game.id.in_(rated_game_ids)).all()
