import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const OUT_DIR = path.resolve('public/og');
mkdirSync(OUT_DIR, { recursive: true });

const fontRegular = readFileSync(
  path.resolve('node_modules/@fontsource/geist/files/geist-latin-400-normal.woff')
);
const fontBold = readFileSync(
  path.resolve('node_modules/@fontsource/geist/files/geist-latin-700-normal.woff')
);

const PAGES = [
  {
    slug: 'default',
    title: 'Dev Ashishkumar Moddh',
    subtitle: 'Software Engineer | AI/ML Developer · IIIT Sonepat',
  },
  {
    slug: 'projects',
    title: 'Projects — Dev Ashishkumar Moddh',
    subtitle: 'AI systems, RAG pipelines, online judge, and full-stack builds',
  },
  {
    slug: 'lab',
    title: 'Interactive Lab — Dev Ashishkumar Moddh',
    subtitle: 'Bayes rule dot grid & optimal XOR Nim',
  },
  {
    slug: 'resume',
    title: 'Résumé — Dev Ashishkumar Moddh',
    subtitle: 'Education, skills, projects, and competitive programming',
  },
  {
    slug: 'blog',
    title: 'Writing — Dev Ashishkumar Moddh',
    subtitle: 'Engineering notes and ML explorations',
  },
];

async function renderCard(title, subtitle) {
  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          backgroundColor: '#FAFAF8',
          color: '#171717',
          fontFamily: 'Geist',
          border: '1px solid #E5E5E0',
        },
        children: [
          {
            type: 'div',
            props: {
              style: { display: 'flex', alignItems: 'center', gap: '16px' },
              children: [
                {
                  type: 'div',
                  props: {
                    style: {
                      width: '52px',
                      height: '52px',
                      borderRadius: '10px',
                      backgroundColor: '#171717',
                      color: '#FAFAF8',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '26px',
                      fontWeight: 700,
                    },
                    children: 'D.',
                  },
                },
                {
                  type: 'div',
                  props: {
                    style: {
                      fontSize: '20px',
                      color: '#2563EB',
                      fontWeight: 700,
                    },
                    children: 'PORTFOLIO',
                  },
                },
              ],
            },
          },
          {
            type: 'div',
            props: {
              style: { display: 'flex', flexDirection: 'column', gap: '18px' },
              children: [
                {
                  type: 'div',
                  props: {
                    style: {
                      fontSize: '56px',
                      fontWeight: 700,
                      letterSpacing: '-0.03em',
                      lineHeight: 1.1,
                    },
                    children: title,
                  },
                },
                {
                  type: 'div',
                  props: {
                    style: {
                      fontSize: '26px',
                      color: '#777777',
                    },
                    children: subtitle,
                  },
                },
              ],
            },
          },
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                justifyContent: 'space-between',
                borderTop: '1px solid #E2E2DC',
                paddingTop: '24px',
                fontSize: '20px',
                color: '#777777',
              },
              children: [
                { type: 'span', props: { children: 'IIIT Sonepat · B.Tech IT' } },
                { type: 'span', props: { children: 'India' } },
              ],
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Geist', data: fontRegular, weight: 400, style: 'normal' },
        { name: 'Geist', data: fontBold, weight: 700, style: 'normal' },
      ],
    }
  );

  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } });
  return resvg.render().asPng();
}

async function main() {
  for (const page of PAGES) {
    const png = await renderCard(page.title, page.subtitle);
    writeFileSync(path.join(OUT_DIR, `${page.slug}.png`), png);
  }
  console.log(`[og] Generated ${PAGES.length} OG PNG images in public/og/`);
}

main();
