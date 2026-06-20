import { useState, useEffect } from 'react'
import { getModels } from '../api'
import { SkeletonTable } from './Skeleton'

function getScoreColor(score) {
  if (score >= 0.9) return 'bg-emerald-100 text-emerald-800 font-bold dark:bg-emerald-500/20 dark:text-emerald-300'
  if (score >= 0.8) return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
  if (score >= 0.7) return 'bg-yellow-50 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-300'
  if (score >= 0.6) return 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300'
  return 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300'
}

const CRITERIA_LABELS = {
  reasoning: 'Reasoning',
  coding: 'Coding',
  math: 'Math',
  long_context: 'Long Context',
  cost_efficiency: 'Cost Eff.',
  speed: 'Speed',
  privacy: 'Privacy',
  multimodal: 'Multimodal',
  domain_knowledge: 'Domain Know.',
  hallucination_resistance: 'Halluc. Resist.'
}

export default function FuzzyMatrix({ data }) {
  const [fetched, setFetched] = useState(null)
  const [fetching, setFetching] = useState(() => !data?.fuzzy_scores)

  useEffect(() => {
    if (data?.fuzzy_scores || fetched) return
    getModels()
      .then(res => {
        const m = {}
        res.models.forEach(model => { m[model.name] = model.fuzzy_scores })
        setFetched(m)
      })
      .finally(() => setFetching(false))
  }, [data, fetched])

  const models = data?.fuzzy_scores ?? fetched
  const loading = !models && fetching

  if (loading) {
    return (
      <div className="space-y-8">
        <div>
          <h2 className="section-title">📊 Fuzzy Soft Set Membership Matrix</h2>
          <p className="section-subtitle">Loading fuzzy matrix...</p>
        </div>
        <SkeletonTable rows={6} cols={6} />
      </div>
    )
  }
  if (!models) return <div className="text-center py-16 text-surface-500">No data available.</div>

  const modelNames = Object.keys(models)
  const criteriaKeys = Object.keys(CRITERIA_LABELS)

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="section-title">📊 Fuzzy Soft Set Membership Matrix</h2>
        <p className="section-subtitle">
          Each cell represents the fuzzy membership value μ(LLM, Criterion) ∈ [0, 1], indicating how well
          each LLM satisfies each evaluation criterion.
        </p>
      </div>

      <div className="card">
        <div className="card-header"><span>🔬</span> Fuzzy Membership Values (F, E)</div>
        <p className="text-xs text-surface-500 mb-4">
          Universe U = &#123;{modelNames.join(', ')}&#125; | Parameter Set E = &#123;C1, C2, ..., C10&#125;
        </p>
        <div className="overflow-x-auto">
          <table className="data-table text-xs">
            <thead>
              <tr>
                <th className="sticky left-0 bg-card z-10">Model</th>
                {criteriaKeys.map(k => (
                  <th key={k} className="text-center whitespace-nowrap">{CRITERIA_LABELS[k]}</th>
                ))}
                <th className="text-center font-bold">Mean</th>
              </tr>
            </thead>
            <tbody>
              {modelNames.map(model => {
                const scores = models[model]
                const values = criteriaKeys.map(k => scores[k] || 0)
                const mean = values.reduce((a, b) => a + b, 0) / values.length
                return (
                  <tr key={model}>
                    <td className="sticky left-0 bg-card font-bold text-surface-900 z-10">{model}</td>
                    {criteriaKeys.map(k => {
                      const val = scores[k] || 0
                      return (
                        <td key={k} className={`text-center font-mono ${getScoreColor(val)}`}>
                          {val.toFixed(2)}
                        </td>
                      )
                    })}
                    <td className="text-center font-mono font-bold text-primary-600">{mean.toFixed(2)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend */}
      <div className="card">
        <div className="card-header"><span>🎨</span> Score Legend</div>
        <div className="flex flex-wrap gap-3">
          {[
            { range: '0.90 – 1.00', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300', label: 'Excellent' },
            { range: '0.80 – 0.89', cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300', label: 'Good' },
            { range: '0.70 – 0.79', cls: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-300', label: 'Average' },
            { range: '0.60 – 0.69', cls: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300', label: 'Below Avg' },
            { range: '< 0.60', cls: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300', label: 'Weak' },
          ].map(item => (
            <div key={item.range} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${item.cls}`}>
              {item.range} — {item.label}
            </div>
          ))}
        </div>
      </div>

      {/* Academic Note */}
      <div className="card bg-primary-50/40 border-primary-200 dark:bg-primary-500/10 dark:border-primary-500/30">
        <div className="card-header text-primary-700 dark:text-primary-300"><span>📝</span> Academic Note</div>
        <p className="text-sm text-primary-800 leading-relaxed dark:text-primary-200">
          These fuzzy membership values are seed data derived from public benchmark aggregations
          (MMLU, HumanEval, GSM8K, etc.) and expert assessments. In a production system, these values
          would be continuously updated using real-world performance data from Hugging Face Open LLM
          Leaderboard and other benchmark sources. The fuzzy soft set framework (Maji et al., 2001)
          allows us to represent this inherently uncertain and imprecise performance data as membership
          values between 0 and 1.
        </p>
      </div>
    </div>
  )
}
