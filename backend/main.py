"""
Game Recommender - FastAPI Backend Entry Point
Initializes the app, registers routers, and configures middleware.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import games, auth, ratings, recommendations
from database import init_db

app = FastAPI(
    title="Game Recommender API",
    description="AI-powered game recommendation system",
    version="1.0.0"
)

# Allow requests from the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all route groups
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(games.router, prefix="/games", tags=["Games"])
app.include_router(ratings.router, prefix="/rate", tags=["Ratings"])
app.include_router(recommendations.router, prefix="/recommend", tags=["Recommendations"])


@app.on_event("startup")
async def startup_event():
    """Initialize the database and seed data on startup."""
    init_db()


@app.get("/")
def root():
    return {"message": "Game Recommender API is running 🎮"}
