import { useState } from 'react'
import Dashboard from './components/Dashboard'
import AhpCalculation from './components/AhpCalculation'
import FuzzyMatrix from './components/FuzzyMatrix'
import Charts from './components/Charts'
import Methodology from './components/Methodology'
import BigDataSource from './components/BigDataSource'
import ReportExport from './components/ReportExport'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
  { id: 'ahp', label: 'AHP Analysis', icon: '⚖️' },
  { id: 'fuzzy', label: 'Fuzzy Matrix', icon: '📊' },
  { id: 'charts', label: 'Charts', icon: '📈' },
  { id: 'methodology', label: 'Methodology', icon: '📖' },
  { id: 'bigdata', label: 'Data Source', icon: '🗄️' },
  { id: 'report', label: 'Report', icon: '📄' },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [recommendation, setRecommendation] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)

  const go = (id) => {
    setActiveTab(id)
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard recommendation={recommendation} setRecommendation={setRecommendation} goTo={go} />
      case 'ahp': return <AhpCalculation data={recommendation} setRecommendation={setRecommendation} />
      case 'fuzzy': return <FuzzyMatrix data={recommendation} />
      case 'charts': return <Charts data={recommendation} />
      case 'methodology': return <Methodology />
      case 'bigdata': return <BigDataSource />
      case 'report': return <ReportExport data={recommendation} />
      default: return <Dashboard recommendation={recommendation} setRecommendation={setRecommendation} goTo={go} />
    }
  }

  const sidebar = (
    <>
      <div className="flex items-center gap-3 px-2 mb-8">
        <div className="w-11 h-11 rounded-2xl bg-primary-600 flex items-center justify-center shadow-lg shadow-primary-600/40">
          <span className="text-white text-2xl">🧠</span>
        </div>
        <div>
          <h1 className="text-base font-extrabold text-surface-900 leading-tight">LLM&nbsp;Picker</h1>
          <p className="text-[11px] text-surface-500 leading-tight">AHP · Fuzzy Soft Set</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {NAV_ITEMS.map(item => (
          <button key={item.id} onClick={() => go(item.id)} className={`nav-link w-full ${activeTab === item.id ? 'active' : ''}`}>
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
            {item.id === 'dashboard' && recommendation && (
              <span className="ml-auto badge badge-success !py-0 !px-2 text-[10px]">●</span>
            )}
          </button>
        ))}
      </nav>

      <div className="mt-6 pt-5 border-t border-white/10 px-2">
        <div className="badge badge-primary mb-2">⚡ Runs in your browser</div>
        <p className="text-[11px] text-surface-500 leading-relaxed">
          Hybrid multi-criteria decision engine.<br />No backend required.
        </p>
      </div>
    </>
  )

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="sidebar hidden lg:flex flex-col fixed inset-y-0 left-0 w-64 p-4 z-40">
        {sidebar}
      </aside>

      {/* Mobile top bar */}
      <header className="glass lg:hidden sticky top-0 z-50 flex items-center justify-between px-4 h-14 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-xl">🧠</span>
          <span className="font-extrabold text-surface-900">LLM Picker</span>
        </div>
        <button className="icon-btn" onClick={() => setMenuOpen(o => !o)} aria-label="Menu">
          {menuOpen ? '✕' : '☰'}
        </button>
      </header>

      {/* Mobile drawer */}
      {menuOpen && (
        <>
          <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setMenuOpen(false)} />
          <aside className="sidebar fixed inset-y-0 left-0 w-64 p-4 z-50 flex flex-col lg:hidden animate-fade-in">
            {sidebar}
          </aside>
        </>
      )}

      {/* Main content */}
      <div className="lg:pl-64">
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-8">
          {renderPage()}
        </main>
        <footer className="lg:pl-0 border-t border-white/10 mt-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 text-center text-xs text-surface-500">
            <p className="font-semibold text-surface-700">Hybrid Decision Support System for LLM Selection</p>
            <p className="mt-1">AHP · Fuzzy Soft Set Theory · Big Data Analytics — University Academic Project © {new Date().getFullYear()}</p>
          </div>
        </footer>
      </div>
    </div>
  )
}
