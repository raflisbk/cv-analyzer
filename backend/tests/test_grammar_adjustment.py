import pytest

from app.services.scoring.grammar_adjustment import (
    PENALTY_KEY,
    adjust_scores_for_grammar,
    grammar_penalty,
)

SCORES = {
    "overall": 72,
    "impact": 70,
    "clarity": 75,
    "relevance": 68,
    "completeness": 80,
}


@pytest.mark.parametrize(
    ("count", "penalty"),
    [
        (0, 0),
        (5, 0),
        (6, -3),
        (10, -3),
        (11, -5),
        (20, -5),
        (21, -7),
        (30, -7),
        (31, -10),
    ],
)
def test_penalty_tiers(count, penalty):
    assert grammar_penalty(count) == penalty


@pytest.mark.parametrize(
    ("count", "clarity", "overall"),
    [(6, 72, 71), (11, 70, 71), (21, 68, 70), (31, 65, 69)],
)
def test_adjusted_scores_use_the_weighted_overall(count, clarity, overall):
    adjusted = adjust_scores_for_grammar(SCORES, count)
    assert adjusted["clarity"] == clarity
    assert adjusted["overall"] == overall
    assert adjusted[PENALTY_KEY] == grammar_penalty(count)


def test_input_is_not_mutated():
    adjust_scores_for_grammar(SCORES, 31)
    assert SCORES["clarity"] == 75
    assert PENALTY_KEY not in SCORES


def test_no_penalty_returns_the_same_object():
    assert adjust_scores_for_grammar(SCORES, 5) is SCORES


def test_adjustment_is_applied_only_once():
    once = adjust_scores_for_grammar(SCORES, 21)
    assert adjust_scores_for_grammar(once, 21) is once


@pytest.mark.parametrize("empty", [None, {}])
def test_missing_scores_pass_through(empty):
    assert adjust_scores_for_grammar(empty, 40) is empty


def test_clarity_is_clamped_at_zero():
    low = {**SCORES, "clarity": 4}
    assert adjust_scores_for_grammar(low, 40)["clarity"] == 0
