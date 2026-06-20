# 🧠 Hybrid Decision Support System for Selecting the Best LLM

**Using Analytical Hierarchy Process (AHP), Fuzzy Soft Set Theory, and Big Data Analytics**

---

## 📋 Table of Contents

- [Problem Statement](#-problem-statement)
- [Objectives](#-objectives)
- [Methodology](#-methodology)
- [Tech Stack](#-tech-stack)
- [File Structure](#-file-structure)
- [How to Run](#-how-to-run)
- [API Endpoints](#-api-endpoints)
- [Example Scenarios](#-example-scenarios)
- [Screenshots](#-screenshots)
- [Future Improvements](#-future-improvements)

---

## 🎯 Problem Statement

Selecting the most suitable Large Language Model (LLM) for a specific real-world application is a complex decision-making challenge. The difficulty arises from:

- **Uncertain performance data**: Benchmark scores vary across tasks and datasets
- **Domain dependency**: Different use cases require different model strengths
- **Noisy benchmarks**: Public leaderboards use inconsistent evaluation methodologies
- **Rapid evolution**: Models are updated frequently, changing their capabilities
- **Multiple criteria**: No single metric captures overall model suitability

Traditional selection methods rely on simplistic comparisons or subjective judgment. This project proposes a **hybrid multi-criteria decision support system** that combines structured weighting (AHP) with uncertainty-aware evaluation (Fuzzy Soft Set Theory) to produce scientifically grounded recommendations.

---

## 🏆 Objectives

1. Design a multi-criteria decision-making framework for LLM selection
2. Implement AHP for structured, consistent criteria weighting
3. Apply Fuzzy Soft Set Theory to represent uncertain LLM capabilities
4. Integrate Big Data sources (Hugging Face) for model metadata
5. Build scenario-aware domain classification for contextual recommendations
6. Develop a full-stack web application with transparent calculations
7. Generate downloadable reports with complete decision audit trails

---

## 📖 Methodology

### Analytical Hierarchy Process (AHP)

AHP (Saaty, 1980) decomposes the decision into a hierarchy of criteria, constructs pairwise comparison matrices, and derives priority weights through eigenvector computation.

**Formula:**
```
Priority Vector: w_i = (1/n) × Σ(a_ij / Σ_k a_kj) for all j
Consistency Ratio: CR = CI / RI, where CI = (λ_max - n) / (n - 1)
```

A CR < 0.10 indicates acceptable consistency in judgments.

### Fuzzy Soft Set Theory

Fuzzy Soft Sets (Maji et al., 2001) combine:
- **Fuzzy Sets** (Zadeh, 1965): Membership values μ ∈ [0, 1] representing degree of belonging
- **Soft Sets** (Molodtsov, 1999): Parameterized classification mapping criteria to alternatives

**Notation:**
```
(F, E) where F: E → Fuzzy(U)
U = {GPT, Claude, Gemini, Llama, Mistral, Qwen}  (alternatives)
E = {C1, C2, ..., C10}  (criteria parameters)
F(reasoning) = {GPT/0.92, Claude/0.94, Gemini/0.86, ...}
```

### Hybrid Scoring Formula

```
Score(LLM) = Σ [AHP_weight(c) × Domain_importance(c) × μ(LLM, c)]
```

Where:
- `AHP_weight(c)` = normalized priority weight for criterion c
- `Domain_importance(c)` = scenario-specific adjustment multiplier
- `μ(LLM, c)` = fuzzy membership value of the LLM for criterion c

### Big Data Integration

The system integrates data from:
- **Hugging Face Hub API**: Real-time model metadata (downloads, tags, community metrics)
- **Seed Benchmark Matrix**: Curated fuzzy scores from public benchmark aggregations

Traditional LLM selection is difficult because model performance is uncertain, domain-dependent, and affected by noisy benchmark data. AHP helps assign structured weights to decision criteria, while fuzzy soft set theory represents uncertain LLM capabilities using membership values between 0 and 1. By combining both, the system creates a hybrid multi-criteria decision-making model that recommends the most suitable LLM for a specific user scenario.

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18 + Vite | UI framework and build tool |
| Styling | Tailwind CSS v4 | Utility-first CSS |
| Charts | Recharts | Bar, radar, and comparison charts |
| Backend | Python FastAPI | REST API server |
| Data | JSON seed files | LLM scores and criteria weights |
| Big Data | Hugging Face Hub API | Model metadata integration |
| Math | NumPy | Matrix operations for AHP |

---

## 📁 File Structure

```
llm-dss-project/
├── backend/
│   ├── main.py                    # FastAPI application & endpoints
│   ├── ahp.py                     # AHP engine (pairwise matrix, CR)
│   ├── fuzzy_soft_set.py          # Fuzzy soft set scoring module
│   ├── decision_engine.py         # Orchestrator (classify + score + explain)
│   ├── data_loader.py             # Hugging Face API + local fallback
│   ├── requirements.txt           # Python dependencies
│   └── data/
│       ├── llm_fuzzy_scores.json  # 6×10 fuzzy membership matrix
│       ├── criteria_weights.json  # 10 criteria with AHP weights
│       └── domain_adjustments.json # 10 domains with adjustments
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                # Main layout with tab navigation
│       ├── api.js                 # Backend API client
│       ├── index.css              # Tailwind + custom theme
│       └── components/
│           ├── Dashboard.jsx       # Home page with scenario input
│           ├── ScenarioInput.jsx   # Text area + predefined buttons
│           ├── RecommendationCard.jsx # Winner display + explanation
│           ├── RankingTable.jsx    # Full model ranking table
│           ├── AhpCalculation.jsx  # AHP matrices + CR analysis
│           ├── FuzzyMatrix.jsx     # Fuzzy membership matrix view
│           ├── Charts.jsx          # Recharts visualizations
│           ├── Methodology.jsx     # Theory explanations
│           ├── BigDataSource.jsx   # Hugging Face data view
│           └── ReportExport.jsx    # HTML report download
└── README.md
```

---

## 🚀 How to Run

### Prerequisites
- Python 3.9+
- Node.js 18+
- npm or yarn

### Backend

```bash
cd llm-dss-project/backend

# Create virtual environment (optional but recommended)
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`

### Frontend

```bash
cd llm-dss-project/frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

> **Note:** The frontend dev server proxies `/api` requests to `localhost:8000`, so both servers need to be running.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/models` | Returns LLM list with fuzzy scores |
| GET | `/api/criteria` | Returns criteria and AHP weights |
| POST | `/api/recommend` | Analyzes scenario, returns recommendation |
| GET | `/api/huggingface-data` | Returns Hugging Face metadata |
| GET | `/api/domains` | Returns domain definitions |

### POST `/api/recommend` Example

**Request:**
```json
{
  "scenario": "I want to build a banking chatbot for fraud detection and customer support."
}
```

**Response:**
```json
{
  "scenario": "...",
  "detected_domain": "Banking / Finance",
  "ranking": [
    {"model": "Claude", "normalized_score": 91.3, "rank": 1, ...},
    {"model": "GPT", "normalized_score": 89.6, "rank": 2, ...}
  ],
  "recommended_model": "Claude",
  "explanation": "Claude is recommended because...",
  "ahp_weights": {"reasoning": 0.18, ...},
  "fuzzy_scores": {"GPT": {"reasoning": 0.92, ...}, ...}
}
```

---

## 💡 Example Scenarios

| Scenario | Expected Domain | Typical Winner |
|----------|----------------|----------------|
| Banking chatbot for fraud detection | Banking / Finance | Claude |
| Healthcare report summarization | Healthcare | Claude |
| Coding, debugging, and architecture | Software Development | GPT |
| Legal contract risk extraction | Legal | Claude |
| Customer support chatbot | Customer Support | GPT/Gemini |
| Educational tutoring system | Education | GPT |
| Marketing content generation | Marketing | Gemini |
| Data analytics and SQL queries | Data Analysis | GPT |

---

## 📸 Screenshots

*Screenshots will be added after deployment.*

---

## ✨ UI Enhancements (v2.0)

The interface received a substantial polish pass:

- **🌙 Dark / Light mode** — theme toggle in the header, persisted to `localStorage` and defaulting to the OS preference. The entire surface palette (and all charts) recolor instantly.
- **🎛️ Interactive AHP Weight Tuner** — sliders on the *AHP Analysis* tab let you re-weight every criterion and recompute the ranking live (backed by the existing `custom_weights` API). Values auto-normalize to 100%.
- **Refined visuals** — glassmorphic sticky header & nav, animated gradient mesh background, gradient hero, richer cards with hover/entrance animations, and a custom scrollbar.
- **UX niceties** — `Ctrl/⌘ + Enter` to run, scenario persistence, auto-scroll to results, "Explore the Analysis" quick-jump cards, and shimmer skeleton loaders while data fetches.
- **Theme-aware charts** — Recharts axes, grids and tooltips adapt to the active theme.
- **Accessibility** — honors `prefers-reduced-motion`.

---

## 🔮 Future Improvements

1. **Real-time benchmark integration**: Auto-update fuzzy scores from Open LLM Leaderboard
2. ~~**User-adjustable AHP weights**~~: ✅ Implemented in v2.0 (Interactive Weight Tuner)
3. **Custom model addition**: Allow users to add new LLMs with their own scores
4. **PDF report generation**: Full PDF export with charts and graphs
5. **Historical tracking**: Store and compare recommendations over time
6. **Sensitivity analysis**: Show how weight changes affect the final ranking
7. **Multi-language support**: Internationalize the interface
8. **Authentication**: User accounts for saving scenarios and preferences
9. **Fine-grained domain detection**: NLP-based classification instead of keywords
10. **Benchmark scraping**: Automated data collection from multiple leaderboards

---

## 📚 References

- Saaty, T.L. (1980). *The Analytic Hierarchy Process*. McGraw-Hill.
- Zadeh, L.A. (1965). Fuzzy sets. *Information and Control*, 8(3), 338–353.
- Molodtsov, D. (1999). Soft set theory — First results. *Computers & Mathematics with Applications*, 37(4-5), 19–31.
- Maji, P.K., Biswas, R., & Roy, A.R. (2001). Fuzzy soft sets. *Journal of Fuzzy Mathematics*, 9(3), 589–602.
- Hugging Face. Open LLM Leaderboard. https://huggingface.co/spaces/open-llm-leaderboard

---

## 📄 License

This project is developed for academic purposes as a university project.
