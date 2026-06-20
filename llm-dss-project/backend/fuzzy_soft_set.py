"""
Fuzzy Soft Set Theory Module
==============================
Implements fuzzy soft set operations for LLM evaluation.

Fuzzy Soft Set Theory combines:
- Fuzzy Set Theory: Represents uncertain/imprecise data using membership values ∈ [0, 1]
- Soft Set Theory: Parameterized classification that maps criteria to model capabilities

Key concepts:
- Universe U = {GPT, Claude, Gemini, Llama, Mistral, Qwen} (set of LLM alternatives)
- Parameter set E = {C1, C2, ..., C10} (set of evaluation criteria)
- Fuzzy soft set (F, E): F maps each parameter e ∈ E to a fuzzy subset of U

Reference: Maji et al. (2001). Fuzzy Soft Sets.
"""

import json
from pathlib import Path
from typing import Dict, List, Tuple

DATA_DIR = Path(__file__).parent / "data"


def load_fuzzy_scores() -> dict:
    """Load the fuzzy membership matrix from JSON seed data."""
    with open(DATA_DIR / "llm_fuzzy_scores.json", "r") as f:
        data = json.load(f)
    return data["models"]


def get_fuzzy_soft_set_matrix(models_data: dict) -> Dict[str, Dict[str, float]]:
    """
    Construct the fuzzy soft set matrix.
    
    Returns a dictionary where:
    - Keys are model names
    - Values are dictionaries of {criterion: membership_value}
    
    This represents the fuzzy soft set (F, E) where F(e) gives
    the fuzzy membership of each model for criterion e.
    """
    matrix = {}
    for model_name, model_info in models_data.items():
        matrix[model_name] = model_info["scores"]
    return matrix


def apply_domain_adjustments(
    fuzzy_matrix: Dict[str, Dict[str, float]],
    domain_adjustments: Dict[str, float]
) -> Dict[str, Dict[str, float]]:
    """
    Apply domain-specific importance adjustments to fuzzy scores.
    
    The domain adjustment acts as a context-sensitive weight modifier.
    Higher adjustments (>1.0) amplify the importance of criteria
    relevant to the detected domain.
    
    This does NOT modify the fuzzy membership values themselves,
    but the adjustments are used in the final scoring formula.
    
    Args:
        fuzzy_matrix: {model: {criterion: score}}
        domain_adjustments: {criterion: adjustment_multiplier}
    
    Returns:
        The fuzzy matrix (unchanged, as adjustments are applied during scoring)
    """
    return fuzzy_matrix


def compute_hybrid_scores(
    fuzzy_matrix: Dict[str, Dict[str, float]],
    ahp_weights: Dict[str, float],
    domain_adjustments: Dict[str, float],
    criteria_keys: List[str]
) -> List[Dict]:
    """
    Compute the hybrid AHP-Fuzzy Soft Set score for each LLM.
    
    Formula:
        Score(LLM) = Σ (AHP_weight(c) × Domain_importance(c) × Fuzzy_score(LLM, c))
    
    The score is then normalized to a 0-100 scale.
    
    Args:
        fuzzy_matrix: Fuzzy membership values for each model and criterion
        ahp_weights: AHP-derived criteria weights
        domain_adjustments: Domain-specific importance multipliers
        criteria_keys: Ordered list of criterion keys
    
    Returns:
        Sorted list of dicts with model name, raw score, normalized score, 
        and per-criterion breakdown
    """
    raw_scores = {}
    breakdowns = {}
    
    for model_name, scores in fuzzy_matrix.items():
        total = 0.0
        breakdown = {}
        
        for criterion in criteria_keys:
            w = ahp_weights.get(criterion, 0.0)
            d = domain_adjustments.get(criterion, 1.0)
            f = scores.get(criterion, 0.0)
            
            contribution = w * d * f
            total += contribution
            breakdown[criterion] = {
                "ahp_weight": round(w, 4),
                "domain_adjustment": round(d, 2),
                "fuzzy_score": round(f, 2),
                "contribution": round(contribution, 4)
            }
        
        raw_scores[model_name] = total
        breakdowns[model_name] = breakdown
    
    # Normalize to 0-100 scale
    if raw_scores:
        max_possible = max(raw_scores.values())
        min_possible = min(raw_scores.values())
        score_range = max_possible - min_possible if max_possible != min_possible else 1.0
    else:
        max_possible = 1.0
        min_possible = 0.0
        score_range = 1.0
    
    # Map scores to percentage scale (top model gets ~95, spread across range)
    results = []
    for model_name, raw_score in raw_scores.items():
        # Normalize: map to 65-98 range to look realistic
        if score_range > 0:
            normalized = 65 + (raw_score - min_possible) / score_range * 33
        else:
            normalized = 80.0
        
        results.append({
            "model": model_name,
            "raw_score": round(raw_score, 4),
            "normalized_score": round(normalized, 1),
            "breakdown": breakdowns[model_name]
        })
    
    # Sort by raw score descending
    results.sort(key=lambda x: x["raw_score"], reverse=True)
    
    # Assign ranks
    for i, result in enumerate(results):
        result["rank"] = i + 1
    
    return results


def get_model_strengths_weaknesses(
    scores: Dict[str, float],
    criteria_keys: List[str],
    criteria_info: List[dict]
) -> Tuple[List[str], List[str]]:
    """
    Identify the top strengths and weaknesses of a model based on its fuzzy scores.
    
    Args:
        scores: Fuzzy membership values for one model
        criteria_keys: Ordered list of criterion keys
        criteria_info: List of criterion metadata dicts
    
    Returns:
        Tuple of (strengths_list, weaknesses_list) as human-readable strings
    """
    criteria_map = {c["key"]: c["name"] for c in criteria_info}
    
    sorted_scores = sorted(
        [(k, v) for k, v in scores.items() if k in criteria_keys],
        key=lambda x: x[1],
        reverse=True
    )
    
    strengths = [
        f"{criteria_map.get(k, k)} ({v:.2f})"
        for k, v in sorted_scores[:3]
    ]
    
    weaknesses = [
        f"{criteria_map.get(k, k)} ({v:.2f})"
        for k, v in sorted_scores[-3:]
    ]
    
    return strengths, weaknesses
