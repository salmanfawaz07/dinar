"""
StyleSense FastAPI Backend
Run: uvicorn main:app --reload --port 8000
"""

from fastapi import FastAPI, HTTPException, Depends, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import Optional, List
import os, json, httpx
from datetime import datetime

app = FastAPI(title="StyleSense API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

# ─── ENV VARIABLES ───────────────────────────────────────────
GEMINI_API_KEY  = os.getenv("GEMINI_API_KEY", "")
GROQ_API_KEY    = os.getenv("GROQ_API_KEY", "")
HF_API_KEY      = os.getenv("HUGGINGFACE_API_KEY", "")
DATABASE_URL    = os.getenv("DATABASE_URL", "postgresql://user:pass@localhost/stylesense")

# ─── MODELS ──────────────────────────────────────────────────
class UserProfile(BaseModel):
    name: str
    email: str
    height: Optional[float] = None
    weight: Optional[float] = None
    skin_tone: Optional[str] = None
    chest: Optional[float] = None
    waist: Optional[float] = None
    shoulders: Optional[float] = None
    hips: Optional[float] = None
    leg_length: Optional[float] = None

class OutfitRequest(BaseModel):
    occasion: str
    weather: str
    mood: str
    user_profile: Optional[UserProfile] = None

class WardrobeItem(BaseModel):
    image_url: Optional[str] = None
    category: str
    color: str
    clothing_type: str
    name: str

class ChatMessage(BaseModel):
    message: str
    user_id: str
    conversation_history: Optional[List[dict]] = []

class TrendItem(BaseModel):
    title: str
    description: str
    tags: List[str]
    image_url: Optional[str] = None

# ─── AUTH HELPER ─────────────────────────────────────────────
async def verify_firebase_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Verify Firebase JWT token. In production, use firebase-admin SDK."""
    token = credentials.credentials
    if not token:
        raise HTTPException(status_code=401, detail="No token provided")
    # In production: firebase_admin.auth.verify_id_token(token)
    return {"uid": "demo_user", "email": "demo@stylesense.ai"}

# ─── ROUTES: AUTH ─────────────────────────────────────────────
@app.post("/api/auth/verify")
async def verify_auth(user = Depends(verify_firebase_token)):
    return {"status": "authenticated", "user": user}

# ─── ROUTES: PROFILE ──────────────────────────────────────────
@app.post("/api/profile")
async def create_profile(profile: UserProfile, user = Depends(verify_firebase_token)):
    """Save user body profile to PostgreSQL"""
    # db.execute("INSERT INTO users (...) VALUES (...)")
    return {"status": "saved", "profile_id": "profile_001", "message": "Profile created successfully"}

@app.get("/api/profile/{user_id}")
async def get_profile(user_id: str, user = Depends(verify_firebase_token)):
    return {
        "id": user_id,
        "name": "Demo User",
        "height": 175,
        "weight": 70,
        "skin_tone": "Medium",
        "chest": 96,
        "waist": 80,
        "shoulders": 44,
        "hips": 98,
        "leg_length": 80,
    }

@app.put("/api/profile/{user_id}")
async def update_profile(user_id: str, profile: UserProfile, user = Depends(verify_firebase_token)):
    return {"status": "updated", "profile": profile.dict()}

# ─── ROUTES: AI OUTFIT GENERATION ─────────────────────────────
@app.post("/api/generate/outfit")
async def generate_outfit(request: OutfitRequest, user = Depends(verify_firebase_token)):
    """Generate outfit using Gemini AI"""
    
    profile = request.user_profile
    prompt = f"""You are a world-class personal stylist AI. Generate a complete outfit recommendation.

Context:
- Occasion: {request.occasion}
- Weather: {request.weather}  
- Mood/Vibe: {request.mood}
{f"- Height: {profile.height}cm" if profile else ""}
{f"- Weight: {profile.weight}kg" if profile else ""}
{f"- Skin tone: {profile.skin_tone}" if profile else ""}

Return ONLY a JSON object with this exact structure:
{{
  "top": "detailed top item description",
  "bottom": "detailed bottom item description", 
  "shoes": "detailed shoes description",
  "accessories": "detailed accessories description",
  "vibe": "2-3 word style vibe name",
  "styling_tip": "one actionable styling tip",
  "color_palette": ["color1", "color2", "color3"]
}}"""

    if not GEMINI_API_KEY:
        # Demo fallback
        return {
            "top": "Crisp white linen Oxford shirt (slightly oversized)",
            "bottom": "Slim-fit navy chinos, rolled once at the ankle",
            "shoes": "Tan leather loafers — no socks for that effortless look",
            "accessories": "Brown leather watch + slim silver bracelet",
            "vibe": "Smart Casual",
            "styling_tip": "Tuck the shirt halfway in the front for intentional asymmetry.",
            "color_palette": ["#F5F5F0", "#1B2A4A", "#C4A882"],
            "source": "demo"
        }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key={GEMINI_API_KEY}",
                json={"contents": [{"parts": [{"text": prompt}]}]},
                timeout=30.0
            )
            data = response.json()
            text = data["candidates"][0]["content"]["parts"][0]["text"]
            # Strip markdown fences if present
            text = text.strip().strip("```json").strip("```").strip()
            outfit = json.loads(text)
            outfit["source"] = "gemini"
            return outfit
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI generation failed: {str(e)}")

# ─── ROUTES: AI STYLIST CHAT ───────────────────────────────────
@app.post("/api/chat/stylist")
async def stylist_chat(body: ChatMessage, user = Depends(verify_firebase_token)):
    """AI stylist chat powered by Groq LLM"""
    
    system_prompt = """You are StyleSense, a world-class AI personal stylist. You have access to the user's wardrobe, body measurements, and style preferences. Give specific, actionable, personalized fashion advice. Keep responses concise but insightful. Use fashion terminology naturally. Be warm and encouraging."""

    if not GROQ_API_KEY:
        return {
            "response": "I'd recommend a monochromatic look — it's elegant, effortless, and always appropriate. Try all-navy or all-cream. The trick is varying textures to keep it interesting. Layer a matte fabric with something with a subtle sheen. You'll look incredibly put-together. ✨",
            "source": "demo"
        }

    try:
        messages = [{"role": "system", "content": system_prompt}]
        for msg in (body.conversation_history or []):
            messages.append({"role": msg.get("role", "user"), "content": msg.get("content", "")})
        messages.append({"role": "user", "content": body.message})

        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={"Authorization": f"Bearer {GROQ_API_KEY}", "Content-Type": "application/json"},
                json={"model": "llama3-8b-8192", "messages": messages, "max_tokens": 400},
                timeout=30.0
            )
            data = response.json()
            return {
                "response": data["choices"][0]["message"]["content"],
                "source": "groq"
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat failed: {str(e)}")

# ─── ROUTES: CLOTHING DETECTION ────────────────────────────────
@app.post("/api/wardrobe/detect")
async def detect_clothing(file: UploadFile = File(...), user = Depends(verify_firebase_token)):
    """Detect clothing type from image using HuggingFace"""
    
    image_bytes = await file.read()
    
    if not HF_API_KEY:
        return {
            "detected_type": "Casual T-Shirt",
            "confidence": 0.91,
            "color": "White",
            "category": "Tops",
            "source": "demo"
        }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api-inference.huggingface.co/models/microsoft/resnet-50",
                headers={"Authorization": f"Bearer {HF_API_KEY}"},
                content=image_bytes,
                timeout=30.0
            )
            results = response.json()
            top_result = results[0] if results else {}
            return {
                "detected_type": top_result.get("label", "Clothing Item"),
                "confidence": round(top_result.get("score", 0.85), 2),
                "source": "huggingface"
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Detection failed: {str(e)}")

# ─── ROUTES: WARDROBE ──────────────────────────────────────────
@app.get("/api/wardrobe/{user_id}")
async def get_wardrobe(user_id: str, user = Depends(verify_firebase_token)):
    """Get user's wardrobe from PostgreSQL"""
    return {
        "items": [
            {"id": 1, "name": "White Oversized Tee", "type": "T-Shirt", "color": "White", "category": "Tops", "detected_type": "White Cotton T-Shirt"},
            {"id": 2, "name": "Navy Slim Chinos", "type": "Pants", "color": "Navy", "category": "Bottoms", "detected_type": "Navy Chino Trousers"},
            {"id": 3, "name": "Black Leather Jacket", "type": "Jacket", "color": "Black", "category": "Outerwear", "detected_type": "Black Biker Jacket"},
        ],
        "total": 3
    }

@app.post("/api/wardrobe/{user_id}")
async def add_wardrobe_item(user_id: str, item: WardrobeItem, user = Depends(verify_firebase_token)):
    return {"status": "added", "item_id": f"item_{int(datetime.now().timestamp())}"}

@app.delete("/api/wardrobe/{user_id}/{item_id}")
async def delete_wardrobe_item(user_id: str, item_id: str, user = Depends(verify_firebase_token)):
    return {"status": "deleted", "item_id": item_id}

# ─── ROUTES: TRENDS ────────────────────────────────────────────
@app.get("/api/trends")
async def get_trends():
    return {"trends": [
        {"id": 1, "title": "Quiet Luxury", "description": "Understated elegance through neutral tones and fine fabrics.", "tags": ["Minimalist", "Premium", "SS2025"]},
        {"id": 2, "title": "Dopamine Dressing", "description": "Bold saturated colors to boost energy and confidence.", "tags": ["Colorful", "Bold", "Trending"]},
        {"id": 3, "title": "Neo-Gorpcore", "description": "Technical outdoor wear elevated to streetwear.", "tags": ["Functional", "Street", "AW2025"]},
    ]}

@app.post("/api/trends")
async def add_trend(trend: TrendItem, user = Depends(verify_firebase_token)):
    """Admin: Add new fashion trend"""
    return {"status": "added", "trend_id": f"trend_{int(datetime.now().timestamp())}"}

# ─── ROUTES: AVATAR ────────────────────────────────────────────
@app.post("/api/avatar/generate/{user_id}")
async def generate_avatar(user_id: str, user = Depends(verify_firebase_token)):
    """Generate avatar from user measurements using AI"""
    return {
        "avatar_url": f"/avatars/{user_id}_avatar.png",
        "body_type": "Athletic",
        "proportions": {"shoulder_hip_ratio": 1.1, "waist_hip_ratio": 0.8},
        "style_notes": "Balanced proportions work well with most silhouettes."
    }

# ─── ROUTES: OUTFITS ───────────────────────────────────────────
@app.get("/api/outfits/{user_id}")
async def get_saved_outfits(user_id: str, user = Depends(verify_firebase_token)):
    return {"outfits": [], "total": 0}

@app.post("/api/outfits/{user_id}")
async def save_outfit(user_id: str, outfit: dict, user = Depends(verify_firebase_token)):
    return {"status": "saved", "outfit_id": f"outfit_{int(datetime.now().timestamp())}"}

# ─── ROUTES: ADMIN ─────────────────────────────────────────────
@app.get("/api/admin/users")
async def admin_get_users(user = Depends(verify_firebase_token)):
    return {"users": [{"id": "u1", "name": "Alex R.", "email": "alex@demo.com", "items": 8}]}

@app.get("/api/admin/stats")
async def admin_stats():
    return {"total_users": 3, "total_outfits": 247, "total_wardrobe_items": 89, "active_trends": 6}

@app.get("/")
async def root():
    return {"message": "StyleSense API v1.0", "docs": "/docs", "status": "running"}
