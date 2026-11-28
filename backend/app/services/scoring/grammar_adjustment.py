SCORE_WEIGHTS = {
    "impact": 0.35,
    "clarity": 0.30,
    "relevance": 0.20,
    "completeness": 0.15,
}

PENALTY_KEY = "grammar_clarity_penalty"

PENALTY_TIERS = ((30, -10), (20, -7), (10, -5), (5, -3))


def grammar_penalty(issue_count: int) -> int:
    for threshold, penalty in PENALTY_TIERS:
        if issue_count > threshold:
            return penalty
    return 0


def adjust_scores_for_grammar(scores: dict | None, issue_count: int) -> dict | None:
    if not scores or PENALTY_KEY in scores:
        return scores
    penalty = grammar_penalty(issue_count)
    if penalty == 0:
        return scores
    adjusted = dict(scores)
    adjusted["clarity"] = max(0, min(100, scores.get("clarity", 50) + penalty))
    adjusted["overall"] = max(
        0,
        min(
            100,
            int(sum(adjusted.get(d, 50) * w for d, w in SCORE_WEIGHTS.items())),
        ),
    )
    adjusted[PENALTY_KEY] = penalty
    return adjusted
