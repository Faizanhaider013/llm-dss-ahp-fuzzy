export default function ReportExport({ data }) {
  if (!data) {
    return (
      <div className="card text-center py-16 text-surface-500">
        <p className="text-4xl mb-3">📄</p>
        <p className="text-lg font-semibold mb-2 text-surface-700">No Report Available</p>
        <p>Run a scenario from the Dashboard first to generate a report.</p>
      </div>
    )
  }

  const generateReport = () => {
    const winner = data.ranking[0]
    const now = new Date().toLocaleString()

    const criteriaRows = data.criteria?.map(c => {
      const w = data.ahp_weights?.[c.key] || 0
      const adj = data.domain_adjustments?.[c.key] || 1
      return `<tr>
        <td style="padding:8px;border:1px solid #ddd">${c.code}</td>
        <td style="padding:8px;border:1px solid #ddd">${c.name}</td>
        <td style="padding:8px;border:1px solid #ddd;text-align:center">${(w * 100).toFixed(1)}%</td>
        <td style="padding:8px;border:1px solid #ddd;text-align:center">${adj}x</td>
      </tr>`
    }).join('') || ''

    const rankingRows = data.ranking.map((r, i) => {
      return `<tr style="${i === 0 ? 'background:#eef2ff;font-weight:bold' : ''}">
        <td style="padding:8px;border:1px solid #ddd;text-align:center">#${r.rank}</td>
        <td style="padding:8px;border:1px solid #ddd">${r.model}</td>
        <td style="padding:8px;border:1px solid #ddd;text-align:center">${r.normalized_score}%</td>
        <td style="padding:8px;border:1px solid #ddd;text-align:center">${r.raw_score}</td>
        <td style="padding:8px;border:1px solid #ddd;font-size:11px">${r.strengths?.join(', ')}</td>
        <td style="padding:8px;border:1px solid #ddd;font-size:11px">${r.weaknesses?.join(', ')}</td>
      </tr>`
    }).join('')

    const fuzzyRows = Object.entries(data.fuzzy_scores || {}).map(([model, scores]) => {
      const cells = Object.values(scores).map(v =>
        `<td style="padding:6px;border:1px solid #ddd;text-align:center;font-size:11px">${v.toFixed(2)}</td>`
      ).join('')
      return `<tr><td style="padding:6px;border:1px solid #ddd;font-weight:bold">${model}</td>${cells}</tr>`
    }).join('')

    const fuzzyHeaders = data.criteria?.map(c =>
      `<th style="padding:6px;border:1px solid #ddd;font-size:10px;text-align:center">${c.name}</th>`
    ).join('') || ''

    const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>LLM DSS Report — ${data.detected_domain}</title>
<style>
  body{font-family:'Segoe UI',Arial,sans-serif;max-width:900px;margin:40px auto;padding:20px;color:#1e293b;line-height:1.6}
  h1{color:#4f46e5;border-bottom:3px solid #4f46e5;padding-bottom:10px}
  h2{color:#334155;margin-top:30px;border-bottom:1px solid #e2e8f0;padding-bottom:8px}
  table{border-collapse:collapse;width:100%;margin:15px 0;font-size:13px}
  th{background:#f1f5f9;padding:8px;border:1px solid #ddd;text-align:left;font-size:11px;text-transform:uppercase}
  .winner{background:linear-gradient(135deg,#4f46e5,#3730a3);color:white;padding:20px;border-radius:12px;margin:20px 0}
  .winner h3{margin:0;font-size:24px}
  .badge{display:inline-block;background:#eef2ff;color:#4f46e5;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:600;margin:4px}
  .explanation{background:#f8fafc;border-left:4px solid #4f46e5;padding:15px;margin:15px 0;border-radius:0 8px 8px 0}
  .footer{text-align:center;color:#94a3b8;font-size:12px;margin-top:40px;padding-top:20px;border-top:1px solid #e2e8f0}
  @media print{body{margin:0;padding:15px}.winner{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body>
<h1>🧠 LLM Decision Support System — Report</h1>
<p><strong>Generated:</strong> ${now}</p>

<h2>📝 User Scenario</h2>
<div class="explanation">${data.scenario}</div>

<h2>🎯 Detected Domain</h2>
<span class="badge">${data.detected_domain}</span>

<h2>🏆 Recommendation</h2>
<div class="winner">
  <h3>${winner.model} — ${winner.normalized_score}%</h3>
  <p>Rank #1 of ${data.ranking.length} models evaluated</p>
</div>

<h2>💡 Explanation</h2>
<div class="explanation">${data.explanation?.replace(/\*\*/g, '').replace(/\n\n/g, '<br><br>')}</div>

<h2>📊 Complete Ranking</h2>
<table>
  <thead><tr><th>Rank</th><th>Model</th><th>Score</th><th>Raw</th><th>Strengths</th><th>Weaknesses</th></tr></thead>
  <tbody>${rankingRows}</tbody>
</table>

<h2>⚖️ AHP Criteria Weights</h2>
<table>
  <thead><tr><th>Code</th><th>Criterion</th><th>AHP Weight</th><th>Domain Adj.</th></tr></thead>
  <tbody>${criteriaRows}</tbody>
</table>

<h2>🔬 Fuzzy Soft Set Matrix</h2>
<table>
  <thead><tr><th>Model</th>${fuzzyHeaders}</tr></thead>
  <tbody>${fuzzyRows}</tbody>
</table>

<h2>📖 Methodology</h2>
<p><strong>Formula:</strong> Score(LLM) = Σ [AHP_weight(c) × Domain_importance(c) × μ(LLM, c)]</p>
<p>This system uses a hybrid of Analytical Hierarchy Process (AHP) for structured criteria weighting
and Fuzzy Soft Set Theory for representing uncertain LLM capabilities. Domain-specific adjustments
contextualize the recommendation to the user's scenario.</p>

<div class="footer">
  <p>Hybrid Decision Support System for LLM Selection</p>
  <p>AHP + Fuzzy Soft Set Theory + Big Data Analytics</p>
  <p>University Academic Project © ${new Date().getFullYear()}</p>
</div>
</body></html>`

    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `LLM_DSS_Report_${data.detected_domain.replace(/[^a-zA-Z]/g, '_')}.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="section-title">📄 Report Export</h2>
        <p className="section-subtitle">
          Download a complete report of the analysis results.
        </p>
      </div>

      {/* Report Preview */}
      <div className="card">
        <div className="card-header"><span>👁️</span> Report Preview</div>
        <div className="bg-surface-50 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-4">
            <span className="text-4xl">📋</span>
            <div>
              <h3 className="font-bold text-surface-900 text-lg">LLM Decision Support System Report</h3>
              <p className="text-sm text-surface-500">Domain: {data.detected_domain}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
            <div className="bg-card rounded-lg p-3 border border-surface-200">
              <p className="text-xs text-surface-500">Recommended</p>
              <p className="font-bold text-primary-600">{data.recommended_model}</p>
            </div>
            <div className="bg-card rounded-lg p-3 border border-surface-200">
              <p className="text-xs text-surface-500">Score</p>
              <p className="font-bold text-primary-600">{data.ranking[0]?.normalized_score}%</p>
            </div>
            <div className="bg-card rounded-lg p-3 border border-surface-200">
              <p className="text-xs text-surface-500">Models Evaluated</p>
              <p className="font-bold">{data.ranking.length}</p>
            </div>
            <div className="bg-card rounded-lg p-3 border border-surface-200">
              <p className="text-xs text-surface-500">Criteria Used</p>
              <p className="font-bold">{data.criteria?.length || 10}</p>
            </div>
          </div>

          <div className="text-sm text-surface-600">
            <p><strong>Report includes:</strong></p>
            <ul className="list-disc list-inside space-y-1 mt-1 ml-2 text-xs">
              <li>User scenario and detected domain</li>
              <li>Complete LLM ranking with scores</li>
              <li>AHP criteria weights and domain adjustments</li>
              <li>Full fuzzy soft set membership matrix</li>
              <li>Decision explanation and methodology</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Download Button */}
      <div className="flex justify-center">
        <button
          id="download-report-btn"
          onClick={generateReport}
          className="btn-primary text-lg px-8 py-4"
        >
          <span>📥</span> Download Report (HTML)
        </button>
      </div>

      <p className="text-center text-xs text-surface-400">
        The report is generated as a styled HTML file that can be opened in any browser and printed to PDF.
      </p>
    </div>
  )
}
