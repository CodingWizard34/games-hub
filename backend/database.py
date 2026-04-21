"""
database.py - SQLite database setup using SQLAlchemy ORM.
Initializes tables and seeds sample game data.
"""

from sqlalchemy import create_engine, Column, Integer, String, Float, Text, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship

# SQLite for portability; swap URL for PostgreSQL/MySQL in production
DATABASE_URL = "sqlite:///./gamerecommender.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


# ─── ORM Models ──────────────────────────────────────────────────────────────

class User(Base):
    __tablename__ = "users"
    id            = Column(Integer, primary_key=True, index=True)
    name          = Column(String, nullable=False)
    email         = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    ratings       = relationship("Rating", back_populates="user")
    reviews       = relationship("Review", back_populates="user")


class Game(Base):
    __tablename__ = "games"
    id          = Column(Integer, primary_key=True, index=True)
    title       = Column(String, nullable=False)
    genre       = Column(String, nullable=False)       # comma-separated tags
    platform    = Column(String, nullable=False)
    avg_rating  = Column(Float, default=0.0)
    description = Column(Text, default="")
    image_url   = Column(String, default="")
    year        = Column(Integer, default=2020)
    developer   = Column(String, default="")           # dev studio name(s)
    publisher   = Column(String, default="")           # publisher name(s)
    ratings     = relationship("Rating", back_populates="game")
    reviews     = relationship("Review", back_populates="game")


class Rating(Base):
    __tablename__ = "ratings"
    id      = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    game_id = Column(Integer, ForeignKey("games.id"))
    rating  = Column(Float, nullable=False)   # 1.0 – 5.0
    user    = relationship("User", back_populates="ratings")
    game    = relationship("Game", back_populates="ratings")


class Review(Base):
    __tablename__ = "reviews"
    id      = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    game_id = Column(Integer, ForeignKey("games.id"))
    comment = Column(Text, nullable=False)
    user    = relationship("User", back_populates="reviews")
    game    = relationship("Game", back_populates="reviews")


# ─── DB Dependency ────────────────────────────────────────────────────────────

def get_db():
    """FastAPI dependency that yields a DB session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ─── Seeding ──────────────────────────────────────────────────────────────────

SAMPLE_GAMES = [
    {"title": "The Witcher 3", "genre": "RPG,Open World,Fantasy", "platform": "PC,PS4,Xbox",
     "avg_rating": 4.9, "year": 2015, "description": "Epic open-world RPG with rich storytelling.",
     "image_url": "https://placehold.co/400x300/1a1a2e/e94560?text=Witcher+3"},
    {"title": "Elden Ring", "genre": "Action RPG,Souls-like,Fantasy", "platform": "PC,PS5,Xbox",
     "avg_rating": 4.8, "year": 2022, "description": "Challenging open-world action RPG from FromSoftware.",
     "image_url": "https://placehold.co/400x300/1a1a2e/e94560?text=Elden+Ring"},
    {"title": "Cyberpunk 2077", "genre": "RPG,Open World,Sci-Fi", "platform": "PC,PS5,Xbox",
     "avg_rating": 4.3, "year": 2020, "description": "Futuristic open-world RPG set in Night City.",
     "image_url": "https://placehold.co/400x300/1a1a2e/e94560?text=Cyberpunk"},
    {"title": "Hades", "genre": "Roguelike,Action,Indie", "platform": "PC,Switch,PS4",
     "avg_rating": 4.7, "year": 2020, "description": "Award-winning roguelike dungeon crawler.",
     "image_url": "https://placehold.co/400x300/1a1a2e/e94560?text=Hades"},
    {"title": "God of War", "genre": "Action,Adventure,Mythology", "platform": "PS4,PS5,PC",
     "avg_rating": 4.8, "year": 2018, "description": "Kratos and Atreus journey through Norse mythology.",
     "image_url": "https://placehold.co/400x300/1a1a2e/e94560?text=God+of+War"},
    {"title": "Hollow Knight", "genre": "Metroidvania,Indie,Action", "platform": "PC,Switch,PS4",
     "avg_rating": 4.7, "year": 2017, "description": "Beautiful hand-drawn metroidvania adventure.",
     "image_url": "https://placehold.co/400x300/1a1a2e/e94560?text=Hollow+Knight"},
    {"title": "Red Dead Redemption 2", "genre": "Open World,Action,Western", "platform": "PC,PS4,Xbox",
     "avg_rating": 4.9, "year": 2018, "description": "Epic Western adventure with stunning realism.",
     "image_url": "https://placehold.co/400x300/1a1a2e/e94560?text=RDR2"},
    {"title": "Stardew Valley", "genre": "Simulation,Indie,RPG", "platform": "PC,Switch,Mobile",
     "avg_rating": 4.8, "year": 2016, "description": "Relaxing farming simulation RPG.",
     "image_url": "https://placehold.co/400x300/1a1a2e/e94560?text=Stardew"},
    {"title": "Celeste", "genre": "Platformer,Indie,Challenging", "platform": "PC,Switch,PS4",
     "avg_rating": 4.7, "year": 2018, "description": "Precise platformer with a heartfelt story.",
     "image_url": "https://placehold.co/400x300/1a1a2e/e94560?text=Celeste"},
    {"title": "Dark Souls 3", "genre": "Action RPG,Souls-like,Fantasy", "platform": "PC,PS4,Xbox",
     "avg_rating": 4.6, "year": 2016, "description": "Demanding action RPG with intricate world design.",
     "image_url": "https://placehold.co/400x300/1a1a2e/e94560?text=DS3"},
    {"title": "Minecraft", "genre": "Sandbox,Survival,Creative", "platform": "PC,Switch,Mobile,Xbox",
     "avg_rating": 4.6, "year": 2011, "description": "Infinite sandbox world for building and exploration.",
     "image_url": "https://placehold.co/400x300/1a1a2e/e94560?text=Minecraft"},
    {"title": "Sekiro", "genre": "Action,Souls-like,Ninja", "platform": "PC,PS4,Xbox",
     "avg_rating": 4.7, "year": 2019, "description": "Precise sword combat in feudal Japan.",
     "image_url": "https://placehold.co/400x300/1a1a2e/e94560?text=Sekiro"},
    {"title": "Disco Elysium", "genre": "RPG,Narrative,Mystery", "platform": "PC,PS5",
     "avg_rating": 4.8, "year": 2019, "description": "Groundbreaking narrative RPG detective game.",
     "image_url": "https://placehold.co/400x300/1a1a2e/e94560?text=Disco+Elysium"},
    {"title": "Fortnite", "genre": "Battle Royale,Shooter,Multiplayer", "platform": "PC,PS5,Xbox,Mobile",
     "avg_rating": 3.8, "year": 2017, "description": "Popular battle royale shooter with building mechanics.",
     "image_url": "https://placehold.co/400x300/1a1a2e/e94560?text=Fortnite"},
    {"title": "FIFA 24", "genre": "Sports,Simulation,Multiplayer", "platform": "PC,PS5,Xbox",
     "avg_rating": 3.5, "year": 2023, "description": "Annual football simulation game.",
     "image_url": "https://placehold.co/400x300/1a1a2e/e94560?text=FIFA+24"},
]


def init_db():
    """Create all tables and seed the database with sample games."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # Only seed if games table is empty
        if db.query(Game).count() == 0:
            for g in SAMPLE_GAMES:
                db.add(Game(**g))
            db.commit()
            print(f"✅ Seeded {len(SAMPLE_GAMES)} games")
    finally:
        db.close()
