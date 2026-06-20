import { useState, useRef, useEffect } from 'react'
import ScenarioInput from './ScenarioInput'
import RecommendationCard from './RecommendationCard'
import RankingTable from './RankingTable'
import { recommendLLM } from '../api'

export default function Dashboard({ recommendation, setRecommendation, goTo }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const resultsRef = useRef(null)

  const handleSubmit = async (scenario) => {
    setLoading(true)
    setError(null)
    try {
      const result = await recommendLLM(scenario)
      setRecommendation(result)
    } catch (err) {
      setError(err.message || 'Something went wrong. Make sure the backend is running on port 8000.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (recommendation && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [recommendation])

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="text-center py-8 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full badge badge-primary mb-5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75 animate-ping" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-400" />
          </span>
          Hybrid Multi-Criteria Decision Engine
        </div>
        <h1 className="text-4xl md:text-6xl font-black text-surface-900 mb-4 tracking-tight">
          Pick the <span className="text-primary-400">Best LLM</span><br className="hidden sm:block" /> for any use case
        </h1>
        <p className="text-surface-500 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
          Describe your scenario and the engine ranks 6 leading models using{' '}
          <strong className="text-surface-800">AHP</strong> +{' '}
          <strong className="text-surface-800">Fuzzy Soft Set</strong> multi-criteria scoring.
          Runs entirely in your browser — no setup.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
          <span className="badge badge-primary">6 LLM Models</span>
          <span className="badge badge-primary">10 Criteria</span>
          <span className="badge badge-primary">10 Domains</span>
          <span className="badge badge-success">⚡ Standalone</span>
        </div>
      </div>

      {/* Scenario Input */}
      <ScenarioInput onSubmit={handleSubmit} loading={loading} />

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm dark:bg-red-500/10 dark:border-red-500/30 dark:text-red-300">
          <strong>⚠️ Error:</strong> {error}
        </div>
      )}

      {/* Results */}
      {recommendation && (
        <div ref={resultsRef} className="space-y-8 scroll-mt-32">
          <RecommendationCard data={recommendation} />
          <RankingTable data={recommendation} />

          {/* Quick navigation to deeper analysis */}
          <div className="card">
            <div className="card-header"><span>🧭</span> Explore the Analysis</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: 'ahp', icon: '⚖️', label: 'AHP Weights', desc: 'Tune criteria live' },
                { id: 'fuzzy', icon: '📊', label: 'Fuzzy Matrix', desc: 'Membership values' },
                { id: 'charts', icon: '📈', label: 'Charts', desc: 'Visual comparison' },
                { id: 'report', icon: '📄', label: 'Report', desc: 'Download results' },
              ].map(a => (
                <button
                  key={a.id}
                  onClick={() => goTo?.(a.id)}
                  className="text-left p-4 rounded-xl border border-surface-200 bg-card hover:border-primary-400 hover:bg-surface-100 transition-all duration-200 cursor-pointer group"
                >
                  <span className="text-2xl">{a.icon}</span>
                  <p className="font-semibold text-surface-800 mt-2 group-hover:text-primary-600">{a.label}</p>
                  <p className="text-xs text-surface-400">{a.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
