// ============================================================
//  Static knowledge base for the LLM Decision Support System.
//  Everything the engine needs lives here so the app runs
//  fully client-side (no backend required).
//
//  Fuzzy membership scores are rebalanced so each model has a
//  distinct profile and different scenarios pick different winners:
//    • GPT-4o   → coding / math / data  (builder's all-rounder)
//    • Claude   → reasoning / long-context / safety (regulated work)
//    • Gemini   → multimodal / speed (creative & realtime)
//    • Mistral  → speed / cost / privacy (lean self-hosted)
//    • Llama    → privacy / cost (on-prem open source)
//    • Qwen     → balanced budget / multilingual / math
// ============================================================

export const MODELS = {
  GPT: {
    id: 'A1', full_name: 'OpenAI GPT-4o', type: 'Proprietary', provider: 'OpenAI', accent: '#10b981',
    scores: { reasoning: 0.93, coding: 0.96, math: 0.94, long_context: 0.86, cost_efficiency: 0.50, speed: 0.80, privacy: 0.62, multimodal: 0.92, domain_knowledge: 0.88, hallucination_resistance: 0.84 },
  },
  Claude: {
    id: 'A2', full_name: 'Anthropic Claude 3.5 Sonnet', type: 'Proprietary', provider: 'Anthropic', accent: '#f59e0b',
    scores: { reasoning: 0.96, coding: 0.88, math: 0.85, long_context: 0.97, cost_efficiency: 0.58, speed: 0.74, privacy: 0.80, multimodal: 0.75, domain_knowledge: 0.91, hallucination_resistance: 0.94 },
  },
  Gemini: {
    id: 'A3', full_name: 'Google Gemini 1.5 Pro', type: 'Proprietary', provider: 'Google', accent: '#0ea5e9',
    scores: { reasoning: 0.85, coding: 0.83, math: 0.86, long_context: 0.93, cost_efficiency: 0.78, speed: 0.91, privacy: 0.66, multimodal: 0.98, domain_knowledge: 0.83, hallucination_resistance: 0.78 },
  },
  Llama: {
    id: 'A4', full_name: 'Meta Llama 3.1 70B', type: 'Open Source', provider: 'Meta', accent: '#8b5cf6',
    scores: { reasoning: 0.79, coding: 0.78, math: 0.74, long_context: 0.75, cost_efficiency: 0.96, speed: 0.82, privacy: 0.97, multimodal: 0.58, domain_knowledge: 0.74, hallucination_resistance: 0.72 },
  },
  Mistral: {
    id: 'A5', full_name: 'Mistral Large 2', type: 'Open Source', provider: 'Mistral AI', accent: '#ef4444',
    scores: { reasoning: 0.77, coding: 0.81, math: 0.72, long_context: 0.74, cost_efficiency: 0.94, speed: 0.95, privacy: 0.91, multimodal: 0.55, domain_knowledge: 0.71, hallucination_resistance: 0.70 },
  },
  Qwen: {
    id: 'A6', full_name: 'Alibaba Qwen 2.5 72B', type: 'Open Source', provider: 'Alibaba', accent: '#ec4899',
    scores: { reasoning: 0.82, coding: 0.87, math: 0.89, long_context: 0.82, cost_efficiency: 0.91, speed: 0.86, privacy: 0.86, multimodal: 0.72, domain_knowledge: 0.80, hallucination_resistance: 0.76 },
  },
}

export const CRITERIA = [
  { code: 'C1', key: 'reasoning', name: 'Reasoning Ability', description: 'Logical reasoning, chain-of-thought analysis, and complex problem decomposition.', default_weight: 0.18 },
  { code: 'C2', key: 'coding', name: 'Coding Ability', description: 'Code generation, debugging, refactoring, and multi-language understanding.', default_weight: 0.14 },
  { code: 'C3', key: 'math', name: 'Mathematical Accuracy', description: 'Accuracy in computations, proofs, and quantitative reasoning tasks.', default_weight: 0.10 },
  { code: 'C4', key: 'long_context', name: 'Long Context Handling', description: 'Processing and reasoning over large documents and extended conversations.', default_weight: 0.12 },
  { code: 'C5', key: 'cost_efficiency', name: 'Cost Efficiency', description: 'API pricing, self-hosting feasibility, and token economics.', default_weight: 0.10 },
  { code: 'C6', key: 'speed', name: 'Response Speed', description: 'Latency and throughput: time-to-first-token and tokens-per-second.', default_weight: 0.08 },
  { code: 'C7', key: 'privacy', name: 'Privacy / Enterprise Suitability', description: 'Data privacy, on-prem deployment, compliance, and enterprise readiness.', default_weight: 0.12 },
  { code: 'C8', key: 'multimodal', name: 'Multimodal Support', description: 'Image, audio, and video understanding beyond text-only capabilities.', default_weight: 0.06 },
  { code: 'C9', key: 'domain_knowledge', name: 'Domain Knowledge', description: 'Depth across specialized domains: medicine, law, finance, science.', default_weight: 0.06 },
  { code: 'C10', key: 'hallucination_resistance', name: 'Hallucination Resistance', description: 'Avoiding factually incorrect, fabricated, or misleading output.', default_weight: 0.04 },
]

