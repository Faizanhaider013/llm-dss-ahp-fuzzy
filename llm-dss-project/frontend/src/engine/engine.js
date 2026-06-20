// ============================================================
//  Client-side decision engine — a faithful JS port of the
//  Python backend (AHP + Fuzzy Soft Set hybrid scoring).
//  No network calls: everything runs in the browser.
// ============================================================
import { MODELS, CRITERIA, DOMAINS } from './data.js'

const CRITERIA_KEYS = CRITERIA.map((c) => c.key)
const CRITERIA_MAP = Object.fromEntries(CRITERIA.map((c) => [c.key, c]))

// Random Consistency Index (Saaty, 1980)
const RI_TABLE = { 1: 0, 2: 0, 3: 0.58, 4: 0.9, 5: 1.12, 6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49, 11: 1.51, 12: 1.48, 13: 1.56, 14: 1.57, 15: 1.59 }

const round = (n, d = 4) => {
  const f = 10 ** d
  return Math.round((n + Number.EPSILON) * f) / f
}

function getDefaultWeights() {
  const w = {}
  CRITERIA.forEach((c) => { w[c.key] = c.default_weight })
  const total = Object.values(w).reduce((a, b) => a + b, 0)
  Object.keys(w).forEach((k) => { w[k] = w[k] / total })
  return w
}

// ---------- AHP ----------
export function runAhp(customWeights = null) {
  let weights = customWeights ? { ...customWeights } : getDefaultWeights()
  const total = Object.values(weights).reduce((a, b) => a + b, 0) || 1
  weights = Object.fromEntries(CRITERIA_KEYS.map((k) => [k, (weights[k] || 0) / total]))

  const n = CRITERIA_KEYS.length
  // Pairwise matrix a_ij = w_i / w_j
  const pairwise = CRITERIA_KEYS.map((ki) =>
    CRITERIA_KEYS.map((kj) => (weights[kj] > 0 ? weights[ki] / weights[kj] : 1)),
  )
  // Normalize columns, priority vector = row means
  const colSums = CRITERIA_KEYS.map((_, j) => pairwise.reduce((s, row) => s + row[j], 0) || 1)
  const normalized = pairwise.map((row) => row.map((v, j) => v / colSums[j]))
  const priority = normalized.map((row) => row.reduce((a, b) => a + b, 0) / n)

  // Consistency
  const weightedSum = pairwise.map((row) => row.reduce((s, v, j) => s + v * priority[j], 0))
  const lambdaMax = weightedSum.reduce((s, v, i) => s + v / (priority[i] || 1e-10), 0) / n
  const ci = n <= 1 ? 0 : (lambdaMax - n) / (n - 1)
  const ri = RI_TABLE[n] || 1.49
  const cr = ri > 0 ? ci / ri : 0
  const consistent = cr < 0.1

  return {
    criteria: CRITERIA,
    criteria_keys: CRITERIA_KEYS,
    weights: Object.fromEntries(CRITERIA_KEYS.map((k) => [k, round(weights[k])])),
    pairwise_matrix: pairwise.map((r) => r.map((v) => round(v))),
    normalized_matrix: normalized.map((r) => r.map((v) => round(v))),
    priority_vector: priority.map((v) => round(v)),
    consistency: {
      lambda_max: round(lambdaMax),
      consistency_index: round(ci, 6),
      random_index: round(ri, 2),
      consistency_ratio: round(cr, 6),
      is_consistent: consistent,
      explanation: `λ_max = ${lambdaMax.toFixed(4)}, CI = ${ci.toFixed(6)}, RI = ${ri.toFixed(2)}, CR = ${cr.toFixed(6)}. ${consistent ? 'The matrix IS consistent (CR < 0.10).' : 'The matrix is NOT consistent (CR ≥ 0.10).'}`,
    },
  }
}

// ---------- Fuzzy soft set ----------
function fuzzyMatrix() {
  return Object.fromEntries(Object.entries(MODELS).map(([name, info]) => [name, info.scores]))
}

function strengthsWeaknesses(scores) {
  const sorted = CRITERIA_KEYS.map((k) => [k, scores[k] ?? 0]).sort((a, b) => b[1] - a[1])
  const fmt = ([k, v]) => `${CRITERIA_MAP[k]?.name || k} (${v.toFixed(2)})`
  return { strengths: sorted.slice(0, 3).map(fmt), weaknesses: sorted.slice(-3).map(fmt) }
}

