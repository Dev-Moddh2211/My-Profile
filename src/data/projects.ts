import { z } from 'astro:content';

const HighlightItemSchema = z.object({
  text: z.string(),
  status: z.enum(['confirmed', 'pending']).default('confirmed'),
});

const ProjectSchema = z.object({
  id: z.string(),
  title: z.string(),
  year: z.string(),
  period: z.string(),
  category: z.string(),
  featured: z.boolean(),
  status: z.enum(['confirmed', 'pending']).default('confirmed'),
  summary: z.string(),
  metric: z.string().optional(),
  tech: z.array(z.string()).min(1),
  highlights: z.array(HighlightItemSchema).min(1),
  repoUrl: z.string().url().optional(),
  liveUrl: z.string().url().optional(),
  writeupUrl: z.string().optional(),
});

export type Project = z.infer<typeof ProjectSchema>;

const RAW_PROJECTS: Project[] = [
  {
    id: 'document-copilot',
    title: 'Document Copilot',
    year: '2026',
    period: 'Jul – Aug 2026',
    category: 'AI / RAG',
    featured: true,
    status: 'confirmed',
    metric: '<200ms hybrid retrieval · 5,000+ SEC chunks',
    summary:
      'AI document research app answering questions across SEC financial filings with hybrid retrieval, local ONNX embeddings, and SSE streaming.',
    tech: [
      'Python',
      'FastAPI',
      'PostgreSQL',
      'pgvector',
      'FastEmbed',
      'React',
      'TypeScript',
      'SSE',
    ],
    highlights: [
      {
        text: 'Indexed 5,000+ chunks from 25+ multi-year SEC 10-K/10-Q filings with hybrid PostgreSQL FTS (tsvector) + pgvector cosine similarity (<200ms retrieval).',
        status: 'confirmed',
      },
      {
        text: 'On-device FastEmbed (ONNX) pipeline eliminated external embedding API costs ($0/query, ~80ms per batch).',
        status: 'confirmed',
      },
      {
        text: 'React SPA with real-time SSE streaming and chunk-level citations (TTFT <1.2s), SQLAlchemy/Alembic migrations, Supabase Auth, and 85%+ test coverage.',
        status: 'confirmed',
      },
    ],
  },
  {
    id: 'resonate-ai',
    title: 'Resonate AI',
    year: '2026',
    period: 'Sep – Oct 2026',
    category: 'AI / RAG',
    featured: true,
    status: 'pending',
    metric: 'Local RAG + deterministic rules (figures pending)',
    summary:
      'Business-loan qualification assistant combining deterministic rules, conversation state, human escalation, and a grounded local RAG knowledge base.',
    tech: [
      'Python',
      'REST APIs',
      'RAG',
      'Hybrid Search',
      'Faster-Whisper',
      'React',
      'Vite',
    ],
    highlights: [
      {
        text: 'Deterministic qualification rules and structured conversation state with human escalation for review cases.',
        status: 'confirmed',
      },
      {
        text: 'Figures, dates (Sep–Oct 2026), and Live status pending confirmation.',
        status: 'pending',
      },
    ],
  },
  {
    id: 'code-arena',
    title: 'Code Arena — Online Judge',
    year: '2026',
    period: 'Jun – Jul 2026',
    category: 'Systems',
    featured: true,
    status: 'confirmed',
    metric: '4 languages · Docker sandbox · 50+ test suite',
    summary:
      'Multi-language online coding judge with Docker-sandboxed execution, compiler diagnostics, and Monaco Editor workspace.',
    tech: [
      'Python',
      'FastAPI',
      'Docker',
      'PostgreSQL',
      'React',
      'TypeScript',
      'Monaco Editor',
    ],
    highlights: [
      {
        text: 'Sandboxed execution engine using Docker process isolation and resource limits for Python, C++, Java, and JavaScript.',
        status: 'confirmed',
      },
      {
        text: 'Automated judging pipeline with compiler diagnostics, output normalization, and floating-point tolerance.',
        status: 'confirmed',
      },
      {
        text: 'Validated with a 50+ script verification suite covering compilation errors, runtime failures, infinite loops, and edge-case verdicts.',
        status: 'confirmed',
      },
    ],
  },
  {
    id: 'weather-advisory-bot',
    title: 'Weather Advisory Support Bot',
    year: '2026',
    period: 'Sep – Oct 2026',
    category: 'AI / RAG',
    featured: false,
    status: 'pending',
    summary:
      'LangGraph advisory workflow combining structured intent extraction, Open-Meteo live weather, and a deterministic SOP policy engine.',
    tech: [
      'Python',
      'FastAPI',
      'LangGraph',
      'Gemini API',
      'Open-Meteo',
      'Pydantic',
      'YAML',
    ],
    highlights: [
      {
        text: 'LangGraph workflow with structured intent extraction and Open-Meteo weather integration.',
        status: 'confirmed',
      },
      {
        text: 'Figures (16 policies, 18 tests), dates, and Live status pending confirmation.',
        status: 'pending',
      },
    ],
  },
  {
    id: 'emotion-chain',
    title: 'EmotionChain — Speech Emotion Recognition',
    year: '2026',
    period: 'Apr 2026',
    category: 'ML',
    featured: false,
    status: 'confirmed',
    summary:
      'Sequence-aware speech emotion recognizer using 425-dim acoustic features, 3-layer BiLSTM with attention, SHAP explainability, and Markov forecasting.',
    tech: [
      'Python',
      'PyTorch',
      'librosa',
      'scikit-learn',
      'SHAP',
      'BiLSTM',
      'Transformer',
    ],
    highlights: [
      {
        text: 'Evaluated on RAVDESS (2,452 utterances, 24 actors) using strict 24-fold Leave-One-Actor-Out CV with train-only normalization.',
        status: 'confirmed',
      },
      {
        text: 'Results framing (64.9% BiLSTM vs 61.8% SVM-RBF) pending label-order caveat decision in PROFILE.md.',
        status: 'pending',
      },
    ],
  },
  {
    id: 'modi-samaj-patan',
    title: 'Modi Samaj Patan — Community Platform',
    year: '2026',
    period: '2026',
    category: 'Full-Stack',
    featured: false,
    status: 'confirmed',
    summary:
      'Bilingual Gujarati-English community platform with Supabase Auth, centralized i18n, and role-based admin workflows.',
    tech: ['Next.js', 'React', 'TypeScript', 'Supabase', 'PostgreSQL', 'Vercel'],
    highlights: [
      {
        text: 'Centralized bilingual (Gujarati/English) i18n system and role-based admin portal for registration review.',
        status: 'confirmed',
      },
      {
        text: 'Exact end month (Feb vs Apr 2026) and traffic numbers pending confirmation.',
        status: 'pending',
      },
    ],
  },
  {
    id: 'mutual-fund-intelligence',
    title: 'Mutual Fund Investment Intelligence Platform',
    year: '2026',
    period: 'May – Jul 2026',
    category: 'ML',
    featured: false,
    status: 'confirmed',
    summary:
      'ML equity research dashboard evaluating 355 Indian stocks across 22 sectors with 554 engineered features and SHAP explanations.',
    tech: ['Python', 'LightGBM', 'XGBoost', 'scikit-learn', 'SHAP', 'Chart.js', 'Vercel'],
    highlights: [
      {
        text: '4 ML-driven strategies (LightGBM, XGBoost, Ridge) with 25-run bootstrap stability scoring, K-Means archetypes, and LOF outlier detection.',
        status: 'confirmed',
      },
    ],
  },
];

export const PROJECTS: Project[] = z.array(ProjectSchema).parse(RAW_PROJECTS);
export const FEATURED_PROJECTS = PROJECTS.filter((p) => p.featured);
export const OTHER_PROJECTS = PROJECTS.filter((p) => !p.featured);
export const PROJECT_CATEGORIES = Array.from(new Set(PROJECTS.map((p) => p.category)));
