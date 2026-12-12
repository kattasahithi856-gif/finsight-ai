
import os

from dotenv import load_dotenv
from google import genai

# Load environment variables from backend/.env
load_dotenv()

MODEL_NAME = "gemini-3.8-flash"


def get_gemini_client():
    """Create a Gemini client using the private API key."""
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is missing from backend/.env")

    return genai.Client(api_key=api_key)


def generate_ai_response(prompt: str) -> str:
    """Send a prompt to Gemini and return its response."""
    client = get_gemini_client()

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt,
    )

    return response.text or "I couldn't generate a response."
