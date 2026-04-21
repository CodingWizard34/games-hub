"""
seed_igdb.py - Fetches games from IGDB per genre for balanced coverage.
Targets PC (id=6), PS4 (id=48), PS5 (id=167).
Run once from the backend directory:
    python scripts/seed_igdb.py
"""

import sys, os, time, requests
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from database import Base, Game

# IGDB Credentials
CLIENT_ID     = "o49n85z1w8f7tx4gspuzsa0tmjofq8"
CLIENT_SECRET = "2sshfu37crlmk9zyzn9skqkulgxzuv"

# DB Setup
DATABASE_URL = "sqlite:///./gamerecommender.db"
engine       = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine)

PLATFORM_IDS   = [6, 48, 167]
PLATFORM_NAMES = {6: "PC", 48: "PS4", 167: "PS5"}

# IGDB genre IDs -> names
GENRE_TARGETS = {
    4:  "Fighting",
    5:  "Shooter",
    8:  "Platform",
    9:  "Puzzle",
    10: "Racing",
    11: "Real Time Strategy",
    12: "RPG",
    13: "Simulator",
    14: "Sport",
    15: "Strategy",
    16: "Turn-based strategy",
    25: "Hack and slash",
    31: "Adventure",
    32: "Indie",
    33: "Arcade",
}

PER_GENRE_LIMIT = 200   # games per genre (~3000 total)
BATCH_SIZE      = 100   # IGDB max — 1-2 calls per genre


def get_access_token():
    print("[AUTH] Authenticating with Twitch...")
    resp = requests.post(
        "https://id.twitch.tv/oauth2/token",
        params={
            "client_id":     CLIENT_ID,
            "client_secret": CLIENT_SECRET,
            "grant_type":    "client_credentials",
        },
        timeout=15,
    )
    resp.raise_for_status()
    token = resp.json()["access_token"]
    print("[OK] Token obtained.\n")
    return token


def igdb_post(endpoint, body, token):
    headers = {
        "Client-ID":     CLIENT_ID,
        "Authorization": f"Bearer {token}",
    }
    resp = requests.post(
        f"https://api.igdb.com/v4/{endpoint}",
        headers=headers,
        data=body,
        timeout=20,
    )
    resp.raise_for_status()
    return resp.json()


def cover_url(cover: dict) -> str:
    if not cover or "url" not in cover:
        return ""
    url = cover["url"]
    url = "https:" + url if url.startswith("//") else url
    url = url.replace("t_thumb",          "t_cover_big")
    url = url.replace("t_cover_small",    "t_cover_big")
    url = url.replace("t_screenshot_med", "t_cover_big")
    return url


def fetch_genre_batch(token, genre_id: int, offset: int) -> list:
    platform_filter = "(" + ",".join(str(p) for p in PLATFORM_IDS) + ")"
    body = (
        f"fields name, summary, genres.name, platforms.id, "
        f"cover.url, first_release_date, total_rating, "
        f"involved_companies.developer, involved_companies.publisher, involved_companies.company.name; "
        f"where genres = ({genre_id}) "
        f"& platforms = {platform_filter} "
        f"& cover != null "
        f"& summary != null "
        f"& version_parent = null; "
        f"sort total_rating desc; "
        f"limit {BATCH_SIZE}; "
        f"offset {offset};"
    )
    return igdb_post("games", body, token)


def map_game(raw: dict):
    genres_list    = [g["name"] for g in raw.get("genres", [])]
    platform_ids   = [p["id"] for p in raw.get("platforms", [])]
    platforms_list = [PLATFORM_NAMES[pid] for pid in platform_ids if pid in PLATFORM_NAMES]

    if not genres_list or not platforms_list:
        return None

    year = 2020
    ts   = raw.get("first_release_date")
    if ts:
        from datetime import datetime, timezone
        year = datetime.fromtimestamp(ts, tz=timezone.utc).year

    igdb_rating = raw.get("total_rating", 0) or 0
    avg_rating  = round(min(igdb_rating / 20.0, 5.0), 1)

    # Extract developers and publishers from involved_companies
    developers = []
    publishers = []
    for ic in raw.get("involved_companies", []):
        company_name = ic.get("company", {}).get("name", "")
        if not company_name:
            continue
        if ic.get("developer"):
            developers.append(company_name)
        if ic.get("publisher"):
            publishers.append(company_name)

    return {
        "title":       raw["name"],
        "genre":       ",".join(genres_list),
        "platform":    ",".join(platforms_list),
        "avg_rating":  avg_rating,
        "description": (raw.get("summary") or "")[:1000],
        "image_url":   cover_url(raw.get("cover", {})),
        "year":        year,
        "developer":   ", ".join(developers[:2]),   # max 2 studios
        "publisher":   ", ".join(publishers[:2]),   # max 2 publishers
    }


def run():
    token = get_access_token()

    seen_titles = set()
    all_games   = []

    for genre_id, genre_name in GENRE_TARGETS.items():
        print(f"[GENRE] Fetching '{genre_name}'...")
        genre_count = 0
        offset      = 0

        while genre_count < PER_GENRE_LIMIT:
            try:
                raw_batch = fetch_genre_batch(token, genre_id, offset)
            except Exception as exc:
                print(f"  [WARN] API error: {exc}")
                break

            if not raw_batch:
                break

            for raw in raw_batch:
                title = raw.get("name", "")
                if title in seen_titles:
                    continue
                mapped = map_game(raw)
                if mapped:
                    seen_titles.add(title)
                    all_games.append(mapped)
                    genre_count += 1
                    if genre_count >= PER_GENRE_LIMIT:
                        break

            offset += BATCH_SIZE
            time.sleep(0.05)   # minimal delay

        print(f"  -> {genre_count} games added for '{genre_name}'")

    if not all_games:
        print("[ERROR] No valid games fetched.")
        return

    total = len(all_games)
    print(f"\n[DB] Inserting {total} games...")
    db = SessionLocal()
    try:
        killed = db.query(Game).delete()
        print(f"[DB] Cleared {killed} old records.")
        db.bulk_insert_mappings(Game, all_games)
        db.commit()
        print(f"[DONE] Successfully imported {total} unique games across {len(GENRE_TARGETS)} genres!")
    except Exception as exc:
        db.rollback()
        print(f"[ERROR] DB error: {exc}")
    finally:
        db.close()


if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    run()
