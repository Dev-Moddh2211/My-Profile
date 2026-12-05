import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const OUT_PATH = path.resolve('src/data/stats.generated.json');
const CP_PATH = path.resolve('src/data/cp-stats.json');

function readFallback() {
  if (!existsSync(OUT_PATH)) {
    return {
      refreshedAt: new Date().toISOString().slice(0, 10),
      github: {
        username: 'Dev-Moddh2211',
        publicRepos: null,
        totalStars: null,
        followers: null,
      },
      codeforces: null,
    };
  }
  return JSON.parse(readFileSync(OUT_PATH, 'utf8'));
}

async function fetchJson(url, headers = {}) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function main() {
  const prev = readFallback();
  const next = {
    refreshedAt: new Date().toISOString().slice(0, 10),
    github: { ...prev.github },
    codeforces: prev.codeforces,
  };

  try {
    const headers = { 'User-Agent': 'devmoddh-portfolio-build' };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }
    const user = await fetchJson('https://api.github.com/users/Dev-Moddh2211', headers);
    const repos = await fetchJson(
      'https://api.github.com/users/Dev-Moddh2211/repos?per_page=100&type=owner',
      headers
    );
    const totalStars = Array.isArray(repos)
      ? repos.reduce((sum, r) => sum + (Number(r.stargazers_count) || 0), 0)
      : prev.github.totalStars;
    next.github = {
      username: 'Dev-Moddh2211',
      publicRepos: Number(user.public_repos ?? prev.github.publicRepos),
      totalStars,
      followers: Number(user.followers ?? prev.github.followers),
    };
  } catch (err) {
    console.warn(
      '[fetch-stats] GitHub fetch skipped/failed, keeping cached values:',
      err.message
    );
  }

  try {
    const cp = JSON.parse(readFileSync(CP_PATH, 'utf8'));
    const cf = Array.isArray(cp) ? cp.find((x) => x.platform === 'Codeforces') : null;
    if (cf && cf.verified === true && cf.handle) {
      const info = await fetchJson(
        `https://codeforces.com/api/user.info?handles=${encodeURIComponent(cf.handle)}`
      );
      await new Promise((r) => globalThis.setTimeout(r, 2000));
      const rating = await fetchJson(
        `https://codeforces.com/api/user.rating?handle=${encodeURIComponent(cf.handle)}`
      );
      const u = info.result?.[0];
      const history = Array.isArray(rating.result)
        ? rating.result.map((c) => ({
            contest: c.contestName,
            newRating: c.newRating,
            time: c.ratingUpdateTimeSeconds,
          }))
        : [];
      next.codeforces = {
        handle: cf.handle,
        rating: u?.rating ?? null,
        maxRating: u?.maxRating ?? null,
        rank: u?.rank ?? null,
        maxRank: u?.maxRank ?? null,
        contests: history.length,
        history,
      };
    } else {
      next.codeforces = null;
    }
  } catch (err) {
    console.warn(
      '[fetch-stats] Codeforces fetch skipped/failed, keeping cached values:',
      err.message
    );
  }

  writeFileSync(OUT_PATH, JSON.stringify(next, null, 2) + '\n');
  console.log('[fetch-stats] Updated src/data/stats.generated.json');
}

main();
