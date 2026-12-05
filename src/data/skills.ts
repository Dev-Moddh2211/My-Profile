export interface SkillGroup {
  label: string;
  items: string[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    label: 'Languages',
    items: ['C++', 'Python', 'Java', 'JavaScript', 'TypeScript', 'SQL'],
  },
  {
    label: 'AI / ML',
    items: [
      'PyTorch',
      'scikit-learn',
      'XGBoost',
      'LightGBM',
      'SHAP',
      'librosa',
      'LangChain',
      'LangGraph',
      'RAG',
      'LLM Evaluation',
      'Prompt Engineering',
      'FastEmbed',
      'ONNX',
      'Faster-Whisper',
      'Hugging Face',
    ],
  },
  {
    label: 'Backend & Databases',
    items: [
      'FastAPI',
      'REST APIs',
      'SQLAlchemy',
      'Alembic',
      'Server-Sent Events (SSE)',
      'PostgreSQL',
      'pgvector',
      'MySQL',
      'Supabase',
    ],
  },
  {
    label: 'Frontend & Tools',
    items: [
      'React',
      'Next.js',
      'Vite',
      'Docker',
      'Git',
      'GitHub',
      'Vercel',
      'Railway',
      'Monaco Editor',
    ],
  },
  {
    label: 'CS Fundamentals',
    items: [
      'Data Structures & Algorithms',
      'Object-Oriented Programming',
      'DBMS',
      'Operating Systems',
      'Computer Networks',
    ],
  },
];
