export interface CompetitionDetail {
  text: string;
  status: 'confirmed' | 'pending';
}

export interface CompetitionItem {
  title: string;
  badge: string;
  year: string;
  details: CompetitionDetail[];
}

export const COMPETITIONS_LIST: CompetitionItem[] = [
  {
    title: 'ICPC Asia West — Amritapuri Regionalist',
    badge: 'Regionalist',
    year: '2025',
    details: [
      {
        text: 'Qualified for the ICPC Asia West Amritapuri Regional Contest representing IIIT Sonepat (team "Stack Overflow").',
        status: 'confirmed',
      },
      {
        text: 'Ranked 177th (2,248 teams in the online qualifying round — exact regional vs. online wording pending confirmation).',
        status: 'pending',
      },
    ],
  },
  {
    title: 'ICPC 2026 — Asia West Kanpur Regional Qualifier',
    badge: 'Qualified',
    year: '2026',
    details: [
      {
        text: 'Qualified for the ICPC Asia West Kanpur Regional (December 2026).',
        status: 'confirmed',
      },
    ],
  },
  {
    title: 'JEE Main & JEE Advanced',
    badge: 'Qualified',
    year: '2023',
    details: [
      {
        text: 'Qualified JEE Main and JEE Advanced.',
        status: 'confirmed',
      },
      {
        text: 'JEE Main Mathematics: 98.8 percentile.',
        status: 'pending',
      },
    ],
  },
];
