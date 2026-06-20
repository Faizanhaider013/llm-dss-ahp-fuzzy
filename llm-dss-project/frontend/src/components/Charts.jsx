import { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  Cell
} from 'recharts'

const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

function useIsDark() {
  const [dark, setDark] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  )
  useEffect(() => {
    const obs = new MutationObserver(() =>
      setDark(document.documentElement.classList.contains('dark'))
    )
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => obs.disconnect()
  }, [])
  return dark
}

const CRITERIA_SHORT = {
  reasoning: 'Reasoning',
  coding: 'Coding',
  math: 'Math',
  long_context: 'Context',
  cost_efficiency: 'Cost',
  speed: 'Speed',
  privacy: 'Privacy',
  multimodal: 'Multimodal',
  domain_knowledge: 'Domain',
  hallucination_resistance: 'Anti-Halluc.'
}

export default function Charts({ data }) {
  const isDark = useIsDark()
  const gridColor = isDark ? '#24324a' : '#e2e8f0'
  const tickColor = isDark ? '#94a3b8' : '#475569'
  const tooltipStyle = {
    borderRadius: '12px',
    border: `1px solid ${isDark ? '#24324a' : '#e2e8f0'}`,
    background: isDark ? '#0f1729' : '#ffffff',
    color: isDark ? '#e2e8f0' : '#1e293b',
    boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
  }

  if (!data) {
    return (
      <div className="card text-center py-16 text-surface-500">
        <p className="text-4xl mb-3">📈</p>
        <p className="text-lg font-semibold mb-2 text-surface-700">No Data Yet</p>
        <p>Run a scenario from the Dashboard to see charts.</p>
      </div>
    )
  }

  // Bar chart data - final scores
  const barData = data.ranking.map(r => ({
    name: r.model,
    score: r.normalized_score
  }))

  // Radar chart data - top 3 models across criteria
  const top3 = data.ranking.slice(0, 3)
  const radarData = Object.keys(CRITERIA_SHORT).map(key => {
    const point = { criterion: CRITERIA_SHORT[key] }
    top3.forEach(m => {
      point[m.model] = (data.fuzzy_scores?.[m.model]?.[key] || 0) * 100
    })
    return point
  })

  // AHP weights chart
  const weightsData = Object.entries(data.ahp_weights || {}).map(([key, val]) => ({
    name: CRITERIA_SHORT[key] || key,
    weight: +(val * 100).toFixed(1)
  })).sort((a, b) => b.weight - a.weight)

  // Domain adjustments chart
  const adjData = Object.entries(data.domain_adjustments || {}).map(([key, val]) => ({
    name: CRITERIA_SHORT[key] || key,
    adjustment: val
  })).sort((a, b) => b.adjustment - a.adjustment)

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="section-title">📈 Visual Analysis</h2>
        <p className="section-subtitle">
          Graphical representation of LLM scores, criteria weights, and comparative analysis for the <strong>{data.detected_domain}</strong> domain.
        </p>
      </div>

      {/* Final Scores Bar Chart */}
      <div className="card">
        <div className="card-header"><span>📊</span> Final LLM Scores</div>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="name" tick={{ fontSize: 13, fontWeight: 600, fill: tickColor }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: tickColor }} label={{ value: 'Score (%)', angle: -90, position: 'insideLeft', fill: tickColor }} />
            <Tooltip
              cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }}
              contentStyle={tooltipStyle}
              formatter={(val) => [`${val}%`, 'Score']}
            />
            <Bar dataKey="score" radius={[8, 8, 0, 0]} barSize={50}>
              {barData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Radar Chart - Top 3 */}
      <div className="card">
        <div className="card-header"><span>🕸️</span> Radar Comparison — Top 3 LLMs</div>
        <ResponsiveContainer width="100%" height={420}>
          <RadarChart data={radarData}>
            <PolarGrid stroke={gridColor} />
            <PolarAngleAxis dataKey="criterion" tick={{ fontSize: 11, fill: tickColor }} />
            <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: tickColor }} />
            {top3.map((m, i) => (
              <Radar
                key={m.model}
                name={m.model}
                dataKey={m.model}
                stroke={COLORS[i]}
                fill={COLORS[i]}
                fillOpacity={0.15}
                strokeWidth={2}
              />
            ))}
            <Legend />
            <Tooltip contentStyle={tooltipStyle} formatter={(val) => `${val.toFixed(0)}%`} />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* AHP Weights */}
        <div className="card">
          <div className="card-header"><span>⚖️</span> AHP Criteria Weights</div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weightsData} layout="vertical" margin={{ top: 5, right: 30, left: 60, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis type="number" domain={[0, 20]} tick={{ fontSize: 11, fill: tickColor }} label={{ value: 'Weight (%)', position: 'insideBottom', offset: -2, fill: tickColor }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: tickColor }} width={80} />
              <Tooltip cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }} formatter={(val) => [`${val}%`, 'Weight']} contentStyle={tooltipStyle} />
              <Bar dataKey="weight" fill="#6366f1" radius={[0, 6, 6, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Domain Adjustments */}
        <div className="card">
          <div className="card-header"><span>🎯</span> Domain Importance ({data.detected_domain})</div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={adjData} layout="vertical" margin={{ top: 5, right: 30, left: 60, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis type="number" domain={[0, 2]} tick={{ fontSize: 11, fill: tickColor }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: tickColor }} width={80} />
              <Tooltip cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }} formatter={(val) => [`${val}x`, 'Multiplier']} contentStyle={tooltipStyle} />
              <Bar dataKey="adjustment" radius={[0, 6, 6, 0]} barSize={20}>
                {adjData.map((entry, i) => (
                  <Cell key={i} fill={entry.adjustment > 1.0 ? '#10b981' : entry.adjustment < 1.0 ? '#f59e0b' : '#94a3b8'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
