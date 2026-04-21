"""
routers/ratings.py - Submit or update a rating and/or review for a game.
Requires JWT authentication.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db, Rating, Review, Game, User
from schemas import RatingCreate, ReviewCreate
from auth_utils import get_current_user

router = APIRouter()


def _recalculate_avg(game: Game, db: Session):
    """Recompute and persist the average rating for a game."""
    ratings = db.query(Rating).filter(Rating.game_id == game.id).all()
    if ratings:
        game.avg_rating = round(sum(r.rating for r in ratings) / len(ratings), 2)
        db.commit()


@router.post("/")
def submit_rating(
    payload: RatingCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Submit or update a rating (1-5) for a game.
    If the user has already rated this game, the rating is updated.
    Recalculates the game's average rating on every submission.
    """
    if not (1.0 <= payload.rating <= 5.0):
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")

    game = db.query(Game).filter(Game.id == payload.game_id).first()
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")

    # Upsert: update existing rating or create new
    existing = db.query(Rating).filter(
        Rating.user_id == current_user.id,
        Rating.game_id == payload.game_id
    ).first()

    if existing:
        existing.rating = payload.rating
    else:
        db.add(Rating(user_id=current_user.id, game_id=payload.game_id, rating=payload.rating))

    db.commit()
    _recalculate_avg(game, db)
    return {"message": "Rating submitted", "new_avg": game.avg_rating}


@router.post("/review")
def submit_review(
    payload: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Submit a text review for a game.
    Each user can only have one review per game (updates if exists).
    """
    game = db.query(Game).filter(Game.id == payload.game_id).first()
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")

    existing = db.query(Review).filter(
        Review.user_id == current_user.id,
        Review.game_id == payload.game_id
    ).first()

    if existing:
        existing.comment = payload.comment
    else:
        db.add(Review(user_id=current_user.id, game_id=payload.game_id, comment=payload.comment))

    db.commit()
    return {"message": "Review submitted"}
