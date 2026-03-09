# ============================================================
# StyleSense – AI Fashion Recommendation System
# Complete Setup Guide
# ============================================================

## Stack Overview
- **Frontend**: React + Next.js + Tailwind CSS
- **Backend**: FastAPI (Python)
- **Database**: PostgreSQL
- **Auth**: Firebase Authentication
- **AI**: Gemini API · HuggingFace · Groq LLM

---

## Quick Start (Demo Mode)

The app works immediately in **Demo Mode** without any API keys.
All AI responses use realistic mock data so you can explore the full UX.

### 1. Run the React App (Frontend Only)

The `StyleSense.jsx` file is a complete standalone React artifact.
Open it directly in the Claude artifact renderer — no setup needed.

**Or run locally:**
```bash
npx create-next-app@latest stylesense --js --tailwind --no-app
cd stylesense
cp ../StyleSense.jsx pages/index.js   # or use as component
npm run dev
# → http://localhost:3000
```

**Demo Logins:**
- Regular user: any email (e.g. `user@demo.com`)
- Admin panel: any email with "admin" (e.g. `admin@stylesense.com`)

---

## Full Stack Setup

### 2. PostgreSQL Database

```bash
# Install & start PostgreSQL
brew install postgresql && brew services start postgresql  # macOS
# OR: sudo apt install postgresql && sudo service postgresql start  # Linux

# Create database and run schema
createdb stylesense
psql -d stylesense -f database/schema.sql
```

### 3. FastAPI Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install fastapi uvicorn httpx python-dotenv asyncpg
pip install firebase-admin python-multipart pillow

# Configure environment
cp .env.example .env
# Edit .env with your API keys

# Run server
uvicorn main:app --reload --port 8000
# → http://localhost:8000
# → http://localhost:8000/docs  (Swagger UI)
```

### 4. Next.js Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local
# Edit .env.local with your Firebase config
npm run dev
# → http://localhost:3000
```

---

## API Keys Setup

### Gemini AI (Outfit Generation)
1. Go to https://makersuite.google.com/app/apikey
2. Create API key
3. Add to `.env`: `GEMINI_API_KEY=AIza...`

### Groq (Fast LLM for Chat)
1. Go to https://console.groq.com
2. Create API key (free tier available)
3. Add to `.env`: `GROQ_API_KEY=gsk_...`

### HuggingFace (Clothing Detection)
1. Go to https://huggingface.co/settings/tokens
2. Create read token
3. Add to `.env`: `HUGGINGFACE_API_KEY=hf_...`

### Firebase Authentication
1. Go to https://console.firebase.google.com
2. Create project → Authentication → Enable Email/Google
3. Get web config from Project Settings
4. Add to `.env.local`

---

## Environment Variables

**backend/.env**
```
GEMINI_API_KEY=your_gemini_key_here
GROQ_API_KEY=your_groq_key_here
HUGGINGFACE_API_KEY=your_hf_key_here
DATABASE_URL=postgresql://postgres:password@localhost/stylesense
FIREBASE_PROJECT_ID=your_project_id
```

**frontend/.env.local**
```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## API Endpoints Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/verify | Verify Firebase token |
| POST | /api/profile | Create user profile |
| GET | /api/profile/{id} | Get user profile |
| PUT | /api/profile/{id} | Update profile |
| **POST** | **/api/generate/outfit** | **→ Gemini AI outfit generation** |
| **POST** | **/api/chat/stylist** | **→ Groq LLM chat** |
| **POST** | **/api/wardrobe/detect** | **→ HuggingFace image detection** |
| GET | /api/wardrobe/{id} | Get wardrobe items |
| POST | /api/wardrobe/{id} | Add wardrobe item |
| GET | /api/trends | Get fashion trends |
| POST | /api/trends | Admin: Add trend |
| POST | /api/avatar/generate/{id} | Generate avatar |
| GET | /api/admin/stats | Admin dashboard stats |

---

## Project Structure

```
stylesense/
├── StyleSense.jsx          ← Complete frontend (standalone React)
├── README.md
│
├── backend/
│   ├── main.py             ← FastAPI application
│   ├── .env.example
│   └── requirements.txt
│
├── database/
│   └── schema.sql          ← PostgreSQL schema + seed data
│
└── frontend/               ← Next.js app (if running full stack)
    ├── pages/
    │   └── index.js
    ├── .env.local.example
    └── package.json
```

---

## Feature Checklist

- [x] Landing page with hero, features, CTA
- [x] Email + Google authentication (Firebase)
- [x] Onboarding: body measurements + skin tone
- [x] Photo upload for avatar creation
- [x] Dashboard with stats and quick actions
- [x] AI Style Generator (Gemini API)
- [x] My Wardrobe with AI clothing detection (HuggingFace)
- [x] Trend Explorer with "Apply to Generator"
- [x] AI Stylist Chat (Groq LLM)
- [x] Profile management
- [x] Admin Panel (trends, users, wardrobe)
- [x] Avatar visualization with outfit layers
- [x] Demo mode (no API keys needed)

---

## Tech Notes

- The `StyleSense.jsx` file is a **complete, self-contained** React component
- All 9 pages/views are included in one file for easy deployment
- Demo mode uses realistic mock responses — identical UX to live AI
- Admin access: sign in with any email containing "admin"
- For production: add PostgreSQL connection pooling with `asyncpg`
