import cpStats from './cp-stats.json';

export interface HighlightItem {
  text: string;
  href?: string;
  status: 'confirmed' | 'pending';
}

export const HIGHLIGHTS: HighlightItem[] = [
  {
    text: `${cpStats[0].rank} ${cpStats[0].maxRating} (max) · CodeChef 3★ ${cpStats[1].rating}${cpStats[1].status === 'pending' ? ' (pending)' : ''}`,
    href: cpStats[0].url,
    status: cpStats[0].status as 'confirmed' | 'pending',
  },
  {
    text: 'ICPC Asia West Amritapuri Regionalist',
    status: 'confirmed',
  },
  {
    text: 'B.Tech IT, IIIT Sonepat · CGPA 8.74 · class of 2027',
    status: 'confirmed',
  },
  {
    text: 'Shipped a bilingual Gujarati/English community platform',
    status: 'confirmed',
  },
  {
    text: 'Built Document Copilot: hybrid RAG over 25+ SEC filings, sub-200 ms retrieval',
    status: 'confirmed',
  },
  {
    text: 'Built Code Arena: Docker-sandboxed online judge in 4 languages',
    status: 'confirmed',
  },
  {
    text: 'LLM evaluation work at Outlier AI',
    status: 'confirmed',
  },
  {
    text: 'JEE Advanced qualified',
    status: 'confirmed',
  },
];
