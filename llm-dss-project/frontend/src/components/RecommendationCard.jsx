import ReactMarkdown from 'react-markdown'
import { MODELS } from '../engine/data'

const medal = ['🥇', '🥈', '🥉']

export default function RecommendationCard({ data }) {
  if (!data) return null
  const winner = data.ranking[0]

  return (
    <div className="animate-fade-in space-y-6">
      {/* Winner Card */}
      <div className="winner-card pulse-glow">
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-4 mb-1">
            <span className="text-5xl drop-shadow-lg">🏆</span>
            <div>
              <p className="text-[11px] font-bold text-primary-300 uppercase tracking-[0.25em]">Recommended LLM</p>
              <h2 className="text-4xl sm:text-5xl font-black tracking-tight">{winner.model}</h2>
              <p className="text-sm text-white/60 mt-0.5">{MODELS[winner.model]?.full_name}</p>
            </div>
            <div className="w-full sm:w-auto sm:ml-auto text-left sm:text-right mt-2 sm:mt-0">
              <div className="text-5xl font-black tabular-nums text-primary-400" style={{ textShadow: '0 0 28px rgba(59,130,246,0.7)' }}>
                {winner.normalized_score}%
              </div>
              <p className="text-[11px] text-white/50 uppercase tracking-widest">match score</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5">
            <div className="bg-white/[0.06] rounded-xl px-4 py-3 border border-white/10">
              <p className="text-[11px] text-white/50 uppercase tracking-wider">Detected Domain</p>
              <p className="text-base font-bold truncate">{data.detected_domain}</p>
            </div>
            <div className="bg-white/[0.06] rounded-xl px-4 py-3 border border-white/10">
              <p className="text-[11px] text-white/50 uppercase tracking-wider">Provider</p>
              <p className="text-base font-bold truncate">{MODELS[winner.model]?.provider}</p>
            </div>
            <div className="bg-white/[0.06] rounded-xl px-4 py-3 border border-white/10">
              <p className="text-[11px] text-white/50 uppercase tracking-wider">Rank</p>
              <p className="text-base font-bold">#1 of {data.ranking.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Top 3 Quick Compare */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 stagger">
        {data.ranking.slice(0, 3).map((item, i) => {
          const a = MODELS[item.model]?.accent || '#3b82f6'
          return (
            <div key={item.model} className={`card ${i === 0 ? 'border-primary-500/60' : ''}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{medal[i]}</span>
                  <span className="inline-flex items-center gap-2 font-bold text-surface-900">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: a }} />
                    {item.model}
                  </span>
                </div>
                <span className="text-2xl font-black tabular-nums text-primary-400">{item.normalized_score}%</span>
              </div>
              <div className="score-bar">
                <div className="score-bar-fill" style={{ width: `${item.normalized_score}%` }} />
              </div>
              <div className="mt-3">
                <p className="text-[11px] font-bold text-emerald-400 mb-1 uppercase tracking-wide">Strengths</p>
                <p className="text-xs text-surface-600">{item.strengths?.join(', ')}</p>
              </div>
              <div className="mt-2">
                <p className="text-[11px] font-bold text-amber-400 mb-1 uppercase tracking-wide">Weaker in</p>
                <p className="text-xs text-surface-600">{item.weaknesses?.join(', ')}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Explanation */}
      <div className="card">
        <div className="card-header"><span>💡</span> Why this recommendation?</div>
        <div className="prose prose-sm prose-invert max-w-none text-surface-600 space-y-3 [&_strong]:text-surface-900">
          <ReactMarkdown>{data.explanation}</ReactMarkdown>
        </div>
      </div>
    </div>
  )
}
