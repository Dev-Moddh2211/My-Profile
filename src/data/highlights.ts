export interface HighlightItem {
  text: string;
  href?: string;
  status: 'confirmed' | 'pending';
}

export const HIGHLIGHTS: HighlightItem[] = [
  {
    text: 'Codeforces Specialist 1598 (max) · CodeChef 3★ 1776',
    href: 'https://codeforces.com/profile/Dev2211',
    status: 'confirmed',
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
