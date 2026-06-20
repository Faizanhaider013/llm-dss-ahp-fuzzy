import { useState, useEffect, useMemo } from 'react'
import { getCriteria, recommendLLM } from '../api'
import { SkeletonTable } from './Skeleton'

export default function AhpCalculation({ data, setRecommendation }) {
  // Default criteria/weights fetched lazily when no recommendation is present.
  const [fetched, setFetched] = useState(null)
  const [fetching, setFetching] = useState(() => !data?.ahp_details)

  // Interactive weight tuning state.
  // `overrides` is null until the user moves a slider; the displayed values
  // otherwise come from the active AHP weights (`seedWeights`).
  const [overrides, setOverrides] = useState(null)   // {key: percent 0-100} | null
  const [recomputing, setRecomputing] = useState(false)

  useEffect(() => {
    if (data?.ahp_details || fetched) return
    getCriteria()
      .then(res => setFetched(res))
      .finally(() => setFetching(false))
  }, [data, fetched])

  const ahpData = useMemo(() => (
    data?.ahp_details
      ? { ...data.ahp_details, weights: data.ahp_weights, criteria: data.criteria }
      : fetched
  ), [data, fetched])
  const loading = !ahpData && fetching

  const seedWeights = useMemo(() => {
    const s = {}
    if (ahpData?.weights) {
      Object.entries(ahpData.weights).forEach(([k, v]) => { s[k] = +(v * 100).toFixed(1) })
    }
    return s
  }, [ahpData])

  const weights = overrides ?? seedWeights
  const dirty = overrides !== null

  if (loading) {
    return (
      <div className="space-y-8">
        <div>
          <h2 className="section-title">⚖️ Analytical Hierarchy Process (AHP)</h2>
          <p className="section-subtitle">Loading AHP data...</p>
        </div>
        <SkeletonTable rows={6} cols={5} />
        <SkeletonTable rows={5} cols={6} />
      </div>
    )
  }
  if (!ahpData) return <div className="text-center py-16 text-surface-500">No AHP data available. Run a scenario first or wait for the API.</div>

  const criteriaKeys = ahpData.criteria_keys || []
  const criteriaInfo = ahpData.criteria || []
  const criteriaMap = {}
  criteriaInfo.forEach(c => { criteriaMap[c.key] = c })

  const weightSum = Object.values(weights).reduce((a, b) => a + b, 0)

  const handleSlider = (key, val) => {
    setOverrides({ ...weights, [key]: +val })
  }

  const resetWeights = () => {
    setOverrides(null)
  }

  const recompute = async () => {
    if (!data?.scenario) return
    setRecomputing(true)
    try {
      // Pass raw values; backend normalizes to sum = 1.0
      const custom = {}
      Object.entries(weights).forEach(([k, v]) => { custom[k] = v / 100 || 0.0001 })
      const result = await recommendLLM(data.scenario, custom)
      setRecommendation(result)   // new data reseeds weights
      setOverrides(null)
    } catch (e) {
      console.error(e)
    } finally {
      setRecomputing(false)
    }
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="section-title">⚖️ Analytical Hierarchy Process (AHP)</h2>
        <p className="section-subtitle">
          AHP decomposes the decision into criteria, assigns pairwise importance, and derives a priority vector.
        </p>
      </div>

      {/* Interactive Weight Tuner */}
      {data?.scenario && (
        <div className="card border-primary-200 ring-1 ring-primary-500/10">
          <div className="card-header justify-between">
            <span className="flex items-center gap-2"><span>🎛️</span> Interactive Weight Tuner</span>
            <span className="badge badge-primary">Live re-ranking</span>
          </div>
          <p className="text-sm text-surface-500 mb-5">
            Adjust how much each criterion matters, then recompute the recommendation for{' '}
            <strong className="text-surface-700">"{data.detected_domain}"</strong>. Values are auto-normalized to 100%.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            {criteriaKeys.map(key => {
              const c = criteriaMap[key] || {}
              const raw = weights[key] || 0
              const norm = weightSum > 0 ? (raw / weightSum) * 100 : 0
              return (
                <div key={key}>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-sm font-medium text-surface-700 flex items-center gap-2">
                      <span className="badge badge-primary">{c.code || ''}</span>
                      {c.name || key}
                    </label>
                    <span className="text-sm font-mono font-bold text-primary-600 tabular-nums">{norm.toFixed(1)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0" max="30" step="0.5"
                    value={raw}
                    onChange={e => handleSlider(key, e.target.value)}
                    className="range-slider"
                  />
                </div>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-6 pt-5 border-t border-surface-200">
            <button onClick={recompute} disabled={recomputing || !dirty} className="btn-primary">
              {recomputing ? (<><span className="spinner" /> Recomputing...</>) : (<><span>🔄</span> Recompute Ranking</>)}
            </button>
            <button onClick={resetWeights} disabled={!dirty} className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed">
              ↺ Reset to defaults
            </button>
            {dirty && <span className="text-xs text-amber-600 dark:text-amber-400">Unsaved changes — recompute to apply</span>}
          </div>
        </div>
      )}

      {/* Criteria Weights */}
      <div className="card">
        <div className="card-header"><span>📊</span> Criteria Weights (Priority Vector)</div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Criterion</th>
                <th>Weight</th>
                <th>Visual</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {criteriaKeys.map((key, i) => {
                const c = criteriaMap[key] || {}
                const w = ahpData.weights?.[key] || 0
                return (
                  <tr key={key}>
                    <td><span className="badge badge-primary">{c.code || `C${i+1}`}</span></td>
                    <td className="font-semibold text-surface-900">{c.name || key}</td>
                    <td className="font-mono font-bold text-primary-600">{(w * 100).toFixed(1)}%</td>
                    <td style={{ minWidth: '120px' }}>
                      <div className="score-bar">
                        <div className="score-bar-fill" style={{ width: `${Math.min(100, (w / 0.2) * 100)}%` }} />
                      </div>
                    </td>
                    <td className="text-xs text-surface-500 max-w-xs">{c.description || ''}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pairwise Comparison Matrix */}
      <div className="card">
        <div className="card-header"><span>🔢</span> Pairwise Comparison Matrix</div>
        <p className="text-sm text-surface-500 mb-4">
          Each cell a<sub>ij</sub> = w<sub>i</sub> / w<sub>j</sub> represents how much more important criterion i is compared to j.
        </p>
        <div className="overflow-x-auto">
          <table className="data-table text-xs">
            <thead>
              <tr>
                <th></th>
                {criteriaKeys.map((k, i) => (
                  <th key={k} className="text-center">{criteriaMap[k]?.code || `C${i+1}`}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ahpData.pairwise_matrix?.map((row, i) => (
                <tr key={i}>
                  <td className="font-semibold">{criteriaMap[criteriaKeys[i]]?.code || `C${i+1}`}</td>
                  {row.map((val, j) => (
                    <td key={j} className={`text-center font-mono ${i === j ? 'bg-primary-50 font-bold dark:bg-primary-500/15' : ''}`}>
                      {val.toFixed(2)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Normalized Matrix */}
      <div className="card">
        <div className="card-header"><span>📐</span> Normalized Matrix</div>
        <p className="text-sm text-surface-500 mb-4">
          Each column is divided by its sum. The row averages give the priority vector.
        </p>
        <div className="overflow-x-auto">
          <table className="data-table text-xs">
            <thead>
              <tr>
                <th></th>
                {criteriaKeys.map((k, i) => (
                  <th key={k} className="text-center">{criteriaMap[k]?.code || `C${i+1}`}</th>
                ))}
                <th className="text-center font-bold">Priority</th>
              </tr>
            </thead>
            <tbody>
              {ahpData.normalized_matrix?.map((row, i) => (
                <tr key={i}>
                  <td className="font-semibold">{criteriaMap[criteriaKeys[i]]?.code || `C${i+1}`}</td>
                  {row.map((val, j) => (
                    <td key={j} className="text-center font-mono">{val.toFixed(4)}</td>
                  ))}
                  <td className="text-center font-mono font-bold text-primary-600">
                    {ahpData.priority_vector?.[i]?.toFixed(4) || ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Consistency Ratio */}
      <div className="card">
        <div className="card-header"><span>✅</span> Consistency Analysis</div>
        {ahpData.consistency && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-surface-100 rounded-xl p-4 text-center">
                <p className="text-xs text-surface-500 uppercase tracking-wider">λ_max</p>
                <p className="text-xl font-black text-surface-800">{ahpData.consistency.lambda_max}</p>
              </div>
              <div className="bg-surface-100 rounded-xl p-4 text-center">
                <p className="text-xs text-surface-500 uppercase tracking-wider">CI</p>
                <p className="text-xl font-black text-surface-800">{ahpData.consistency.consistency_index}</p>
              </div>
              <div className="bg-surface-100 rounded-xl p-4 text-center">
                <p className="text-xs text-surface-500 uppercase tracking-wider">RI (n=10)</p>
                <p className="text-xl font-black text-surface-800">{ahpData.consistency.random_index}</p>
              </div>
              <div className={`rounded-xl p-4 text-center ${ahpData.consistency.is_consistent ? 'bg-emerald-50 dark:bg-emerald-500/10' : 'bg-red-50 dark:bg-red-500/10'}`}>
                <p className="text-xs text-surface-500 uppercase tracking-wider">CR</p>
                <p className={`text-xl font-black ${ahpData.consistency.is_consistent ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                  {ahpData.consistency.consistency_ratio}
                </p>
              </div>
            </div>
            <div className={`rounded-xl p-4 text-sm border ${ahpData.consistency.is_consistent ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30' : 'bg-red-50 text-red-800 border-red-200 dark:bg-red-500/10 dark:text-red-300 dark:border-red-500/30'}`}>
              <strong>{ahpData.consistency.is_consistent ? '✅ Consistent' : '❌ Inconsistent'}:</strong>{' '}
              {ahpData.consistency.explanation}
            </div>
            <div className="bg-surface-100 rounded-xl p-4 text-xs text-surface-600 leading-relaxed">
              <strong>How CR is calculated:</strong> The Consistency Ratio (CR) measures how consistent the pairwise comparisons are.
              CR = CI / RI, where CI = (λ_max - n) / (n - 1) is the Consistency Index and RI is the Random Index for a matrix of size n.
              A CR &lt; 0.10 indicates that the judgments are acceptably consistent (Saaty, 1980).
              When weights are derived from a single priority vector (as in our default case), the matrix is perfectly consistent (CR ≈ 0).
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
