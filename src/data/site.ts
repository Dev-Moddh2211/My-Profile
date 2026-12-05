export interface NavItem {
  label: string;
  href: string;
  shortcut: string;
}

export interface SocialLink {
  label: string;
  href: string;
  handle: string;
  verified?: boolean;
}

export interface BannerConfig {
  enabled: boolean;
  text: string;
  href?: string;
}

export const SITE = {
  name: 'Dev Ashishkumar Moddh',
  shortName: 'Dev Moddh',
  role: 'Software Engineer',
  subRole: 'AI·ML',
  location: 'India',
  institution: 'IIIT Sonepat',
  degree: 'B.Tech in Information Technology',
  email: 'devmodi2211@gmail.com',
  // TODO: Update domain once custom domain is configured on Vercel.
  domain: 'devmoddh.example.com',
  url: 'https://devmoddh.example.com',
  introduction:
    "I'm an Information Technology undergraduate at IIIT Sonepat, interested in building software that combines strong engineering foundations with practical applications of AI and machine learning. I enjoy solving challenging problems, exploring new technologies, and turning ideas into useful, well-engineered products.",
  // Configurable top announcement bar (factual identity statement; set enabled: false to hide)
  banner: {
    enabled: true,
    text: 'B.Tech IT @ IIIT Sonepat · Class of 2027 · ICPC Amritapuri Regionalist',
  } satisfies BannerConfig,
  // TODO: Replace with a personal editorial sign-off if desired.
  signOff: 'Built with Astro, plain CSS, and zero bloat.',
  // TODO: Add personal photograph path in src/assets/ when available.
  hasPhoto: true,
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/', shortcut: 'h' },
  { label: 'Projects', href: '/projects', shortcut: 'p' },
  { label: 'Blog', href: '/blog', shortcut: 'b' },
  { label: 'Lab', href: '/lab', shortcut: 'l' },
  { label: 'Résumé', href: '/resume', shortcut: 'r' },
];

export const SOCIAL_LINKS: SocialLink[] = [
  {
    label: 'GitHub',
    href: 'https://github.com/Dev-Moddh2211',
    handle: 'Dev-Moddh2211',
    verified: true,
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/dev-ashishkumar-moddh-28a505215/',
    handle: 'dev-ashishkumar-moddh',
    verified: true,
  },
  {
    label: 'CodeChef',
    href: 'https://www.codechef.com/users/each_hyena_31',
    handle: 'each_hyena_31',
    verified: true,
  },
  {
    label: 'LeetCode',
    href: 'https://leetcode.com/u/Dev2211/',
    handle: 'Dev2211',
    verified: false,
  },
  {
    label: 'Codeforces',
    href: 'https://codeforces.com/profile/Dev2211',
    handle: 'Dev2211',
    verified: false,
  },
];

export const HOME_SECTIONS = [
  { id: 'highlights', eyebrow: '01', title: 'Highlights' },
  { id: 'experience', eyebrow: '02', title: 'Experience' },
  { id: 'projects', eyebrow: '03', title: 'Projects' },
  { id: 'education', eyebrow: '04', title: 'Education' },
  { id: 'skills', eyebrow: '05', title: 'Skills' },
  { id: 'competitions', eyebrow: '06', title: 'Competitions' },
  { id: 'moments', eyebrow: '07', title: 'Moments' },
  { id: 'writing', eyebrow: '08', title: 'Writing' },
  { id: 'contact', eyebrow: '09', title: 'Contact' },
] as const;
