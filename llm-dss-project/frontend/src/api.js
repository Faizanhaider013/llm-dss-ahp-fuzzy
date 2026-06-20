// Client-side "API": the decision engine runs entirely in the browser,
// so the app is fully standalone (no backend server required).
// Functions stay async to keep the component code unchanged.
import { recommend, runAhp } from './engine/engine.js'
import { MODELS, DOMAINS, HF_DATA } from './engine/data.js'

const tick = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 120))

export async function getModels() {
  const models = Object.entries(MODELS).map(([name, info]) => ({
    name, id: info.id, full_name: info.full_name, type: info.type, provider: info.provider, fuzzy_scores: info.scores,
  }))
  return tick({ models, total: models.length })
}

export async function getCriteria() {
  const ahp = runAhp()
  return tick({
    criteria: ahp.criteria,
    weights: ahp.weights,
    pairwise_matrix: ahp.pairwise_matrix,
    normalized_matrix: ahp.normalized_matrix,
    priority_vector: ahp.priority_vector,
    consistency: ahp.consistency,
    criteria_keys: ahp.criteria_keys,
  })
}

export async function recommendLLM(scenario, customWeights = null) {
  return tick(recommend(scenario, customWeights))
}

export async function getHuggingFaceData() {
  return tick(HF_DATA)
}

export async function getDomains() {
  return tick({ domains: DOMAINS })
}
