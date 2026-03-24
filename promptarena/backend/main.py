from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import Optional, List
import json

from database import get_connection
from auth.password import hash_password, verify_password
from auth.jwt import create_access_token, get_current_user
from scorer.universal import score_universal
from scorer.nlp_scorer import score_nlp
from scorer.custom import score_custom
from scorer.efficiency import score_efficiency

app = FastAPI(title="PromptArena API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------- Pydantic Schemas ----------

class RegisterRequest(BaseModel):
    username: str
    email: str
    password: str

class LoginRequest(BaseModel):
    username: str
    password: str

class SubmitRequest(BaseModel):
    problem_id: int
    prompt_text: str

# ---------- Auth Routes ----------

@app.post("/register")
def register(req: RegisterRequest):
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT id FROM users WHERE username=%s OR email=%s", (req.username, req.email))
            if cursor.fetchone():
                raise HTTPException(status_code=400, detail="Username or email already exists")
            hashed = hash_password(req.password)
            cursor.execute(
                "INSERT INTO users (username, email, hashed_password) VALUES (%s, %s, %s)",
                (req.username, req.email, hashed)
            )
            conn.commit()
            user_id = cursor.lastrowid
        token = create_access_token({"sub": str(user_id)})
        return {"token": token, "username": req.username, "user_id": user_id}
    finally:
        conn.close()

@app.post("/login")
def login(req: LoginRequest):
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT id, hashed_password FROM users WHERE username=%s", (req.username,))
            user = cursor.fetchone()
        if not user or not verify_password(req.password, user["hashed_password"]):
            raise HTTPException(status_code=401, detail="Invalid credentials")
        token = create_access_token({"sub": str(user["id"])})
        return {"token": token, "username": req.username, "user_id": user["id"]}
    finally:
        conn.close()

# ---------- Problem Routes ----------

@app.get("/problems")
def get_problems():
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT p.id, p.title, p.category, p.difficulty,
                       COUNT(s.id) as submission_count
                FROM problems p
                LEFT JOIN submissions s ON p.id = s.problem_id
                GROUP BY p.id
            """)
            problems = cursor.fetchall()
        return problems
    finally:
        conn.close()

@app.get("/problems/{problem_id}")
def get_problem(problem_id: int, user_id: int = Depends(get_current_user)):
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT * FROM problems WHERE id=%s", (problem_id,))
            problem = cursor.fetchone()
        if not problem:
            raise HTTPException(status_code=404, detail="Problem not found")
        # Parse JSON fields
        for field in ["must_contain", "must_not", "bonus_keywords"]:
            if problem.get(field) and isinstance(problem[field], str):
                problem[field] = json.loads(problem[field])
        return problem
    finally:
        conn.close()

# ---------- Submit Route ----------

@app.post("/submit")
def submit_prompt(req: SubmitRequest, user_id: int = Depends(get_current_user)):
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            # Check if already submitted
            cursor.execute(
                "SELECT id FROM submissions WHERE user_id=%s AND problem_id=%s",
                (user_id, req.problem_id)
            )
            if cursor.fetchone():
                raise HTTPException(status_code=400, detail="You have already submitted for this problem")

            # Get problem
            cursor.execute("SELECT * FROM problems WHERE id=%s", (req.problem_id,))
            problem = cursor.fetchone()
            if not problem:
                raise HTTPException(status_code=404, detail="Problem not found")

            for field in ["must_contain", "must_not", "bonus_keywords"]:
                if problem.get(field) and isinstance(problem[field], str):
                    problem[field] = json.loads(problem[field])

        prompt = req.prompt_text

        # 4-layer scoring
        u_result = score_universal(prompt)
        universal_score = u_result["score"]

        # Gate check
        if universal_score < 20:
            return {
                "rejected": True,
                "reason": "Prompt did not meet minimum quality threshold (Universal score < 20)",
                "universal_score": universal_score,
                "final_score": 0
            }

        n_result = score_nlp(prompt)
        nlp_score = n_result["score"]

        c_result = score_custom(
            prompt,
            problem.get("must_contain") or [],
            problem.get("must_not") or [],
            problem.get("bonus_keywords") or []
        )
        custom_score = c_result["score"]

        e_result = score_efficiency(prompt, universal_score, nlp_score)
        efficiency_bonus = e_result["score"]

        final_score = round(universal_score + nlp_score + custom_score + efficiency_bonus, 1)

        with conn.cursor() as cursor:
            cursor.execute("""
                INSERT INTO submissions
                (user_id, problem_id, prompt_text, universal_score, nlp_score, custom_score, efficiency_bonus, final_score)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """, (user_id, req.problem_id, prompt, universal_score, nlp_score, custom_score, efficiency_bonus, final_score))
            conn.commit()

            # Update ranks
            cursor.execute("""
                SET @rank = 0;
            """)
            cursor.execute("""
                UPDATE submissions
                SET rank_position = (@rank := @rank + 1)
                WHERE problem_id = %s
                ORDER BY final_score DESC
            """, (req.problem_id,))
            conn.commit()

            # Get current rank
            cursor.execute("""
                SELECT rank_position FROM submissions
                WHERE user_id=%s AND problem_id=%s
            """, (user_id, req.problem_id))
            rank_row = cursor.fetchone()
            rank_pos = rank_row["rank_position"] if rank_row else None

        return {
            "rejected": False,
            "final_score": final_score,
            "rank": rank_pos,
            "breakdown": {
                "universal": {"score": universal_score, "max": 40, "detail": u_result["breakdown"]},
                "nlp": {"score": nlp_score, "max": 25, "detail": n_result["breakdown"]},
                "custom": {"score": custom_score, "max": 30, "detail": c_result["breakdown"]},
                "efficiency": {"score": efficiency_bonus, "max": 5, "detail": e_result["breakdown"]}
            }
        }
    finally:
        conn.close()

# ---------- Leaderboard ----------

@app.get("/leaderboard/{problem_id}")
def get_leaderboard(problem_id: int):
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT u.username, s.final_score, s.universal_score, s.nlp_score,
                       s.custom_score, s.efficiency_bonus, s.submitted_at,
                       RANK() OVER (ORDER BY s.final_score DESC) as rank_position
                FROM submissions s
                JOIN users u ON s.user_id = u.id
                WHERE s.problem_id = %s
                ORDER BY s.final_score DESC
                LIMIT 50
            """, (problem_id,))
            rows = cursor.fetchall()
        return rows
    finally:
        conn.close()

# ---------- Profile ----------

@app.get("/profile/{username}")
def get_profile(username: str, user_id: int = Depends(get_current_user)):
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT id, username, email, created_at FROM users WHERE username=%s", (username,))
            user = cursor.fetchone()
            if not user:
                raise HTTPException(status_code=404, detail="User not found")

            cursor.execute("""
                SELECT s.*, p.title as problem_title, p.category,
                       RANK() OVER (PARTITION BY s.problem_id ORDER BY s.final_score DESC) as rank_position
                FROM submissions s
                JOIN problems p ON s.problem_id = p.id
                WHERE s.user_id = %s
                ORDER BY s.submitted_at DESC
            """, (user["id"],))
            submissions = cursor.fetchall()

            cursor.execute("""
                SELECT MAX(final_score) as best_score, COUNT(*) as total_submissions,
                       AVG(final_score) as avg_score
                FROM submissions WHERE user_id=%s
            """, (user["id"],))
            stats = cursor.fetchone()

        return {
            "user": user,
            "stats": stats,
            "submissions": submissions
        }
    finally:
        conn.close()

@app.get("/")
def root():
    return {"message": "PromptArena API is running", "docs": "/docs"}
