import re
import math
from collections import Counter

STOP_WORDS = {
    "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
    "of", "with", "by", "from", "is", "are", "was", "were", "be", "been",
    "have", "has", "had", "do", "does", "did", "will", "would", "could",
    "should", "may", "might", "this", "that", "these", "those", "it", "its"
}

def tokenize(text: str):
    words = re.findall(r'\b[a-zA-Z]+\b', text.lower())
    return [w for w in words if w not in STOP_WORDS and len(w) > 2]

def score_nlp(prompt: str) -> dict:
    tokens = tokenize(prompt)
    score = 0
    breakdown = {}

    if not tokens:
        return {"score": 0, "max": 25, "breakdown": {}}

    # Vocabulary richness (8 pts)
    unique_ratio = len(set(tokens)) / len(tokens)
    vocab_score = min(int(unique_ratio * 10), 8)
    breakdown["vocabulary_richness"] = vocab_score
    score += vocab_score

    # Sentence structure quality (7 pts)
    sentences = [s.strip() for s in re.split(r'[.!?]+', prompt) if s.strip()]
    avg_sent_len = len(tokens) / max(len(sentences), 1)
    if 8 <= avg_sent_len <= 25:
        struct_score = 7
    elif 5 <= avg_sent_len < 8 or 25 < avg_sent_len <= 35:
        struct_score = 4
    else:
        struct_score = 2
    breakdown["sentence_structure"] = struct_score
    score += struct_score

    # Keyword frequency distribution (5 pts)
    freq = Counter(tokens)
    most_common_freq = freq.most_common(1)[0][1] if freq else 1
    total = len(tokens)
    dist_score = 5 if most_common_freq / total < 0.15 else 2
    breakdown["keyword_distribution"] = dist_score
    score += dist_score

    # Instruction clarity - imperative verbs (5 pts)
    IMPERATIVE_VERBS = ["summarize", "extract", "list", "write", "create", "analyze",
                        "describe", "generate", "identify", "provide", "explain", "outline"]
    has_imperative = any(v in tokens for v in IMPERATIVE_VERBS)
    breakdown["imperative_verb"] = 5 if has_imperative else 0
    score += breakdown["imperative_verb"]

    final = max(0, min(score, 25))
    return {"score": final, "max": 25, "breakdown": breakdown}
