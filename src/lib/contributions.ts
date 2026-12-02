// Andy's GitHub contribution calendar for the Recently Shipped page (Andy, Dec 2).
// Read at build time from GitHub's public calendar fragment (no token), so every deploy shows
// the current year of activity. If GitHub can't be reached or its markup changes, the build
// falls back to the snapshot in src/content/contributions.json and carries on.
import snapshot from '../content/contributions.json';

export interface Contributions {
  /** Contributions in the last year, as GitHub counts them. */
  total: number;
  /** One entry per day, oldest first: ISO date and GitHub's level 0–4. */
  days: [date: string, level: number][];
}

const USER = 'andydetskas';
export const GITHUB_PROFILE = `https://github.com/${USER}`;

let cached: Promise<Contributions> | undefined;

async function fetchLive(): Promise<Contributions> {
  const res = await fetch(`https://github.com/users/${USER}/contributions`, {
    headers: { 'user-agent': 'site-build' },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  const html = await res.text();
  const seen = new Map<string, number>();
  for (const m of html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="(\d)"/g)) seen.set(m[1], Number(m[2]));
  const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1];
  if (seen.size < 300 || !total) throw new Error('GitHub calendar markup not recognized');
  return { total: Number(total.replace(/,/g, '')), days: [...seen].sort(([a], [b]) => (a < b ? -1 : 1)) };
}

export function loadContributions(): Promise<Contributions> {
  cached ??= fetchLive().catch((err) => {
    console.warn(`[contributions] using the saved snapshot: ${err.message}`);
    return snapshot as Contributions;
  });
  return cached;
}
