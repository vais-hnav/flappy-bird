# Flappy Football

## Backend (FastAPI)
1. Install dependencies:
   ```
   pip install -r requirements.txt
   ```
2. Set up PostgreSQL and create a database (default: `flappybird`).
3. Set the `DATABASE_URL` environment variable if needed:
   ```
   export DATABASE_URL=postgresql+asyncpg://postgres:password@localhost:5432/flappybird
   ```
4. Run the backend:
   ```
   uvicorn backend.main:app --reload
   ```

## Frontend
1. Open `index.html` in your browser.
2. The game will connect to the backend at `http://localhost:8000` by default.

## Features
- Football-themed Flappy Bird game
- Submit your score and name
- View the top 10 leaderboard 