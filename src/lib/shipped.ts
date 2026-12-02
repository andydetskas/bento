// Recently Shipped (src/content/shipped/*.md): things Andy designed and built in code lately. Each
// has its own page (/site/recently-shipped/<slug>/) with a short why, a demo video and links out.
// Glyph lab and Display settings moved here from Techniques on Dec 2 (lib/legacy-urls.ts forwards).
import { SITE_BASE } from './site-sections';

export interface ShippedMeta {
  title: string;
  subtitle: string;
  builtWith?: string;
  description: string;
  /** The tile's screen: a 1600×1000 desktop capture, or a 780×1688 phone capture. */
  image: string;
  device: 'browser' | 'phone';
  /** A Taos light hue; the tile sits on its 200 step. */
  tint: string;
  order: number;
  /** Why it exists, in two or three sentences. */
  why: string;
  /** Path without extension: <video>.mp4 and <video>.jpg (the poster) under public/. */
  video?: string;
  /** Where to try it or read the code. `settings` opens this site's Display settings instead. */
  links: { label: string; url: string; settings?: boolean }[];
}

const modules = import.meta.glob<{ frontmatter: ShippedMeta }>('../content/shipped/*.md', { eager: true });

export const shipped = Object.entries(modules)
  .map(([file, mod]) => {
    const slug = file.split('/').pop()!.replace(/\.md$/, '');
    return { slug, ...mod.frontmatter, path: `${SITE_BASE}recently-shipped/${slug}/` };
  })
  .sort((a, b) => a.order - b.order);
