from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi.middleware.cors import CORSMiddleware
import models, schemas, crud
from database import engine, get_db

app = FastAPI()

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    async with engine.begin() as conn:
        await conn.run_sync(models.Base.metadata.create_all)

@app.post("/submit_score", response_model=schemas.ScoreOut)
async def submit_score(score: schemas.ScoreCreate, db: AsyncSession = Depends(get_db)):
    return await crud.add_score(db, score.player_name, score.score)

@app.get("/leaderboard", response_model=list[schemas.ScoreOut])
async def leaderboard(db: AsyncSession = Depends(get_db)):
    return await crud.get_top_scores(db) 