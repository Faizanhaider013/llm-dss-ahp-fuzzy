export default function Methodology() {
  const sections = [
    {
      title: 'What is AHP (Analytical Hierarchy Process)?',
      icon: '⚖️',
      content: `The Analytical Hierarchy Process (AHP), developed by Thomas L. Saaty in 1980, is a structured 
      multi-criteria decision-making method. It decomposes a complex decision into a hierarchy of criteria 
      and alternatives, then uses pairwise comparisons to derive priority weights.`,
      formula: 'Priority Vector: w_i = (1/n) × Σ(a_ij / Σa_kj) for all j',
      steps: [
        'Define the decision goal and criteria hierarchy',
        'Construct pairwise comparison matrix using Saaty scale (1-9)',
        'Normalize columns and compute row averages (priority vector)',
        'Calculate Consistency Ratio (CR = CI/RI) to validate judgments',
        'CR < 0.10 indicates acceptable consistency',
      ]
    },
    {
      title: 'What is Fuzzy Set Theory?',
      icon: '🌫️',
      content: `Fuzzy Set Theory, introduced by Lotfi Zadeh in 1965, extends classical set theory by allowing 
      partial membership. Unlike crisp sets where an element either belongs (1) or not (0), fuzzy sets assign 
      membership values μ(x) ∈ [0, 1], representing the degree of belonging.`,
      formula: 'Membership function: μ_A(x) ∈ [0, 1], where 0 = no membership, 1 = full membership',
      steps: [
        'LLM capabilities are inherently imprecise and uncertain',
        'Benchmark scores vary across tasks and datasets',
        'Fuzzy membership captures this uncertainty naturally',
        'A score of 0.85 means "strongly capable but not perfect"',
      ]
    },
    {
      title: 'What is Soft Set Theory?',
      icon: '🧩',
      content: `Soft Set Theory, proposed by Molodtsov in 1999, provides a parameterized classification 
      framework. A soft set (F, E) consists of a mapping F from parameters E to subsets of a universe U. 
      Combined with fuzzy sets (Maji et al., 2001), Fuzzy Soft Sets map each parameter to a fuzzy subset.`,
      formula: '(F, E) where F: E → Fuzzy(U), E = criteria set, U = LLM alternatives',
      steps: [
        'Universe U = {GPT, Claude, Gemini, Llama, Mistral, Qwen}',
        'Parameter set E = {Reasoning, Coding, Math, ...} (10 criteria)',
        'F(reasoning) = {GPT/0.92, Claude/0.94, Gemini/0.86, ...}',
        'Each criterion maps to fuzzy membership values for all LLMs',
      ]
    },
    {
      title: 'Why Combine AHP + Fuzzy Soft Set?',
      icon: '🔗',
      content: `AHP alone cannot handle uncertainty in performance data. Fuzzy sets alone lack structured 
      weight assignment. By combining both, we get a hybrid MCDM system that assigns structured importance 
      weights (AHP) while representing uncertain capabilities as fuzzy memberships, creating a robust 
      decision framework.`,
      formula: 'Score(LLM) = Σ [AHP_weight(c) × Domain_importance(c) × μ(LLM, c)]',
      steps: [
        'AHP provides objective, consistent criteria weighting',
        'Fuzzy soft sets handle uncertain, incomplete benchmark data',
        'Domain adjustments contextualize the decision to the use case',
        'The hybrid formula produces scenario-specific recommendations',
      ]
    },
    {
      title: 'Big Data & Uncertain LLM Selection',
      icon: '📡',
      content: `Real-world LLM evaluation data is noisy, incomplete, and rapidly changing. Models are 
      evaluated across dozens of benchmarks (MMLU, HumanEval, GSM8K, etc.) with varying methodologies. 
      Big data sources like Hugging Face provide model metadata, download statistics, and community 
      assessments. Fuzzy soft set theory is ideal for converting this uncertain, multi-source data into 
      actionable membership scores for decision making.`,
      formula: 'Data Integration: Seed benchmarks + Hugging Face metadata → Fuzzy membership matrix',
      steps: [
        'Hugging Face Hub provides downloads, likes, tags for open models',
        'Proprietary models (GPT, Claude) use aggregated benchmark scores',
        'Fuzzy membership converts heterogeneous data to [0,1] scale',
        'System gracefully degrades if external APIs are unavailable',
      ]
    },
  ]

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="section-title">📖 Methodology</h2>
        <p className="section-subtitle">
          Theoretical foundations and mathematical framework behind the decision support system.
        </p>
      </div>

      {/* Academic Summary */}
      <div className="card bg-primary-50/40 border-primary-200 dark:bg-primary-500/10 dark:border-primary-500/30">
        <div className="card-header text-primary-700 dark:text-primary-300"><span>🎓</span> Academic Summary</div>
        <p className="text-sm text-primary-800 leading-relaxed dark:text-primary-200">
          Traditional LLM selection is difficult because model performance is uncertain, domain-dependent, 
          and affected by noisy benchmark data. AHP helps assign structured weights to decision criteria, 
          while fuzzy soft set theory represents uncertain LLM capabilities using membership values between 
          0 and 1. By combining both, the system creates a hybrid multi-criteria decision-making model that 
          recommends the most suitable LLM for a specific user scenario.
        </p>
      </div>

      {/* Methodology Cards */}
      {sections.map((section, i) => (
        <div key={i} className="methodology-card">
          <h3 className="text-lg font-bold text-surface-900 mb-2">
            <span className="mr-2">{section.icon}</span>{section.title}
          </h3>
          <p className="text-sm text-surface-600 leading-relaxed mb-4">{section.content}</p>
          
          {/* Formula */}
          <div className="code-block mb-4">
            {section.formula}
          </div>
          
          {/* Steps */}
          <ul className="space-y-1.5">
            {section.steps.map((step, j) => (
              <li key={j} className="flex items-start gap-2 text-sm text-surface-600">
                <span className="text-primary-500 mt-0.5 flex-shrink-0">▸</span>
                {step}
              </li>
            ))}
          </ul>
        </div>
      ))}

      {/* System Architecture */}
      <div className="card">
        <div className="card-header"><span>🏗️</span> System Architecture</div>
        <div className="bg-surface-100 rounded-xl p-6 text-center text-sm text-surface-600">
          <div className="flex flex-col items-center gap-3">
            <div className="bg-primary-100 text-primary-700 px-4 py-2 rounded-lg font-semibold dark:bg-primary-500/15 dark:text-primary-300">User Scenario Input</div>
            <span className="text-primary-400">↓</span>
            <div className="bg-primary-100 text-primary-700 px-4 py-2 rounded-lg font-semibold dark:bg-primary-500/15 dark:text-primary-300">Keyword-based Domain Classification</div>
            <span className="text-primary-400">↓</span>
            <div className="flex gap-4 flex-wrap justify-center">
              <div className="bg-sky-100 text-sky-700 px-4 py-2 rounded-lg font-semibold dark:bg-sky-500/15 dark:text-sky-300">AHP Weights</div>
              <div className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-lg font-semibold dark:bg-emerald-500/15 dark:text-emerald-300">Domain Adjustments</div>
              <div className="bg-purple-100 text-purple-700 px-4 py-2 rounded-lg font-semibold dark:bg-purple-500/15 dark:text-purple-300">Fuzzy Soft Set Matrix</div>
            </div>
            <span className="text-primary-400">↓</span>
            <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white px-4 py-2 rounded-lg font-semibold">
              Hybrid Score = Σ(AHP × Domain × Fuzzy)
            </div>
            <span className="text-primary-400">↓</span>
            <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-4 py-2 rounded-lg font-semibold">Ranked LLM Recommendation</div>
          </div>
        </div>
      </div>

      {/* References */}
      <div className="card">
        <div className="card-header"><span>📚</span> References</div>
        <ul className="space-y-2 text-sm text-surface-600">
          <li>• Saaty, T.L. (1980). <em>The Analytic Hierarchy Process</em>. McGraw-Hill.</li>
          <li>• Zadeh, L.A. (1965). Fuzzy sets. <em>Information and Control</em>, 8(3), 338–353.</li>
          <li>• Molodtsov, D. (1999). Soft set theory — First results. <em>Computers & Mathematics with Applications</em>, 37(4-5), 19–31.</li>
          <li>• Maji, P.K., Biswas, R., & Roy, A.R. (2001). Fuzzy soft sets. <em>Journal of Fuzzy Mathematics</em>, 9(3), 589–602.</li>
          <li>• Hugging Face. Open LLM Leaderboard. <em>https://huggingface.co/spaces/open-llm-leaderboard</em></li>
        </ul>
      </div>
    </div>
  )
}
