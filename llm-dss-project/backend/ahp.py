"""
AHP (Analytical Hierarchy Process) Module
==========================================
Implements the complete AHP methodology for multi-criteria decision making.

Key features:
- Constructs pairwise comparison matrix from priority weights
- Normalizes columns to derive priority vector
- Calculates Consistency Ratio (CR) to validate matrix consistency
- Supports custom weight overrides

Reference: Saaty, T.L. (1980). The Analytic Hierarchy Process.
"""

import json
import os
import numpy as np
from pathlib import Path

# Random Consistency Index (RI) table for matrices of size 1 to 15
# Source: Saaty (1980)
RI_TABLE = {
    1: 0.00, 2: 0.00, 3: 0.58, 4: 0.90, 5: 1.12,
    6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49,
    11: 1.51, 12: 1.48, 13: 1.56, 14: 1.57, 15: 1.59
}

DATA_DIR = Path(__file__).parent / "data"


def load_criteria():
    """Load criteria definitions and default weights from JSON file."""
    with open(DATA_DIR / "criteria_weights.json", "r") as f:
        data = json.load(f)
    return data["criteria"]


def get_default_weights():
    """Return default AHP weights as a dictionary {key: weight}."""
    criteria = load_criteria()
    weights = {c["key"]: c["default_weight"] for c in criteria}
    # Normalize to ensure sum = 1.0
    total = sum(weights.values())
    return {k: v / total for k, v in weights.items()}


def construct_pairwise_matrix(weights: dict) -> np.ndarray:
    """
    Construct a pairwise comparison matrix from weight values.
    
    For criteria i and j:
        a_ij = w_i / w_j
    
    This creates a perfectly consistent matrix. In practice, AHP matrices
    come from expert judgments and may have inconsistencies.
    
    Args:
        weights: Dictionary of {criterion_key: weight_value}
    
    Returns:
        n×n numpy array representing the pairwise comparison matrix
    """
    keys = list(weights.keys())
    n = len(keys)
    matrix = np.zeros((n, n))
    
    for i in range(n):
        for j in range(n):
            if weights[keys[j]] > 0:
                matrix[i][j] = weights[keys[i]] / weights[keys[j]]
            else:
                matrix[i][j] = 1.0
    
    return matrix


def normalize_matrix(matrix: np.ndarray) -> tuple:
    """
    Normalize the pairwise comparison matrix by columns.
    
    Steps:
    1. Sum each column
    2. Divide each element by its column sum
    3. Average each row to get the priority vector
    
    Args:
        matrix: n×n pairwise comparison matrix
    
    Returns:
        Tuple of (normalized_matrix, priority_vector)
    """
    col_sums = matrix.sum(axis=0)
    # Avoid division by zero
    col_sums = np.where(col_sums == 0, 1, col_sums)
    normalized = matrix / col_sums
    priority_vector = normalized.mean(axis=1)
    
    return normalized, priority_vector


def calculate_consistency(matrix: np.ndarray, priority_vector: np.ndarray) -> dict:
    """
    Calculate the Consistency Ratio (CR) of the AHP matrix.
    
    Steps:
    1. Compute weighted sum vector: A × w
    2. Compute λ_max = average of (weighted_sum / w)
    3. CI = (λ_max - n) / (n - 1)
    4. CR = CI / RI
    
    A CR < 0.10 indicates acceptable consistency.
    
    Args:
        matrix: Original pairwise comparison matrix
        priority_vector: Derived priority weights
    
    Returns:
        Dictionary with lambda_max, CI, RI, CR, and is_consistent flag
    """
    n = len(priority_vector)
    
    # Weighted sum vector
    weighted_sum = matrix @ priority_vector
    
    # Lambda max
    ratios = weighted_sum / np.where(priority_vector == 0, 1e-10, priority_vector)
    lambda_max = ratios.mean()
    
    # Consistency Index
    if n <= 1:
        ci = 0.0
    else:
        ci = (lambda_max - n) / (n - 1)
    
    # Random Index
    ri = RI_TABLE.get(n, 1.49)
    
    # Consistency Ratio
    cr = ci / ri if ri > 0 else 0.0
    
    return {
        "lambda_max": round(float(lambda_max), 4),
        "consistency_index": round(float(ci), 6),
        "random_index": round(float(ri), 2),
        "consistency_ratio": round(float(cr), 6),
        "is_consistent": bool(cr < 0.10),
        "explanation": (
            f"λ_max = {lambda_max:.4f}, CI = {ci:.6f}, RI = {ri:.2f}, CR = {cr:.6f}. "
            f"{'The matrix IS consistent (CR < 0.10).' if cr < 0.10 else 'The matrix is NOT consistent (CR ≥ 0.10). Consider revising judgments.'}"
        )
    }


def run_ahp(custom_weights: dict = None) -> dict:
    """
    Execute the complete AHP process.
    
    Args:
        custom_weights: Optional dictionary of custom weights. 
                       If None, uses default weights.
    
    Returns:
        Dictionary containing:
        - criteria: list of criterion info
        - weights: normalized weight dictionary
        - pairwise_matrix: 2D list of pairwise comparisons
        - normalized_matrix: 2D list of normalized values
        - priority_vector: list of final priorities
        - consistency: consistency analysis results
    """
    criteria = load_criteria()
    criteria_keys = [c["key"] for c in criteria]
    
    # Use custom or default weights
    if custom_weights:
        weights = custom_weights
    else:
        weights = get_default_weights()
    
    # Ensure weights are normalized
    total = sum(weights.values())
    weights = {k: v / total for k, v in weights.items()}
    
    # Construct pairwise comparison matrix
    pairwise = construct_pairwise_matrix(weights)
    
    # Normalize and get priority vector
    normalized, priority_vector = normalize_matrix(pairwise)
    
    # Calculate consistency
    consistency = calculate_consistency(pairwise, priority_vector)
    
    # Build ordered weights dict
    ordered_weights = {k: round(float(weights[k]), 4) for k in criteria_keys}
    
    return {
        "criteria": criteria,
        "weights": ordered_weights,
        "pairwise_matrix": np.round(pairwise, 4).tolist(),
        "normalized_matrix": np.round(normalized, 4).tolist(),
        "priority_vector": np.round(priority_vector, 4).tolist(),
        "consistency": consistency,
        "criteria_keys": criteria_keys
    }
