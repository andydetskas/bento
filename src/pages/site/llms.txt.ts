// llms.txt (https://llmstxt.org): a short, curated map of the site for LLMs and agents. Who
// Andy is, then every case study with his role and the public result, the leadership page, the
// Techniques articles (with Markdown copies) and how to reach him. Built from site.json and the
// articles, so it never drifts from the pages. Drafts stay out. Moves to /llms.txt at cutover.
import type { APIRoute } from 'astro';
import links from '../../content/links.json';
import site from '../../content/site.json';
import { SITE_BASE, absUrl, sectionById, sectionPath } from '../../lib/site-sections';
import { publishedTechniques } from '../../lib/techniques';
import { orderedWork } from '../../lib/work-order';

export const GET: APIRoute = () => {
  const url = (id: string) => links.links.find((l) => l.id === id)?.url;
  // In the home's order (lib/work-order.ts), so agents read the work the way visitors see it.
  const work = orderedWork.filter((w) => 'look' in w && w.look);
  // Team scope up front, the way a recruiter's write-up opens: the How I lead stats in one line.
  const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
  const atAGlance = site.leadership.stats.map((s) => `${s.value} ${lowerFirst(s.label)}`).join('; ');
  // How I lead evidence that isn't already a case study (no href): reports, hires, the research practice.
  const teamEvidence = site.leadership.principles.flatMap((p) => p.evidence ?? []).filter((e) => !('href' in e && e.href));
  const lines = [
    `# ${links.profile.name}`,
    '',
    `> ${site.about.body} ${site.intro.sub}`,
    '',
    site.about.next,
    '',
    `At a glance: ${atAGlance}.`,
    '',
    'Every case study states my role next to its outcome: what I did myself, what I led, and what I facilitated or shared.',
    '',
    '## About',
    '',
    `- [About](${absUrl(sectionPath(sectionById('about')))}): who I am, my working kit and my experience.`,
    ...site.about.experience.map((x) => `  - ${x.role}, ${x.org}`),
    `- [How I lead](${absUrl(sectionPath(sectionById('leadership')))}): ${site.leadership.lede} ${site.leadership.principles.map((p) => p.title).join('; ')}.`,
    ...teamEvidence.map((e) => `  - ${e.org}: ${e.text}`),
    '',
    '## Case studies',
    '',
    ...work.map((w) => {
      const x = w as { team?: string; builtWith?: string };
      return `- [${w.title}](${absUrl((w as { look: string }).look)}) (${w.company}): ${w.summary} My role: ${w.role}. Result: ${w.outcome}${x.team ? ` Team: ${x.team}` : ''}${x.builtWith ? ` Built with: ${x.builtWith}.` : ''}`;
    }),
    '',
    '## Techniques',
    '',
    ...publishedTechniques.map((t) => `- [${t.title}](${absUrl(t.path)}) ([Markdown](${absUrl(t.markdown)})): ${t.description}${t.builtWith ? ` Built with: ${t.builtWith}.` : ''}`),
    '',
    '## Contact',
    '',
    `- [${site.intro.cta.label}](${site.intro.cta.url}): a 30-minute call`,
    `- [LinkedIn](${url('linkedin')})`,
    '- [GitHub](https://github.com/andydetskas)',
    `- [Figma community](${url('figma')})`,
    `- [All links](https://links.andydetskas.com/)`,
    '',
    '## Optional',
    '',
    `- [Selected work](${absUrl(SITE_BASE)}): all case studies in one place (the home page)`,
    `- [Techniques](${absUrl(sectionPath(sectionById('techniques')))}): all articles in one place`,
    `- [Recently Shipped](${absUrl(sectionPath(sectionById('shipped')))}): things I designed and built in code lately`,
    `- [Colophon](${absUrl(`${SITE_BASE}colophon/`)}): how this site is designed, built and checked`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
