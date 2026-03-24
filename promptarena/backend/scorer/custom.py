import json

def score_custom(prompt: str, must_contain: list, must_not: list, bonus_keywords: list) -> dict:
    prompt_lower = prompt.lower()
    score = 0
    breakdown = {}
    max_score = 30

    # Must contain check (15 pts distributed)
    if must_contain:
        pts_each = 15 / len(must_contain)
        contain_score = 0
        found = []
        for kw in must_contain:
            if kw.lower() in prompt_lower:
                contain_score += pts_each
                found.append(kw)
        breakdown["must_contain"] = {"found": found, "score": round(contain_score, 1)}
        score += contain_score
    else:
        breakdown["must_contain"] = {"found": [], "score": 0}

    # Must not contain penalty (-5 pts per violation)
    if must_not:
        violations = []
        penalty = 0
        for kw in must_not:
            if kw.lower() in prompt_lower:
                violations.append(kw)
                penalty += 5
        breakdown["must_not_violations"] = {"found": violations, "penalty": -penalty}
        score -= penalty
    else:
        breakdown["must_not_violations"] = {"found": [], "penalty": 0}

    # Bonus keywords (up to 15 pts)
    if bonus_keywords:
        pts_each = 15 / len(bonus_keywords)
        bonus_score = 0
        found_bonus = []
        for kw in bonus_keywords:
            if kw.lower() in prompt_lower:
                bonus_score += pts_each
                found_bonus.append(kw)
        breakdown["bonus_keywords"] = {"found": found_bonus, "score": round(bonus_score, 1)}
        score += bonus_score
    else:
        breakdown["bonus_keywords"] = {"found": [], "score": 0}

    final = max(0, min(round(score, 1), max_score))
    return {"score": final, "max": max_score, "breakdown": breakdown}
