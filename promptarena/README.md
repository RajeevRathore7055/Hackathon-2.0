# PromptArena 🏆
**Competitive Prompt Engineering Platform**

> Write prompts. Get scored by a 4-layer AI engine. Climb the leaderboard.

---

## Tech Stack
| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + React Router |
| Backend | FastAPI (Python) |
| Database | MySQL |
| Auth | JWT (python-jose + bcrypt) |
| NLP | NLTK + scikit-learn (TF-IDF) |
| Styling | Pure CSS (no Tailwind/MUI) |

---

## Project Structure

```
promptarena/
├── backend/
│   ├── main.py            ← FastAPI routes
│   ├── database.py        ← MySQL connection
│   ├── run.py             ← Uvicorn launcher
│   ├── schema.sql         ← MySQL schema + seed data
│   ├── requirements.txt
│   ├── .env.example       ← Copy to .env and fill in
│   ├── auth/
│   │   ├── jwt.py
│   │   └── password.py
│   └── scorer/
│       ├── universal.py   ← Layer 1 (40 pts)
│       ├── nlp_scorer.py  ← Layer 2 (25 pts)
│       ├── custom.py      ← Layer 3 (30 pts)
│       └── efficiency.py  ← Layer 4 (5 pts)
└── frontend/
    ├── package.json
    ├── public/index.html
    └── src/
        ├── App.js
        ├── index.js
        ├── index.css
        ├── lib/
        │   ├── api.js
        │   └── AuthContext.js
        ├── components/
        │   └── Navbar.js
        └── pages/
            ├── Landing.js
            ├── Auth.js
            ├── Problems.js
            ├── ProblemPage.js
            ├── Result.js
            ├── Dashboard.js
            └── Leaderboard.js
```

---

## Setup Instructions

### Prerequisites
- Python 3.9+
- Node.js 18+
- MySQL 8.0+

---

### Step 1 — MySQL Setup

```bash
# Login to MySQL
mysql -u root -p

# Run the schema file
source /path/to/promptarena/backend/schema.sql
# OR
mysql -u root -p < backend/schema.sql
```

This creates the `promptarena` database with tables and 4 seed problems.

---

### Step 2 — Backend Setup

```bash
cd backend

# Copy env file and fill in your values
cp .env.example .env
# Edit .env: set DB_PASSWORD, SECRET_KEY, GEMINI_API_KEY

# Install dependencies
pip install -r requirements.txt

# Start the backend
python run.py
# Backend runs on: http://localhost:8000
# API docs: http://localhost:8000/docs
```

**Required `.env` values:**
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=promptarena
SECRET_KEY=any-long-random-string
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_DAYS=7
GEMINI_API_KEY=your-key-from-aistudio.google.com  (optional)
```

---

### Step 3 — Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy env and set API URL
cp .env.example .env
# Default: REACT_APP_API_URL=http://localhost:8000

# Start frontend
npm start
# Frontend runs on: http://localhost:3000
```

---

## Scoring System

| Layer | Max Pts | What it checks |
|-------|---------|----------------|
| Universal | 40 | Task verb, format, audience, word count, no fillers |
| NLP | 25 | Vocabulary richness, sentence structure, keyword distribution |
| Custom | 30 | Problem-specific must_contain, must_not, bonus keywords |
| Efficiency | 5 | Concise prompts that still score well |
| **Total** | **100** | — |

**Gate check:** If Universal score < 20, submission is **rejected immediately**.

**One submission per user per problem** — enforced at DB level (unique index).

---

## API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /register | — | Create account |
| POST | /login | — | Get JWT token |
| GET | /problems | — | List all problems |
| GET | /problems/{id} | ✓ | Full problem detail |
| POST | /submit | ✓ | Submit prompt, get scored |
| GET | /leaderboard/{id} | — | Problem rankings |
| GET | /profile/{username} | ✓ | User stats + history |

---

## Adding Gemini AI (Optional)

Get a free API key from [aistudio.google.com](https://aistudio.google.com), add to `.env`.

The platform works **fully without Gemini** — scoring uses rule-based NLP only.
To add Gemini judging, install: `pip install google-generativeai` and implement `scorer/judge.py`.

---

## Features

- 🔐 JWT Authentication (7-day tokens)
- 🖥️ Three-panel IDE layout (Problem | Terminal | Score Preview)
- ⚡ Live score estimation as you type (client-side, no API calls)
- 📊 Animated leaderboard with rank highlighting
- 📈 User dashboard with progress bars
- 🔍 Problem filter by category and difficulty
- 📱 Responsive design

---

*Built by Akshat Mishra — Department of Computer Science & AI, 2025-26*
