from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from models import Score

async def add_score(db: AsyncSession, player_name: str, score: int):
    new_score = Score(player_name=player_name, score=score)
    db.add(new_score)
    await db.commit()
    await db.refresh(new_score)
    return new_score

async def get_top_scores(db: AsyncSession, limit: int = 10):
    result = await db.execute(
        select(Score).order_by(Score.score.desc(), Score.created_at).limit(limit)
    )
    return result.scalars().all() 