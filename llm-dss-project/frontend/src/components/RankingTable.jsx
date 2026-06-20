import { MODELS } from '../engine/data'

export default function RankingTable({ data }) {
  if (!data) return null

  const { ranking, criteria } = data
  const criteriaMap = {}
  if (criteria) {
    criteria.forEach(c => { criteriaMap[c.key] = c.name })
  }

  return (
    <div className="card animate-fade-in">
      <div className="card-header">
        <span>📋</span> Complete LLM Ranking
      </div>
      <p className="text-sm text-surface-500 mb-4">
        All models ranked by hybrid AHP-Fuzzy score for the <strong>{data.detected_domain}</strong> domain.
      </p>
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Model</th>
              <th>Score</th>
              <th>Score Bar</th>
              <th>Raw Score</th>
              <th>Strengths</th>
              <th>Weaknesses</th>
            </tr>
          </thead>
          <tbody>
            {ranking.map((item, i) => {
              const a = MODELS[item.model]?.accent || '#3b82f6'
              return (
              <tr key={item.model} className={i === 0 ? 'bg-primary-500/[0.07]' : ''}>
                <td>
                  <span className="text-lg">
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${item.rank}`}
                  </span>
                </td>
                <td>
                  <span className="inline-flex items-center gap-2 font-bold text-surface-900">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: a }} />
                    {item.model}
                  </span>
                </td>
                <td>
                  <span className={`text-lg font-black tabular-nums ${i === 0 ? 'text-primary-400' : 'text-surface-700'}`}>
                    {item.normalized_score}%
                  </span>
                </td>
                <td style={{ minWidth: '160px' }}>
                  <div className="score-bar">
                    <div className="score-bar-fill" style={{ width: `${item.normalized_score}%` }} />
                  </div>
                </td>
                <td className="text-xs text-surface-500 font-mono">{item.raw_score}</td>
                <td className="text-xs text-emerald-400">{item.strengths?.slice(0, 2).join(', ')}</td>
                <td className="text-xs text-red-400">{item.weaknesses?.slice(0, 2).join(', ')}</td>
              </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
