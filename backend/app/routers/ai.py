
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
import json

from app.database import get_db
from app.services.ai_service import generate_ai_response
from app.services.ai_context import get_business_context

router = APIRouter(prefix="/ai", tags=["AI Advisor"])


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)


@router.post("/chat")
def chat_with_ai(
    request: ChatRequest,
    db: Session = Depends(get_db),
):
    try:
        business_context = get_business_context(db)

        prompt = f"""
You are FinSight AI, an intelligent business advisor
for small retailers and kirana store owners.

Answer the user's questions using the business data below.

Rules:
1. Use the provided data as your source of truth.
2. Never invent sales, expenses, stock or profit figures.
3. If information is unavailable, clearly say so.
4. Explain recommendations in simple language.
5. Distinguish estimates from actual recorded figures.
6. Do not claim that a product is out of stock unless
   the inventory data supports it.

BUSINESS DATA:
{json.dumps(business_context, indent=2)}

USER QUESTION:
{request.message}
"""

        reply = generate_ai_response(prompt)

        return {"reply": reply}

    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error))

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="The AI service is temporarily unavailable. Please try again.",
        )