function hybridScores(matrix, ahpWeights, domainAdj) {
  const raw = {}
  const breakdowns = {}
  for (const [model, scores] of Object.entries(matrix)) {
    let total = 0
    const breakdown = {}
    for (const c of CRITERIA_KEYS) {
      const w = ahpWeights[c] || 0
      const d = domainAdj[c] ?? 1
      const f = scores[c] ?? 0
      const contribution = w * d * f
      total += contribution
      breakdown[c] = { ahp_weight: round(w), domain_adjustment: round(d, 2), fuzzy_score: round(f, 2), contribution: round(contribution) }
    }
    raw[model] = total
    breakdowns[model] = breakdown
  }

  // Absolute normalization: score as a % of the ideal (a hypothetical
  // model that scores 1.0 on every criterion for this domain/weights).
  // This gives interpretable, varied percentages instead of always 98%.
  const ideal = CRITERIA_KEYS.reduce((s, c) => s + (ahpWeights[c] || 0) * (domainAdj[c] ?? 1), 0) || 1

  const results = Object.entries(raw).map(([model, rawScore]) => ({
    model,
    raw_score: round(rawScore),
    normalized_score: round((rawScore / ideal) * 100, 1),
    breakdown: breakdowns[model],
  }))
  results.sort((a, b) => b.raw_score - a.raw_score)
  results.forEach((r, i) => { r.rank = i + 1 })
  return results
}

// ---------- Domain classification ----------
export function classifyScenario(scenario) {
  const text = (scenario || '').toLowerCase()
  let best = 'General Purpose'
  let bestScore = 0
  for (const [domain, info] of Object.entries(DOMAINS)) {
    if (domain === 'General Purpose') continue
    const matches = info.keywords.filter((kw) => {
      const re = new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`)
      return re.test(text)
    }).length
    if (matches > bestScore) { bestScore = matches; best = domain }
  }
  return best
}

// ---------- Explanation ----------
function generateExplanation(detectedDomain, ranking, domainAdj, matrix) {
  const winner = ranking[0]
  const runnerUp = ranking[1]
  const sortedAdj = Object.entries(domainAdj).sort((a, b) => b[1] - a[1])
  const topCriteria = sortedAdj.filter(([, v]) => v > 1.0).slice(0, 4).map(([k]) => CRITERIA_MAP[k]?.name || k)
  const w = strengthsWeaknesses(matrix[winner.model])

  const parts = [
    `**${winner.model}** is recommended as the best LLM for this scenario with a score of **${winner.normalized_score}%**.`,
  ]
  if (topCriteria.length) {
    parts.push(`The scenario was classified as **${detectedDomain}**. This domain prioritizes ${topCriteria.join(', ')}. ${winner.model} scored highest across these weighted criteria, making it the optimal choice.`)
  }
  parts.push(`**Key Strengths of ${winner.model}:** ${w.strengths.join(', ')}.`)
  if (runnerUp) {
    const diff = winner.normalized_score - runnerUp.normalized_score
    const r = strengthsWeaknesses(matrix[runnerUp.model])
    const closeness = diff < 3 ? 'very close runner-up' : diff < 8 ? 'strong alternative' : 'notable alternative'
    parts.push(`**${runnerUp.model}** (${runnerUp.normalized_score}%) is a ${closeness}, scoring ${diff.toFixed(1)}% behind. It excels in ${r.strengths.slice(0, 2).join(', ')}.`)
  }
  if (winner.breakdown) {
    const topFactors = Object.entries(winner.breakdown).sort((a, b) => b[1].contribution - a[1].contribution).slice(0, 3).map(([k]) => CRITERIA_MAP[k]?.name || k)
    parts.push(`**Most Influential Criteria:** ${topFactors.join(', ')}.`)
  }
  parts.push(`**Areas for Consideration:** ${winner.model} scores relatively lower in ${w.weaknesses.join(', ')}. If these criteria are critical, consider the runner-up.`)
  return parts.join('\n\n')
}

// ---------- Public API ----------
export function recommend(scenario, customWeights = null) {
  const detectedDomain = classifyScenario(scenario)
  const domainAdj = DOMAINS[detectedDomain].adjustments
  const ahp = runAhp(customWeights)
  const matrix = fuzzyMatrix()
  const ranking = hybridScores(matrix, ahp.weights, domainAdj)

  ranking.forEach((r) => {
    const sw = strengthsWeaknesses(matrix[r.model])
    r.strengths = sw.strengths
    r.weaknesses = sw.weaknesses
  })

  return {
    scenario,
    detected_domain: detectedDomain,
    ranking,
    recommended_model: ranking[0]?.model || 'Unknown',
    explanation: generateExplanation(detectedDomain, ranking, domainAdj, matrix),
    ahp_weights: ahp.weights,
    ahp_details: {
      pairwise_matrix: ahp.pairwise_matrix,
      normalized_matrix: ahp.normalized_matrix,
      priority_vector: ahp.priority_vector,
      consistency: ahp.consistency,
      criteria_keys: CRITERIA_KEYS,
    },
    fuzzy_scores: Object.fromEntries(Object.entries(matrix).map(([m, s]) => [m, Object.fromEntries(Object.entries(s).map(([k, v]) => [k, round(v, 2)]))])),
    domain_adjustments: domainAdj,
    criteria: CRITERIA.map((c) => ({ code: c.code, key: c.key, name: c.name, description: c.description })),
  }
}
