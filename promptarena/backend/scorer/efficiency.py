def score_efficiency(prompt: str, universal_score: float, nlp_score: float) -> dict:
    """
    Rewards concise prompts that still score well.
    Max 5 pts.
    """
    words = len(prompt.split())
    quality = universal_score + nlp_score  # out of 65

    score = 0
    breakdown = {}

    # Token efficiency: high quality with fewer words = bonus
    if words <= 50 and quality >= 45:
        score = 5
    elif words <= 80 and quality >= 40:
        score = 4
    elif words <= 120 and quality >= 35:
        score = 3
    elif words <= 180 and quality >= 30:
        score = 2
    elif words <= 250:
        score = 1
    else:
        score = 0

    breakdown["word_count"] = words
    breakdown["quality_base"] = quality
    breakdown["efficiency_score"] = score

    return {"score": score, "max": 5, "breakdown": breakdown}
