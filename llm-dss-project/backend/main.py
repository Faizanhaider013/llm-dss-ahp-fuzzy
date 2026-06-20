"""
LLM Decision Support System — FastAPI Backend
================================================
Main application entry point with REST API endpoints.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict

from decision_engine import recommend, load_domain_adjustments
from ahp import run_ahp, load_criteria
from fuzzy_soft_set import load_fuzzy_scores, get_fuzzy_soft_set_matrix
from data_loader import get_cached_hf_data, fetch_huggingface_data

app = FastAPI(
    title="LLM Decision Support System API",
    description="Hybrid DSS using AHP and Fuzzy Soft Set Theory for LLM selection",
    version="1.0.0"
)

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ScenarioRequest(BaseModel):
    scenario: str
    custom_weights: Optional[Dict[str, float]] = None


@app.on_event("startup")
async def startup_event():
    """Pre-load Hugging Face data on startup."""
    fetch_huggingface_data()


@app.get("/")
async def root():
    return {
        "name": "LLM Decision Support System",
        "version": "1.0.0",
        "description": "Hybrid DSS using AHP + Fuzzy Soft Set Theory"
    }


@app.get("/api/models")
async def get_models():
    """Return LLM list with fuzzy membership scores."""
    models_data = load_fuzzy_scores()
    fuzzy_matrix = get_fuzzy_soft_set_matrix(models_data)
    
    models_list = []
    for name, info in models_data.items():
        models_list.append({
            "name": name,
            "id": info["id"],
            "full_name": info["full_name"],
            "type": info["type"],
            "provider": info["provider"],
            "fuzzy_scores": info["scores"]
        })
    
    return {
        "models": models_list,
        "total": len(models_list)
    }


@app.get("/api/criteria")
async def get_criteria():
    """Return criteria definitions and AHP weights."""
    ahp_result = run_ahp()
    return {
        "criteria": ahp_result["criteria"],
        "weights": ahp_result["weights"],
        "pairwise_matrix": ahp_result["pairwise_matrix"],
        "normalized_matrix": ahp_result["normalized_matrix"],
        "priority_vector": ahp_result["priority_vector"],
        "consistency": ahp_result["consistency"],
        "criteria_keys": ahp_result["criteria_keys"]
    }


@app.post("/api/recommend")
async def recommend_llm(request: ScenarioRequest):
    """Analyze scenario and recommend the best LLM."""
    result = recommend(request.scenario, request.custom_weights)
    return result


@app.get("/api/huggingface-data")
async def get_huggingface_data():
    """Return Hugging Face metadata and data source info."""
    return get_cached_hf_data()


@app.get("/api/domains")
async def get_domains():
    """Return available domains and their criteria adjustments."""
    domains = load_domain_adjustments()
    return {"domains": domains}
