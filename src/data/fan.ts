import { POLAROIDS } from './polaroids';
import previews from './fan-previews.generated.json';

type Preview = { src: string; preview: string; width: number; height: number };
const assets = previews as Record<string, Preview>;

const seeded = (value: string): number => {
  let hash = 2166136261;
  for (const char of value) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return (hash >>> 0) / 4294967295;
};

export const FAN_PHOTOS = POLAROIDS.map((photo, index) => {
  const total = POLAROIDS.length;
  const t = (index / (total - 1)) * 2 - 1;
  const noise = seeded(photo.id);
  const asset = assets[photo.id];
  return {
    ...photo,
    ...asset,
    t,
    left: `${50 + t * 54}%`,
    arc: `${70 * (1 - t * t)}px`,
    rotation: `${t * 8 + (noise - 0.5) * 6}deg`,
    widthScale: `${0.9 + 0.25 * Math.abs(t)}`,
    tCss: `${t}`,
    depth: `${0.6 + noise * 0.8}`,
    layer: index % 2 === 0 ? 2 : 1,
    centerDistance: Math.abs(index - (total - 1) / 2),
    stagger: `${Math.abs(index - (total - 1) / 2) * 28}ms`,
    duration: `${5 + noise * 3}s`,
    amplitude: `${3 + seeded(`${photo.id}-amp`) * 3}px`,
    mobileHidden: index >= 7,
  };
});
