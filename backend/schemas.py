"""
schemas.py - Pydantic models for request body validation and response serialization.
"""

from pydantic import BaseModel, EmailStr
from typing import Optional, List


# ─── Auth ─────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    name: str
    email: str
    class Config:
        orm_mode = True

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut


# ─── Games ────────────────────────────────────────────────────────────────────

class GameCreate(BaseModel):
    title: str
    genre: str
    platform: str
    avg_rating: float = 0.0
    description: str = ""
    image_url: str = ""
    year: int = 2024
    developer: str = ""
    publisher: str = ""

class GameOut(BaseModel):
    id: int
    title: str
    genre: str
    platform: str
    avg_rating: float
    description: str
    image_url: str
    year: int
    developer: str
    publisher: str
    class Config:
        orm_mode = True

class GameFilter(BaseModel):
    genre: Optional[str] = None
    platform: Optional[str] = None
    min_rating: Optional[float] = None


# ─── Ratings & Reviews ────────────────────────────────────────────────────────

class RatingCreate(BaseModel):
    game_id: int
    rating: float       # 1.0 – 5.0

class ReviewCreate(BaseModel):
    game_id: int
    comment: str

class ReviewOut(BaseModel):
    id: int
    user_id: int
    game_id: int
    comment: str
    user: UserOut
    class Config:
        orm_mode = True

class GameDetailOut(GameOut):
    reviews: List[ReviewOut] = []
    class Config:
        orm_mode = True
