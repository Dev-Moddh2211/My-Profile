export interface CompetitionDetail {
  text: string;
  status: 'confirmed' | 'pending';
}

export interface CompetitionItem {
  title: string;
  badge: string;
  year: string;
  url?: string;
  urlLabel?: string;
  details: CompetitionDetail[];
}

export const COMPETITIONS_LIST: CompetitionItem[] = [
  {
    title: 'ICPC Asia West — Amritapuri Regionalist',
    badge: 'Regionalist',
    year: '2025',
    url: 'https://drive.google.com/file/d/1VYaXgp59Kvp7Swc5855hN8OJph9hxI0w/view?usp=share_link',
    urlLabel: 'Certificate',
    details: [
      {
        text: 'Qualified for the ICPC Asia West Amritapuri Regional Contest representing IIIT Sonepat (team "Stack Overflow"); ranked 177 out of 2,248 teams.',
        status: 'confirmed',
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
