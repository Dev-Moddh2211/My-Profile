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
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  imageWidth: z.number().optional(),
  imageHeight: z.number().optional(),
  metric: z.string().optional(),
  tech: z.array(z.string()).min(1),
  highlights: z.array(HighlightItemSchema).min(1),
  repoUrl: z.string().url().optional(),
  repoLabel: z.string().optional(),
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
    repoUrl: 'https://github.com/Dev-Moddh2211/Document-Copilot-',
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
    featured: false,
    status: 'confirmed',
    metric: '17 indexed chunks · 34 automated tests',
    repoUrl: 'https://github.com/Dev-Moddh2211/Resonate-AI',
    liveUrl: 'https://resonate-ai-chi.vercel.app/',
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
        text: 'Deterministic qualification rules, structured conversation state, and human escalation without generating unsupported loan decisions or terms.',
        status: 'confirmed',
      },
      {
        text: 'Traceable knowledge-base pipeline with PII redaction, section-aware chunking, deterministic embeddings, and citation gating across 17 indexed chunks.',
        status: 'confirmed',
      },
      {
        text: 'Evaluation and reliability workflows with 34 automated tests, transcript replay, confidence nudges, cooldowns, and ASR failure paths.',
        status: 'confirmed',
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
    image: '/images/projects/code-arena.png',
    imageWidth: 2880,
    imageHeight: 1800,
    imageAlt:
      'Code Arena online judge showing a problem statement beside the Monaco coding workspace and test cases.',
    metric: '4 languages · Docker sandbox · 50+ test suite',
    repoUrl: 'https://github.com/Dev-Moddh2211/Code_Arena',
    summary:
      'Browser-based online judge with a split problem and Monaco coding workspace, test-case and console panels, and Docker-sandboxed execution.',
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
    status: 'confirmed',
    metric: '16 safety policies · 18 automated tests',
    repoUrl: 'https://github.com/Dev-Moddh2211/weather-advisory-bot',
    liveUrl: 'https://weather-advisory-bot-kappa.vercel.app/',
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
        text: 'LangGraph AI workflow combining Gemini-powered intent extraction, location resolution, Open-Meteo weather retrieval, and policy-grounded responses.',
        status: 'confirmed',
      },
      {
        text: 'Configurable SOP policy engine with 16 safety policies, Pydantic validation, bounded retries, and explicit failure branches.',
        status: 'confirmed',
      },
      {
        text: 'Automated evaluation suite covering policy matching, follow-up session state, adversarial inputs, and citations (18 automated tests passing locally).',
        status: 'confirmed',
      },
    ],
  },
  {
    id: 'emotion-chain',
    title: 'EmotionChain — Speech Emotion Recognition',
    year: '2026',
    period: 'Apr 2026',
    category: 'ML',
    featured: true,
    status: 'confirmed',
    repoUrl: 'https://github.com/Dev-Moddh2211',
    repoLabel: 'GitHub profile',
    summary:
      'Sequence-aware speech emotion recognition using acoustic features, a BiLSTM attention model, actor-independent evaluation, explainability, and emotion forecasting.',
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
        text: 'B.Tech minor project under Dr. Ashish Ranjan. Built 425-dimensional acoustic features and a three-layer BiLSTM with scaled dot-product attention over a six-utterance context window, using 2,452 RAVDESS utterances from 24 actors.',
        status: 'confirmed',
      },
      {
        text: 'Evaluated with 24-fold Leave-One-Actor-Out cross-validation and train-only normalization; the BiLSTM reached 64.9% accuracy versus 61.8% for SVM-RBF, and a BiLSTM + Transformer + SVM ensemble reached 68.1%.',
        status: 'confirmed',
      },
      {
        text: 'Added feature ablations, SHAP and attention analysis, and a Markov-chain module to forecast the next emotion.',
        status: 'confirmed',
      },
    ],
  },
  {
    id: 'modi-samaj-patan',
    title: 'Modi Samaj Patan — Community Platform',
    year: '2026',
    period: 'Jan – Apr 2026',
    category: 'Full-Stack',
    featured: true,
    status: 'confirmed',
    liveUrl: 'https://www.modisamajpatan.com',
    summary:
      'Bilingual Gujarati-English community platform with Supabase Auth, centralized i18n, and role-based admin workflows.',
    tech: ['Next.js', 'React', 'TypeScript', 'Supabase', 'PostgreSQL', 'Vercel'],
    highlights: [
      {
        text: 'Solely designed, built, and deployed the bilingual Gujarati-English platform, including Supabase authentication, centralized internationalization, and role-based registration review.',
        status: 'confirmed',
      },
      {
        text: 'Analyzed demographic profile across 5,200+ registered members; recorded 3K+ active users, 37K views, and 9.1K sessions (Sep–Nov 2026).',
        status: 'confirmed',
      },
      {
        text: 'The analysis found education attainment was markedly low relative to income; community leaders responded with easier education-financing access and new student schemes.',
        status: 'confirmed',
      },
    ],
  },
  {
    id: 'mutual-fund-intelligence',
    title: 'Mutual Fund Investment Intelligence Platform',
    year: '2026',
    period: 'May – Jul 2026',
    category: 'ML',
    featured: true,
    status: 'confirmed',
    image: '/images/projects/mutual-fund-dashboard.png',
    imageWidth: 2700,
    imageHeight: 1538,
    imageAlt:
      'Mutual fund investment intelligence dashboard showing screened stocks, machine learning metrics, and pipeline results.',
    liveUrl: 'https://stock-selector-ml.vercel.app/#export',
    summary:
      'Investment intelligence platform that screens Indian equities and compares machine-learning strategies, with SHAP explanations, stock archetypes, outlier detection, and an interactive dashboard.',
    tech: [
      'Python',
      'LightGBM',
      'XGBoost',
      'scikit-learn',
      'SHAP',
      'BeautifulSoup',
      'Pandas',
      'NumPy',
      'Chart.js',
      'Vercel',
    ],
    highlights: [
      {
        text: 'Collected mutual-fund holdings and evaluated 355 Indian stocks across 22 sectors using 599 engineered features and 25-run bootstrap stability scoring.',
        status: 'confirmed',
      },
      {
        text: 'Compared four strategies using LightGBM, XGBoost, and Ridge; applied SHAP, K-Means, and Local Outlier Factor to explain predictions, identify financial archetypes, and flag outlier stocks.',
        status: 'confirmed',
      },
      {
        text: 'Deployed an interactive Chart.js dashboard with rankings, financial metrics, and model insights.',
        status: 'confirmed',
      },
    ],
  },
];

const PROJECT_ORDER = [
  'document-copilot',
  'emotion-chain',
  'code-arena',
  'modi-samaj-patan',
  'mutual-fund-intelligence',
];

export const PROJECTS: Project[] = z
  .array(ProjectSchema)
  .parse(RAW_PROJECTS)
  .sort((a, b) => {
    const aOrder = PROJECT_ORDER.indexOf(a.id);
    const bOrder = PROJECT_ORDER.indexOf(b.id);
    return (
      (aOrder < 0 ? PROJECT_ORDER.length : aOrder) -
      (bOrder < 0 ? PROJECT_ORDER.length : bOrder)
    );
  });
export const FEATURED_PROJECTS = PROJECTS.filter((p) => p.featured);
export const OTHER_PROJECTS = PROJECTS.filter((p) => !p.featured);
export const PROJECT_CATEGORIES = Array.from(new Set(PROJECTS.map((p) => p.category)));
