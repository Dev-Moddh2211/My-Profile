import type { ImageMetadata } from 'astro';
import img01 from '@/assets/moments/01-brothers-birthday.jpg';
import img02 from '@/assets/moments/02-goa-beach-bros.jpg';
import img03 from '@/assets/moments/03-pool-crew.jpg';
import img04 from '@/assets/moments/04-himalayan-ride.jpg';
import img05 from '@/assets/moments/05-icpc-amritapuri-coding.jpg';
import img06 from '@/assets/moments/06-icpc-onsite-backdrop.jpg';
import img07 from '@/assets/moments/07-college-dj-night.jpg';
import img08 from '@/assets/moments/08-holi-colors.jpg';
import img09 from '@/assets/moments/09-udaipur-fateh-prakash.jpg';

export interface PolaroidItem {
  id: string;
  image: ImageMetadata;
  year: string;
  caption: string;
  alt: string;
  xPercent: number;
  yOffsetPx: number;
  rotateDeg: number;
  zIndex: number;
  widthPx: number;
  mobileVisible: boolean;
  boardX: number;
  boardY: number;
  boardRotate: number;
}

export const POLAROIDS: PolaroidItem[] = [
  {
    id: 'm1',
    image: img05,
    year: '2026',
    caption: '2026 ✦ Locked In at ICPC Amritapuri Regional',
    alt: '2026 ✦ Locked In at ICPC Amritapuri Regional',
    xPercent: 2,
    yOffsetPx: -18,
    rotateDeg: -7,
    zIndex: 1,
    widthPx: 148,
    mobileVisible: false,
    boardX: 56,
    boardY: 54,
    boardRotate: -5,
  },
  {
    id: 'm2',
    image: img06,
    year: '2026',
    caption: '2026 ✦ Team Stack Overflow at ICPC Onsite',
    alt: '2026 ✦ Team Stack Overflow at ICPC Onsite',
    xPercent: 14,
    yOffsetPx: -6,
    rotateDeg: 4,
    zIndex: 2,
    widthPx: 156,
    mobileVisible: true,
    boardX: 390,
    boardY: 38,
    boardRotate: 3,
  },
  {
    id: 'm3',
    image: img04,
    year: '2026',
    caption: '2026 ✦ Riding Through Himalayan Snow Passes',
    alt: '2026 ✦ Riding Through Himalayan Snow Passes',
    xPercent: 27,
    yOffsetPx: 6,
    rotateDeg: -4,
    zIndex: 3,
    widthPx: 160,
    mobileVisible: true,
    boardX: 740,
    boardY: 64,
    boardRotate: -3,
  },
  {
    id: 'm4',
    image: img02,
    year: '2026',
    caption: '2026 ✦ Monsoon Waves in Goa with the Crew',
    alt: '2026 ✦ Monsoon Waves in Goa with the Crew',
    xPercent: 40,
    yOffsetPx: 12,
    rotateDeg: 2,
    zIndex: 4,
    widthPx: 164,
    mobileVisible: true,
    boardX: 1090,
    boardY: 44,
    boardRotate: 4,
  },
  {
    id: 'm5',
    image: img03,
    year: '2026',
    caption: '2026 ✦ Poolside Afternoon in Goa',
    alt: '2026 ✦ Poolside Afternoon in Goa',
    xPercent: 53,
    yOffsetPx: 10,
    rotateDeg: -3,
    zIndex: 3,
    widthPx: 160,
    mobileVisible: true,
    boardX: 80,
    boardY: 380,
    boardRotate: 2,
  },
  {
    id: 'm6',
    image: img01,
    year: '2026',
    caption: "2026 ✦ Brother's Birthday Dinner with Friends",
    alt: "2026 ✦ Brother's Birthday Dinner with Friends",
    xPercent: 66,
    yOffsetPx: 2,
    rotateDeg: 5,
    zIndex: 2,
    widthPx: 156,
    mobileVisible: true,
    boardX: 365,
    boardY: 335,
    boardRotate: -4,
  },
  {
    id: 'm7',
    image: img07,
    year: '2025',
    caption: '2025 ✦ Campus DJ Night Under the Lights',
    alt: '2025 ✦ Campus DJ Night Under the Lights',
    xPercent: 78,
    yOffsetPx: -10,
    rotateDeg: -5,
    zIndex: 1,
    widthPx: 152,
    mobileVisible: false,
    boardX: 925,
    boardY: 330,
    boardRotate: 5,
  },
  {
    id: 'm8',
    image: img09,
    year: '2025',
    caption: '2025 ✦ Sunset by Fateh Prakash Palace, Udaipur',
    alt: '2025 ✦ Sunset by Fateh Prakash Palace, Udaipur',
    xPercent: 89,
    yOffsetPx: -20,
    rotateDeg: 7,
    zIndex: 1,
    widthPx: 146,
    mobileVisible: false,
    boardX: 1135,
    boardY: 400,
    boardRotate: -2,
  },
  {
    id: 'm9',
    image: img08,
    year: '2025',
    caption: '2025 ✦ Holi Colours at Home',
    alt: '2025 ✦ Holi Colours at Home',
    xPercent: 47,
    yOffsetPx: 16,
    rotateDeg: -2,
    zIndex: 5,
    widthPx: 158,
    mobileVisible: false,
    boardX: 645,
    boardY: 415,
    boardRotate: 3,
  },
];
