import re

TASK_VERBS = ["summarize", "extract", "list", "describe", "analyze", "generate",
              "create", "write", "explain", "identify", "provide", "outline"]
FORMAT_WORDS = ["bullet", "points", "paragraph", "table", "list", "format",
                "numbered", "json", "markdown", "structured"]
AUDIENCE_WORDS = ["founder", "non-technical", "beginner", "expert", "developer",
                  "manager", "customer", "candidate", "user", "client"]
FILLER_WORDS = ["please", "kindly", "could you", "would you", "if possible"]


def score_universal(prompt: str) -> dict:
    prompt_lower = prompt.lower()
    score = 0
    breakdown = {}

    # Task verb (10 pts)
    has_verb = any(v in prompt_lower for v in TASK_VERBS)
    breakdown["task_verb"] = 10 if has_verb else 0
    score += breakdown["task_verb"]

    # Output format (10 pts)
    has_format = any(f in prompt_lower for f in FORMAT_WORDS)
    breakdown["output_format"] = 10 if has_format else 0
    score += breakdown["output_format"]

    # Audience defined (8 pts)
    has_audience = any(a in prompt_lower for a in AUDIENCE_WORDS)
    breakdown["audience"] = 8 if has_audience else 0
    score += breakdown["audience"]

    # Word count (7 pts)
    words = len(prompt.split())
    if 15 <= words <= 200:
        breakdown["word_count"] = 7
    elif 10 <= words < 15:
        breakdown["word_count"] = 4
    else:
        breakdown["word_count"] = 2
    score += breakdown["word_count"]

    # Filler word penalty (-5 pts max)
    filler_count = sum(1 for f in FILLER_WORDS if f in prompt_lower)
    penalty = min(filler_count * 2, 5)
    breakdown["filler_penalty"] = -penalty
    score -= penalty

    # Specificity bonus (5 pts)
    has_numbers = bool(re.search(r'\d+', prompt))
    breakdown["specificity"] = 5 if has_numbers else 0
    score += breakdown["specificity"]

    final = max(0, min(score, 40))
    return {"score": final, "max": 40, "breakdown": breakdown}