export const DOMAINS = {
  'Banking / Finance': {
    keywords: ['banking', 'bank', 'transaction', 'fraud', 'finance', 'financial', 'payment', 'account', 'insurance', 'trading', 'investment', 'fintech', 'loan', 'credit', 'debit', 'monetary', 'stock', 'portfolio'],
    adjustments: { reasoning: 1.4, coding: 0.8, math: 1.3, long_context: 1.1, cost_efficiency: 0.8, speed: 1.0, privacy: 1.5, multimodal: 0.7, domain_knowledge: 1.4, hallucination_resistance: 1.6 },
  },
  'Healthcare': {
    keywords: ['healthcare', 'health', 'medical', 'clinical', 'patient', 'diagnosis', 'hospital', 'doctor', 'medicine', 'pharmaceutical', 'drug', 'disease', 'symptom', 'treatment', 'nursing', 'radiology', 'pathology', 'ehr'],
    adjustments: { reasoning: 1.3, coding: 0.6, math: 0.9, long_context: 1.3, cost_efficiency: 0.8, speed: 0.8, privacy: 1.5, multimodal: 1.1, domain_knowledge: 1.6, hallucination_resistance: 1.7 },
  },
  'Legal': {
    keywords: ['legal', 'law', 'contract', 'compliance', 'regulation', 'court', 'attorney', 'lawyer', 'litigation', 'patent', 'intellectual property', 'clause', 'liability', 'statute', 'jurisdiction', 'tort'],
    adjustments: { reasoning: 1.4, coding: 0.5, math: 0.7, long_context: 1.8, cost_efficiency: 0.8, speed: 0.7, privacy: 1.3, multimodal: 0.5, domain_knowledge: 1.5, hallucination_resistance: 1.7 },
  },
  'Education': {
    keywords: ['education', 'student', 'teacher', 'tutor', 'learning', 'university', 'school', 'curriculum', 'exam', 'course', 'academic', 'lecture', 'quiz', 'classroom', 'homework', 'assignment', 'grading'],
    adjustments: { reasoning: 1.2, coding: 1.0, math: 1.3, long_context: 1.0, cost_efficiency: 1.5, speed: 1.1, privacy: 0.9, multimodal: 1.2, domain_knowledge: 1.3, hallucination_resistance: 1.3 },
  },
  'Software Development': {
    keywords: ['coding', 'code', 'programming', 'software', 'developer', 'debug', 'debugging', 'api', 'backend', 'frontend', 'fullstack', 'devops', 'deployment', 'architecture', 'refactor', 'algorithm', 'git', 'repository', 'microservice'],
    adjustments: { reasoning: 1.0, coding: 2.2, math: 1.5, long_context: 0.8, cost_efficiency: 0.9, speed: 1.2, privacy: 0.6, multimodal: 0.7, domain_knowledge: 0.8, hallucination_resistance: 0.9 },
  },
  'Research': {
    keywords: ['research', 'paper', 'journal', 'study', 'experiment', 'hypothesis', 'thesis', 'dissertation', 'literature review', 'citation', 'peer review', 'scientific', 'methodology', 'publication'],
    adjustments: { reasoning: 1.5, coding: 1.0, math: 1.4, long_context: 1.5, cost_efficiency: 0.9, speed: 0.7, privacy: 0.8, multimodal: 0.9, domain_knowledge: 1.4, hallucination_resistance: 1.4 },
  },
  'Customer Support': {
    keywords: ['customer', 'support', 'chatbot', 'helpdesk', 'ticket', 'service', 'complaint', 'faq', 'help', 'assist', 'call center', 'live chat', 'crm', 'satisfaction', 'response'],
    adjustments: { reasoning: 0.8, coding: 0.5, math: 0.5, long_context: 0.9, cost_efficiency: 1.9, speed: 2.2, privacy: 1.4, multimodal: 0.8, domain_knowledge: 0.9, hallucination_resistance: 1.0 },
  },
  'Marketing': {
    keywords: ['marketing', 'content', 'seo', 'social media', 'campaign', 'branding', 'advertisement', 'copywriting', 'email marketing', 'blog', 'promotion', 'engagement', 'audience', 'creative', 'strategy'],
    adjustments: { reasoning: 0.9, coding: 0.6, math: 0.6, long_context: 0.9, cost_efficiency: 1.3, speed: 1.4, privacy: 0.7, multimodal: 2.0, domain_knowledge: 1.0, hallucination_resistance: 0.9 },
  },
  'Data Analysis': {
    keywords: ['data', 'analytics', 'visualization', 'dashboard', 'statistics', 'dataset', 'machine learning', 'ml', 'prediction', 'insight', 'bi', 'business intelligence', 'etl', 'pipeline', 'sql', 'database'],
    adjustments: { reasoning: 1.1, coding: 1.7, math: 2.2, long_context: 0.9, cost_efficiency: 1.0, speed: 1.0, privacy: 0.7, multimodal: 0.8, domain_knowledge: 1.0, hallucination_resistance: 1.0 },
  },
  'General Purpose': {
    keywords: [],
    adjustments: { reasoning: 1.0, coding: 1.0, math: 1.0, long_context: 1.0, cost_efficiency: 1.0, speed: 1.0, privacy: 1.0, multimodal: 1.0, domain_knowledge: 1.0, hallucination_resistance: 1.0 },
  },
}

