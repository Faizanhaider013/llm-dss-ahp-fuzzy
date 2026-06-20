"""
Decision Engine Module
========================
Orchestrates the entire decision-making pipeline.
"""

import json
import re
from pathlib import Path
from typing import Dict, List

from ahp import run_ahp, load_criteria
from fuzzy_soft_set import (
    load_fuzzy_scores, get_fuzzy_soft_set_matrix,
    compute_hybrid_scores, get_model_strengths_weaknesses
)

DATA_DIR = Path(__file__).parent / "data"


def load_domain_adjustments() -> dict:
    with open(DATA_DIR / "domain_adjustments.json", "r") as f:
        return json.load(f)["domains"]


def classify_scenario(scenario: str, domains: dict) -> str:
    scenario_lower = scenario.lower()
    best_domain = "General Purpose"
    best_score = 0
    for domain_name, domain_info in domains.items():
        if domain_name == "General Purpose":
            continue
        match_count = sum(
            1 for kw in domain_info.get("keywords", [])
            if re.search(r'\b' + re.escape(kw.lower()) + r'\b', scenario_lower)
        )
        if match_count > best_score:
            best_score = match_count
            best_domain = domain_name
    return best_domain


def generate_explanation(scenario, detected_domain, ranking, domain_adj, criteria_info, fuzzy_matrix):
    criteria_map = {c["key"]: c["name"] for c in criteria_info}
    winner = ranking[0]
    runner_up = ranking[1] if len(ranking) > 1 else None

    sorted_adj = sorted(domain_adj.items(), key=lambda x: x[1], reverse=True)
    top_criteria = [criteria_map.get(k, k) for k, v in sorted_adj[:4] if v > 1.0]

    winner_scores = fuzzy_matrix.get(winner["model"], {})
    w_str, w_weak = get_model_strengths_weaknesses(winner_scores, list(domain_adj.keys()), criteria_info)

    parts = [
        f"**{winner['model']}** is recommended as the best LLM for this scenario with a score of **{winner['normalized_score']}%**."
    ]

    if top_criteria:
        parts.append(
            f"The scenario was classified as **{detected_domain}**. This domain prioritizes {', '.join(top_criteria)}. "
            f"{winner['model']} scored highest across these weighted criteria, making it the optimal choice."
        )

    parts.append(f"**Key Strengths of {winner['model']}:** {', '.join(w_str)}.")

    if runner_up:
        diff = winner['normalized_score'] - runner_up['normalized_score']
        r_scores = fuzzy_matrix.get(runner_up["model"], {})
        r_str, _ = get_model_strengths_weaknesses(r_scores, list(domain_adj.keys()), criteria_info)
        closeness = "very close runner-up" if diff < 3 else ("strong alternative" if diff < 8 else "notable alternative")
        parts.append(
            f"**{runner_up['model']}** ({runner_up['normalized_score']}%) is a {closeness}, "
            f"scoring {diff:.1f}% behind. It excels in {', '.join(r_str[:2])}."
        )

    if winner.get("breakdown"):
        top_factors = [criteria_map.get(k, k) for k, _ in sorted(winner["breakdown"].items(), key=lambda x: x[1]["contribution"], reverse=True)[:3]]
        parts.append(f"**Most Influential Criteria:** {', '.join(top_factors)}.")

    parts.append(
        f"**Areas for Consideration:** {winner['model']} scores relatively lower in {', '.join(w_weak)}. "
        f"If these criteria are critical, consider the runner-up."
    )
    return "\n\n".join(parts)


def recommend(scenario: str, custom_weights: dict = None) -> dict:
    domains = load_domain_adjustments()
    models_data = load_fuzzy_scores()
    criteria = load_criteria()
    criteria_keys = [c["key"] for c in criteria]

    detected_domain = classify_scenario(scenario, domains)
    domain_adj = domains[detected_domain]["adjustments"]

    ahp_result = run_ahp(custom_weights)
    ahp_weights = ahp_result["weights"]

    fuzzy_matrix = get_fuzzy_soft_set_matrix(models_data)

    ranking = compute_hybrid_scores(fuzzy_matrix, ahp_weights, domain_adj, criteria_keys)

    for result in ranking:
        s, w = get_model_strengths_weaknesses(fuzzy_matrix.get(result["model"], {}), criteria_keys, criteria)
        result["strengths"] = s
        result["weaknesses"] = w

    explanation = generate_explanation(scenario, detected_domain, ranking, domain_adj, criteria, fuzzy_matrix)

    return {
        "scenario": scenario,
        "detected_domain": detected_domain,
        "ranking": ranking,
        "recommended_model": ranking[0]["model"] if ranking else "Unknown",
        "explanation": explanation,
        "ahp_weights": ahp_weights,
        "ahp_details": {
            "pairwise_matrix": ahp_result["pairwise_matrix"],
            "normalized_matrix": ahp_result["normalized_matrix"],
            "priority_vector": ahp_result["priority_vector"],
            "consistency": ahp_result["consistency"],
            "criteria_keys": criteria_keys
        },
        "fuzzy_scores": {m: {k: round(v, 2) for k, v in s.items()} for m, s in fuzzy_matrix.items()},
        "domain_adjustments": domain_adj,
        "criteria": [{"code": c["code"], "key": c["key"], "name": c["name"], "description": c["description"]} for c in criteria]
    }
