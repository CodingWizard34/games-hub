"""
routers/games.py - Game listing and detail endpoints.
Supports filtering by genre, platform, and minimum rating.
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db, Game, Review
from schemas import GameOut, GameDetailOut, GameCreate

router = APIRouter()


@router.get("/", response_model=List[GameOut])
def list_games(
    genre: Optional[str]    = Query(None, description="Filter by genre tag"),
    platform: Optional[str] = Query(None, description="Filter by platform"),
    min_rating: Optional[float] = Query(None, description="Minimum avg rating"),
    db: Session = Depends(get_db),
):
    """
    Return all games with optional filtering.
    Genre and platform use case-insensitive substring matching.
    """
    query = db.query(Game)

    if genre:
        query = query.filter(Game.genre.ilike(f"%{genre}%"))
    if platform:
        query = query.filter(Game.platform.ilike(f"%{platform}%"))
    if min_rating is not None:
        query = query.filter(Game.avg_rating >= min_rating)

    return query.order_by(Game.avg_rating.desc()).all()


@router.post("/", response_model=GameOut)
def create_game(game: GameCreate, db: Session = Depends(get_db)):
    """
    Add a new game to the database.
    """
    new_game = Game(**game.dict())
    db.add(new_game)
    db.commit()
    db.refresh(new_game)
    return new_game


@router.get("/{game_id}", response_model=GameDetailOut)
def game_detail(game_id: int, db: Session = Depends(get_db)):
    """
    Return a single game with its reviews and reviewer info.
    """
    game = db.query(Game).filter(Game.id == game_id).first()
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    return game
