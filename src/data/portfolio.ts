export interface EducationItem {
  institution: string;
  degree: string;
  location: string;
  period: string;
  details: string[];
}

export interface CompetitionProfile {
  platform: string;
  handle: string;
  url: string;
  note: string;
}

export const EDUCATION: EducationItem[] = [
  {
    institution: 'Indian Institute of Information Technology (IIIT) Sonepat',
    degree: 'B.Tech in Information Technology',
    location: 'Sonepat, India',
    // TODO: Add exact start and expected graduation years (e.g., 2023 – 2027)
    period: 'TODO: Add years',
    details: [
      'Undergraduate focus on software engineering foundations, algorithms, and practical AI/ML systems.',
      // TODO: Add verified GPA, relevant coursework, or academic honours.
      'TODO: Add verified coursework, GPA, or academic achievements.',
    ],
  },
];

export const COMPETITIONS: CompetitionProfile[] = [
  {
    platform: 'Codeforces',
    handle: 'Dev2211',
    url: 'https://codeforces.com/profile/Dev2211',
    note: 'Specialist · Rating 1563 (max 1598) · 239 problems solved',
  },
  {
    platform: 'CodeChef',
    handle: 'each_hyena_31',
    url: 'https://www.codechef.com/users/each_hyena_31',
    note: '3★ (Div 2) · Rating 1776 · 20 contests · 69 problems solved',
  },
];

// TODO: Populate with verified highlights, experience, projects, skills, and moments in Phase 2+.
export const PLACEHOLDER_SECTIONS = {
  highlights: 'TODO: Add 3–4 concise career or academic highlights.',
  experience:
    'TODO: Add verified internships, research roles, or engineering experience.',
  projects: 'TODO: Add selected engineering and AI/ML projects with metrics and links.',
  skills: 'TODO: Add curated technical skills (Languages, AI/ML, Systems, Tooling).',
  moments: 'TODO: Add verified milestones, talks, or photography.',
} as const;
