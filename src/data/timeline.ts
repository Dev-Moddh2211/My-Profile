export interface TimelineBullet {
  text: string;
  status: 'confirmed' | 'pending';
}

export interface TimelineEntry {
  title: string;
  badge?: string;
  period: string;
  periodStatus?: 'confirmed' | 'pending';
  location?: string;
  bullets: TimelineBullet[];
}

export const TIMELINE: TimelineEntry[] = [
  {
    title: 'ICPC 2026 — Asia West Kanpur Regional Qualifier',
    badge: 'Competitive Programming',
    period: 'Dec 2026',
    periodStatus: 'confirmed',
    bullets: [
      {
        text: 'Qualified for the ICPC Asia West Kanpur Regional representing IIIT Sonepat.',
        status: 'confirmed',
      },
    ],
  },
  {
    title: 'Full-Stack Developer (Freelance) — Modi Samaj Patan',
    badge: 'Experience',
    period: 'Jan – Apr 2026',
    periodStatus: 'confirmed',
    location: 'Remote',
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
    title: 'ICPC Asia West — Amritapuri Regionalist',
    badge: 'Competitive Programming',
    period: '2025',
    periodStatus: 'confirmed',
    bullets: [
      {
        text: 'Represented IIIT Sonepat (team "Stack Overflow") at the ICPC Asia West Amritapuri Regional Contest.',
        status: 'confirmed',
      },
      {
        text: 'Rank 177th among 2,248 teams (online vs regional round wording pending confirmation).',
        status: 'pending',
      },
    ],
  },
  {
    title: 'AI Data Trainer – LLM Evaluation — Outlier AI',
    badge: 'Experience',
    period: 'Dec 2024 – Jan 2025',
    periodStatus: 'confirmed',
    location: 'Remote',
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
  {
    title: 'B.Tech in Information Technology — IIIT Sonepat',
    badge: 'Education',
    period: 'Jul 2023 – May 2027 (Expected)',
    periodStatus: 'confirmed',
    location: 'Sonepat, India',
    bullets: [
      {
        text: 'CGPA: 8.7391 / 10 (up to 6th semester).',
        status: 'confirmed',
      },
      {
        text: 'Coursework spanning algorithms, systems, databases, machine learning, and AI.',
        status: 'confirmed',
      },
    ],
  },
];
