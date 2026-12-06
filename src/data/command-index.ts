import { HOME_SECTIONS, NAV_ITEMS, SITE, SOCIAL_LINKS } from './site';

export interface CommandIndexItem {
  title: string;
  detail: string;
  group: string;
  href?: string;
  action?: string;
}

export const COMMAND_INDEX: CommandIndexItem[] = [
  ...NAV_ITEMS.map((item) => ({
    title: item.label,
    detail: item.href,
    group: 'Pages',
    href: item.href,
  })),
  ...HOME_SECTIONS.map((item) => ({
    title: item.title,
    detail: 'Home section',
    group: 'Sections',
    href: `/#${item.id}`,
  })),
  ...SOCIAL_LINKS.filter((link) => link.verified !== false).map((link) => ({
    title: link.label,
    detail: `@${link.handle}`,
    group: 'Contact',
    href: link.href,
  })),
  {
    title: 'Open résumé',
    detail: 'View or save as PDF',
    group: 'Actions',
    href: '/resume',
  },
  { title: 'Toggle theme', detail: 'Light / dark', group: 'Actions', action: 'theme' },
  { title: 'Copy email', detail: SITE.email, group: 'Actions', action: 'copy-email' },
  {
    title: 'Toggle sound',
    detail: 'Enable or disable effects',
    group: 'Actions',
    action: 'sound',
  },
  {
    title: 'Toggle pet',
    detail: 'Show or hide pixel pet',
    group: 'Actions',
    action: 'pet',
  },
  {
    title: 'Go to Lab',
    detail: 'Interactive experiments',
    group: 'Actions',
    href: '/lab',
  },
];
