export interface ExperienceBullet {
  text: string;
  status: 'confirmed' | 'pending';
}

export interface ExperienceEntry {
  monogram: string;
  company: string;
  role: string;
  badge?: string;
  period: string;
  location: string;
  defaultOpen?: boolean;
  bullets: ExperienceBullet[];
}

export const EXPERIENCE: ExperienceEntry[] = [
  {
    monogram: 'MS',
    company: 'Modi Samaj Patan',
    role: 'Full-Stack Developer (Freelance)',
    badge: 'Freelance',
    period: '2026',
    location: 'Remote',
    defaultOpen: true,
    bullets: [
      {
        text: 'Solely designed, built, and deployed a bilingual (Gujarati/English) community platform using Next.js, React, TypeScript, Supabase, PostgreSQL, and Vercel.',
        status: 'confirmed',
      },
      {
        text: 'Implemented Supabase authentication, centralized i18n, and a role-based administrative portal for registration review.',
        status: 'confirmed',
      },
      {
        text: 'Exact end month (Feb vs Apr 2026) and post-launch traffic numbers pending confirmation.',
        status: 'pending',
      },
    ],
  },
  {
    monogram: 'OA',
    company: 'Outlier AI',
    role: 'AI Data Trainer – LLM Evaluation',
    badge: 'Contract',
    period: 'Dec 2024 – Jan 2025',
    location: 'Remote',
    defaultOpen: false,
    bullets: [
      {
        text: 'Evaluated hundreds of LLM-generated responses across reasoning, coding, mathematics, and instruction-following tasks.',
        status: 'confirmed',
      },
      {
        text: 'Designed adversarial prompts to surface reasoning failures, edge cases, and instruction-following gaps.',
        status: 'confirmed',
      },
    ],
  },
];
