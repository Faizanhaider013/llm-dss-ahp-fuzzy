import { useState, useEffect } from 'react'

const PREDEFINED_SCENARIOS = [
  { label: '🏦 Banking System', text: 'I want to build a banking system with customer support, fraud detection, document analysis, and secure financial workflows.' },
  { label: '🏥 Healthcare Summarizer', text: 'I want an LLM for healthcare report summarization, patient record analysis, and clinical decision support.' },
  { label: '💻 Coding Assistant', text: 'I need an LLM for coding, debugging, code review, and software architecture design.' },
  { label: '⚖️ Legal Contract Analyzer', text: 'I want to analyze legal contracts, extract risk clauses, and automate compliance checking for legal documents.' },
  { label: '💬 Customer Support Chatbot', text: 'I need a chatbot for customer support that can handle FAQs, complaints, ticket routing, and live assistance.' },
  { label: '🎓 Educational Tutor', text: 'I want an AI tutor for students that explains concepts, grades assignments, and provides personalized learning paths.' },
  { label: '📣 Marketing Content Generator', text: 'I need an LLM to generate marketing content, social media posts, SEO articles, and email campaigns.' },
  { label: '📊 Data Analytics Assistant', text: 'I want an AI assistant for data analysis, SQL query generation, dashboard creation, and statistical insights.' },
]

const STORAGE_KEY = 'llm-dss-scenario'

export default function ScenarioInput({ onSubmit, loading }) {
  const [scenario, setScenario] = useState(() => {
    if (typeof window === 'undefined') return ''
    return localStorage.getItem(STORAGE_KEY) || ''
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, scenario)
  }, [scenario])

  const handleSubmit = () => {
    if (scenario.trim()) onSubmit(scenario.trim())
  }

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Text Input */}
      <div className="card">
        <div className="card-header">
          <span>📝</span> Enter Your Scenario
        </div>
        <textarea
          id="scenario-input"
          value={scenario}
          onChange={e => setScenario(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Describe your use case... e.g., 'I want to build a banking chatbot for fraud detection and customer support.'"
          rows={5}
          className="w-full px-4 py-3 rounded-xl border-2 border-surface-200 bg-card focus:border-primary-500 focus:ring-4 focus:ring-primary-500/15 outline-none resize-none text-surface-800 placeholder:text-surface-400 transition-all text-sm leading-relaxed"
        />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <p className="text-xs text-surface-400">
              {scenario.length > 0 ? `${scenario.length} characters` : 'Type or pick a scenario below'}
            </p>
            {scenario.length > 0 && (
              <button
                onClick={() => setScenario('')}
                className="text-xs text-surface-400 hover:text-red-500 transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}
            <span className="hidden sm:inline text-xs text-surface-400">
              · <kbd className="px-1.5 py-0.5 rounded border border-surface-300 bg-surface-100 font-mono text-[10px]">Ctrl</kbd>
              + <kbd className="px-1.5 py-0.5 rounded border border-surface-300 bg-surface-100 font-mono text-[10px]">Enter</kbd> to run
            </span>
          </div>
          <button
            id="recommend-btn"
            onClick={handleSubmit}
            disabled={!scenario.trim() || loading}
            className="btn-primary"
          >
            {loading ? (
              <>
                <span className="spinner" />
                Analyzing...
              </>
            ) : (
              <>
                <span>🔍</span>
                Recommend Best LLM
              </>
            )}
          </button>
        </div>
      </div>

      {/* Predefined Scenarios */}
      <div>
        <p className="text-sm font-semibold text-surface-600 mb-3">Quick Select — Predefined Scenarios</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PREDEFINED_SCENARIOS.map((s, i) => {
            const active = scenario.trim() === s.text
            return (
              <button
                key={i}
                onClick={() => setScenario(s.text)}
                className={`text-left px-4 py-3 rounded-xl border transition-all duration-200 cursor-pointer group ${
                  active
                    ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-500/20 dark:bg-primary-500/10'
                    : 'border-surface-200 bg-card hover:border-primary-400 hover:bg-surface-100'
                }`}
              >
                <span className={`text-sm font-semibold ${active ? 'text-primary-600' : 'text-surface-700 group-hover:text-primary-600'}`}>
                  {s.label}
                </span>
                <p className="text-xs text-surface-400 mt-1 line-clamp-2">
                  {s.text}
                </p>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
