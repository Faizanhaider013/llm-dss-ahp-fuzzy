"""
Data Loader Module — Hugging Face Integration + Local Fallback
================================================================
Fetches LLM metadata from Hugging Face Hub API for open-source models.
Falls back to local seed data when API is unavailable.
"""

import json
import time
from pathlib import Path
from datetime import datetime

DATA_DIR = Path(__file__).parent / "data"

_hf_cache = {
    "data": None,
    "last_updated": None,
    "source": "not_loaded",
    "record_count": 0,
    "error": None
}

# Models to fetch from Hugging Face
HF_MODELS = [
    {"repo_id": "meta-llama/Llama-3.1-70B-Instruct", "name": "Llama"},
    {"repo_id": "mistralai/Mistral-Large-Instruct-2407", "name": "Mistral"},
    {"repo_id": "Qwen/Qwen2.5-72B-Instruct", "name": "Qwen"},
    {"repo_id": "google/gemma-2-27b-it", "name": "Gemini (Gemma proxy)"},
]

LOCAL_FALLBACK = {
    "meta-llama/Llama-3.1-70B-Instruct": {
        "name": "Llama 3.1 70B Instruct",
        "provider": "Meta",
        "downloads": 2500000,
        "likes": 4200,
        "tags": ["text-generation", "llama", "meta", "conversational"],
        "pipeline_tag": "text-generation",
        "library_name": "transformers",
        "source": "local_fallback"
    },
    "mistralai/Mistral-Large-Instruct-2407": {
        "name": "Mistral Large Instruct",
        "provider": "Mistral AI",
        "downloads": 890000,
        "likes": 1800,
        "tags": ["text-generation", "mistral", "conversational"],
        "pipeline_tag": "text-generation",
        "library_name": "transformers",
        "source": "local_fallback"
    },
    "Qwen/Qwen2.5-72B-Instruct": {
        "name": "Qwen 2.5 72B Instruct",
        "provider": "Alibaba",
        "downloads": 1200000,
        "likes": 2100,
        "tags": ["text-generation", "qwen", "conversational", "multilingual"],
        "pipeline_tag": "text-generation",
        "library_name": "transformers",
        "source": "local_fallback"
    },
    "google/gemma-2-27b-it": {
        "name": "Gemma 2 27B IT",
        "provider": "Google",
        "downloads": 1800000,
        "likes": 3500,
        "tags": ["text-generation", "gemma", "google", "conversational"],
        "pipeline_tag": "text-generation",
        "library_name": "transformers",
        "source": "local_fallback"
    }
}

PROPRIETARY_MODELS = {
    "OpenAI/GPT-4o": {
        "name": "GPT-4o",
        "provider": "OpenAI",
        "downloads": "N/A (Proprietary API)",
        "likes": "N/A",
        "tags": ["proprietary", "multimodal", "reasoning", "coding"],
        "pipeline_tag": "text-generation",
        "library_name": "API-only",
        "source": "seed_data",
        "note": "Not hosted on Hugging Face. Scores from benchmark aggregation."
    },
    "Anthropic/Claude-3.5-Sonnet": {
        "name": "Claude 3.5 Sonnet",
        "provider": "Anthropic",
        "downloads": "N/A (Proprietary API)",
        "likes": "N/A",
        "tags": ["proprietary", "long-context", "reasoning", "safety"],
        "pipeline_tag": "text-generation",
        "library_name": "API-only",
        "source": "seed_data",
        "note": "Not hosted on Hugging Face. Scores from benchmark aggregation."
    },
    "Google/Gemini-1.5-Pro": {
        "name": "Gemini 1.5 Pro",
        "provider": "Google",
        "downloads": "N/A (Proprietary API)",
        "likes": "N/A",
        "tags": ["proprietary", "multimodal", "long-context"],
        "pipeline_tag": "text-generation",
        "library_name": "API-only",
        "source": "seed_data",
        "note": "Not hosted on Hugging Face. Gemma used as open proxy."
    }
}


def fetch_huggingface_data() -> dict:
    """Fetch model metadata from Hugging Face Hub API with local fallback."""
    global _hf_cache
    
    hf_data = {}
    api_success = False
    error_msg = None
    
    try:
        from huggingface_hub import HfApi
        api = HfApi()
        
        for model_spec in HF_MODELS:
            try:
                info = api.model_info(model_spec["repo_id"])
                hf_data[model_spec["repo_id"]] = {
                    "name": info.modelId.split("/")[-1] if info.modelId else model_spec["name"],
                    "provider": model_spec["repo_id"].split("/")[0],
                    "downloads": getattr(info, "downloads", 0) or 0,
                    "likes": getattr(info, "likes", 0) or 0,
                    "tags": getattr(info, "tags", []) or [],
                    "pipeline_tag": getattr(info, "pipeline_tag", "unknown") or "unknown",
                    "library_name": getattr(info, "library_name", "unknown") or "unknown",
                    "source": "huggingface_api"
                }
                api_success = True
            except Exception as e:
                hf_data[model_spec["repo_id"]] = LOCAL_FALLBACK.get(
                    model_spec["repo_id"], {"name": model_spec["name"], "source": "local_fallback"}
                )
        
    except ImportError:
        error_msg = "huggingface_hub not installed. Using local fallback data."
        hf_data = dict(LOCAL_FALLBACK)
    except Exception as e:
        error_msg = f"HF API error: {str(e)}. Using local fallback data."
        hf_data = dict(LOCAL_FALLBACK)
    
    # Add proprietary models
    hf_data.update(PROPRIETARY_MODELS)
    
    source = "huggingface_api" if api_success else "local_fallback"
    if api_success and any(v.get("source") == "local_fallback" for v in hf_data.values()):
        source = "mixed (API + fallback)"
    
    _hf_cache = {
        "data": hf_data,
        "last_updated": datetime.utcnow().isoformat() + "Z",
        "source": source,
        "record_count": len(hf_data),
        "error": error_msg
    }
    
    return _hf_cache


def get_cached_hf_data() -> dict:
    """Return cached HF data, fetching if not yet loaded."""
    if _hf_cache["data"] is None:
        return fetch_huggingface_data()
    return _hf_cache