// Static "Big Data" snapshot (mirrors the former Hugging Face endpoint).
export const HF_DATA = {
  data: {
    'meta-llama/Llama-3.1-70B-Instruct': { name: 'Llama 3.1 70B Instruct', provider: 'Meta', downloads: 2500000, likes: 4200, tags: ['text-generation', 'llama', 'meta', 'conversational'], pipeline_tag: 'text-generation', library_name: 'transformers', source: 'seed_data' },
    'mistralai/Mistral-Large-Instruct-2407': { name: 'Mistral Large Instruct', provider: 'Mistral AI', downloads: 890000, likes: 1800, tags: ['text-generation', 'mistral', 'conversational'], pipeline_tag: 'text-generation', library_name: 'transformers', source: 'seed_data' },
    'Qwen/Qwen2.5-72B-Instruct': { name: 'Qwen 2.5 72B Instruct', provider: 'Alibaba', downloads: 1200000, likes: 2100, tags: ['text-generation', 'qwen', 'conversational', 'multilingual'], pipeline_tag: 'text-generation', library_name: 'transformers', source: 'seed_data' },
    'google/gemma-2-27b-it': { name: 'Gemma 2 27B IT', provider: 'Google', downloads: 1800000, likes: 3500, tags: ['text-generation', 'gemma', 'google', 'conversational'], pipeline_tag: 'text-generation', library_name: 'transformers', source: 'seed_data' },
    'OpenAI/GPT-4o': { name: 'GPT-4o', provider: 'OpenAI', downloads: 'N/A (Proprietary API)', likes: 'N/A', tags: ['proprietary', 'multimodal', 'reasoning', 'coding'], pipeline_tag: 'text-generation', library_name: 'API-only', source: 'seed_data', note: 'Scores from benchmark aggregation.' },
    'Anthropic/Claude-3.5-Sonnet': { name: 'Claude 3.5 Sonnet', provider: 'Anthropic', downloads: 'N/A (Proprietary API)', likes: 'N/A', tags: ['proprietary', 'long-context', 'reasoning', 'safety'], pipeline_tag: 'text-generation', library_name: 'API-only', source: 'seed_data', note: 'Scores from benchmark aggregation.' },
    'Google/Gemini-1.5-Pro': { name: 'Gemini 1.5 Pro', provider: 'Google', downloads: 'N/A (Proprietary API)', likes: 'N/A', tags: ['proprietary', 'multimodal', 'long-context'], pipeline_tag: 'text-generation', library_name: 'API-only', source: 'seed_data', note: 'Gemma used as open proxy.' },
  },
  last_updated: '2025-01-01T00:00:00Z',
  source: 'seed_data',
  record_count: 7,
  error: null,
}
