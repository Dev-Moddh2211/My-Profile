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
  url?: string;
  urlLabel?: string;
  defaultOpen?: boolean;
  bullets: ExperienceBullet[];
}

export const EXPERIENCE: ExperienceEntry[] = [
  {
    monogram: 'MS',
    company: 'Modi Samaj Patan',
    role: 'Full-Stack Developer (Freelance)',
    badge: 'Freelance',
    period: 'Jan – Apr 2026',
    location: 'Remote',
    url: 'https://www.modisamajpatan.com',
    urlLabel: 'Live site',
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
        text: 'Analyzed demographic profile across 5,200+ registered members; post-launch (Sep–Nov 2026) recorded 3K+ active users, 37K views, and 9.1K sessions (~88% mobile).',
        status: 'confirmed',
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
    url: 'https://drive.google.com/file/d/1gx1PCVpyYx8bSYkW3FOtb3Jlt3pwLoRa/view?usp=sharing',
    urlLabel: 'Verification',
    defaultOpen: false,
    bullets: [
      {
        text: 'Evaluated hundreds of LLM-generated responses across reasoning, coding, mathematics, and instruction-following tasks (~84% acceptance rate).',
        status: 'confirmed',
      },
      {
        text: 'Designed adversarial prompts to surface reasoning failures, edge cases, and instruction-following gaps.',
        status: 'confirmed',
      },
    ],
  },
];
