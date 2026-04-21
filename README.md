# 🌌 GamesHub — Premium AI Game Recommender

GamesHub is a high-performance, full-stack web application designed for next-gen game discovery. Powered by a hybrid **Machine Learning engine** (Content-Based + Collaborative Filtering) and synced with the **IGDB database**, it helps users navigate a universe of over 3,000+ titles to find their next favorite obsession.

![GamesHub UI](https://placehold.co/1200x600/0a0a0f/8b5cf6?text=GamesHub+Dashboard+Mockup)

## 🚀 Key Features

*   **Massive Library**: 3,000+ PC and PlayStation titles with rich metadata (Developer, Publisher, Release Year).
*   **"Midnight Nebula" UI**: A premium, responsive dashboard built with **Glassmorphism**, custom animations (Framer Motion), and a sleek dark aesthetic.
*   **Hybrid AI Discovery**:
    *   **Collaborative Filtering**: Suggests games based on similar user behavior (unlocks at 3 ratings).
    *   **Content-Based Filtering**: Analyzes your favorite genres to find similar experiences.
    *   **Popularity Fallback**: Ensures new users always have great games to explore.
*   **Secure Auth**: JWT-based authentication with salted Bcrypt password hashing.
*   **Interactive Engine**: Rate games with a cinematic star system and write community reviews.

---

## 🛠️ Tech Stack

**Frontend:**
- React.js 18
- Tailwind CSS (Premium Glassmorphism System)
- Framer Motion (Sophisticated Animations)
- Lucide React (Iconography)

**Backend:**
- FastAPI (Python 3.11)
- SQLAlchemy (ORM)
- Scikit-Learn (ML Engine)
- SQLite (Local Database)

---

## 📁 Project Structure

```
game-recommender/
├── backend/                   # FastAPI Backend
│   ├── ml/                    # Hybrid Recommendation Logic
│   ├── routers/               # API Endpoints (Auth, Games, Ratings, Recs)
│   ├── scripts/               # IGDB Seeding & Management
│   ├── database.py            # SQLite Schema & Seeding
│   └── main.py                # App Entry Point
└── frontend/                  # React Frontend
    ├── src/
    │   ├── components/        # Reusable UI (GameCard, Navbar, etc.)
    │   ├── context/           # Auth & Global State
    │   ├── pages/             # Dashboard, Explore, GameDetail, etc.
    │   └── services/          # API Handlers (Axios)
    └── tailwind.config.js     # Custom Design Tokens
```

---

## ⚙️ Quick Start

### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/Scripts/activate  # Windows
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
*The database will auto-seed with 3,000 games on the first run.*

### 2. Frontend Setup
```bash
cd frontend
npm install
npm start
```
*App will run at http://localhost:3001*

---

## 🤖 ML Strategy Decision Tree
GamesHub intelligently switches strategies based on your activity:
1. **New User (0 ratings)** -> Popularity Fallback (Top Rated titles).
2. **Novice (1-2 ratings)** -> Content-Based Filtering (Tag similarity).
3. **Veteran (3+ ratings)** -> Collaborative Filtering (User-affinity modeling).

---

## 📝 License
This project is open-source under the MIT License.

---
*Built with passion for the gaming community.* 🎮✨
