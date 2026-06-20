import { useState, useEffect } from 'react'
import { getHuggingFaceData } from '../api'
import { SkeletonCards, SkeletonTable } from './Skeleton'

export default function BigDataSource() {
  const [hfData, setHfData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getHuggingFaceData()
      .then(data => { setHfData(data); setLoading(false) })
      .catch(err => { setError(err.message); setLoading(false) })
  }, [])

  if (loading) {
    return (
      <div className="space-y-8">
        <div>
          <h2 className="section-title">🗄️ Big Data Source</h2>
          <p className="section-subtitle">Loading Hugging Face data...</p>
        </div>
        <SkeletonCards count={4} />
        <SkeletonTable rows={6} cols={6} />
      </div>
    )
  }
  if (error) return <div className="bg-red-50 p-4 rounded-xl text-red-700 dark:bg-red-500/10 dark:text-red-300">Error: {error}</div>

  const models = hfData?.data ? Object.entries(hfData.data) : []

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="section-title">🗄️ Big Data Source</h2>
        <p className="section-subtitle">
          Model metadata from Hugging Face Hub API and seed benchmark data.
        </p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card text-center">
          <p className="text-xs text-surface-500 uppercase tracking-wider">Data Source</p>
          <p className="text-lg font-bold text-primary-600 mt-1">
            {hfData?.source === 'huggingface_api' ? '🌐 HF API' :
             hfData?.source === 'local_fallback' ? '💾 Local Fallback' :
             '🔀 Mixed'}
          </p>
        </div>
        <div className="card text-center">
          <p className="text-xs text-surface-500 uppercase tracking-wider">Records Loaded</p>
          <p className="text-2xl font-black text-surface-900 mt-1">{hfData?.record_count || 0}</p>
        </div>
        <div className="card text-center">
          <p className="text-xs text-surface-500 uppercase tracking-wider">Last Updated</p>
          <p className="text-sm font-bold text-surface-700 mt-1">
            {hfData?.last_updated ? new Date(hfData.last_updated).toLocaleString() : 'N/A'}
          </p>
        </div>
        <div className="card text-center">
          <p className="text-xs text-surface-500 uppercase tracking-wider">Status</p>
          <p className={`text-lg font-bold mt-1 ${hfData?.error ? 'text-yellow-600' : 'text-green-600'}`}>
            {hfData?.error ? '⚠️ Partial' : '✅ Active'}
          </p>
        </div>
      </div>

      {hfData?.error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800 dark:bg-yellow-500/10 dark:border-yellow-500/30 dark:text-yellow-300">
          <strong>Note:</strong> {hfData.error}
        </div>
      )}

      {/* Model Data Table */}
      <div className="card">
        <div className="card-header"><span>📋</span> Model Metadata Records</div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Repository ID</th>
                <th>Model Name</th>
                <th>Provider</th>
                <th>Downloads</th>
                <th>Likes</th>
                <th>Pipeline</th>
                <th>Source</th>
                <th>Tags</th>
              </tr>
            </thead>
            <tbody>
              {models.map(([repoId, info]) => (
                <tr key={repoId}>
                  <td className="font-mono text-xs text-primary-600">{repoId}</td>
                  <td className="font-semibold">{info.name}</td>
                  <td>{info.provider}</td>
                  <td className="font-mono">
                    {typeof info.downloads === 'number' ? info.downloads.toLocaleString() : info.downloads}
                  </td>
                  <td className="font-mono">
                    {typeof info.likes === 'number' ? info.likes.toLocaleString() : info.likes}
                  </td>
                  <td><span className="badge badge-primary">{info.pipeline_tag}</span></td>
                  <td>
                    <span className={`badge ${info.source === 'huggingface_api' ? 'badge-success' : 'badge-warning'}`}>
                      {info.source === 'huggingface_api' ? '🌐 API' : info.source === 'seed_data' ? '📊 Seed' : '💾 Fallback'}
                    </span>
                  </td>
                  <td className="text-xs text-surface-500 max-w-[200px] truncate">
                    {info.tags?.slice(0, 4).join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Explanation */}
      <div className="card bg-primary-50/40 border-primary-200 dark:bg-primary-500/10 dark:border-primary-500/30">
        <div className="card-header text-primary-700 dark:text-primary-300"><span>📝</span> Big Data Integration Explanation</div>
        <div className="space-y-3 text-sm text-primary-800 leading-relaxed dark:text-primary-200">
          <p>
            Real-world LLM evaluation data is inherently <strong>noisy, incomplete, and unstructured</strong>. 
            Models are evaluated across dozens of benchmarks with varying methodologies, and results change 
            frequently as models are updated.
          </p>
          <p>
            This system integrates data from two sources:
          </p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li><strong>Hugging Face Hub API</strong> — Provides real-time model metadata including download 
            counts, community likes, tags, and pipeline information for open-source models.</li>
            <li><strong>Seed Benchmark Matrix</strong> — Curated fuzzy membership scores derived from public 
            benchmark aggregations (MMLU, HumanEval, GSM8K, MATH, etc.) for all models including proprietary ones.</li>
          </ul>
          <p>
            Fuzzy soft set theory is particularly well-suited for this context because it can 
            <strong> convert uncertain, multi-source performance data into standardized membership scores</strong> 
            between 0 and 1, enabling fair comparison across heterogeneous evaluation frameworks.
          </p>
        </div>
      </div>
    </div>
  )
}
