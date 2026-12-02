// The Framer site's URLs (andydetskas.com, as of Nov 9) and where each lives on this site, so old
// links, bookmarks and search results keep working at the cutover. Paths are relative to SITE_BASE.
//
// Already the same here, nothing to do: / · /about · /techniques · /techniques/<slug> for the four
// live articles (integrity-compass, vibeframing, the-design-dojo, making-haptics-happen). /work is
// the home now (Selected work leads it, Nov 16), so it forwards there.
// GitHub Pages adds the trailing slash itself (/about → /about/).
//
// Everything below gets a small page at the old path (pages/site/[...legacy].astro) that sends the
// visitor on at once: a meta refresh plus location.replace, a canonical link to the new page, and
// noindex. GitHub Pages can't send real 301s; search engines treat an instant meta refresh as one.
export const legacyRedirects: Record<string, string> = {
  // Case studies (passcode pages on Framer) → their closer looks
  'design-strava-privacy-controls': 'work/designing-for-trust/',
  'strategy-strava-navigation-for-clarity-retention-scale': 'work/surfacing-value/',
  'strategy-sram-crush-the-basics': 'work/crushing-the-basics/',
  'design-sram-battery-improvements': 'work/crushing-the-basics/#battery', // Battery is a chapter there now
  'design-suppco-agentic-design-system': 'work/agentic-design-system/',
  'design-suppco-stackscore': 'work/stackscore/',
  'design-suppco-call-and-response': 'work/stackscore/#related', // folded into StackScore
  'design-suppco-buying-club': 'work/buying-club/',
  'design-strava-streak-challenges': '', // no page yet ("More work" is a later to-do); the home is the work

  // Pages this site folds into others
  work: '', // Selected work is the home (Nov 16)
  contact: '', // the hero carries the call link on every page; LinkedIn and email are on About
  'home-devin': '',

  // Techniques retired on Framer (its own redirects, kept)
  'techniques/the-group-critique': 'techniques/the-design-dojo/',
  'techniques/the-designed-alliance': 'leadership/#lead-techniques',
  // Techniques retired as a section (Andy, Dec 2): Integrity Compass and Design Dojo stay at their
  // URLs and are listed at the foot of Leadership; the other two articles are gone.
  techniques: 'leadership/#lead-techniques',
  'techniques/vibeframing': 'leadership/#lead-techniques',
  'techniques/making-haptics-happen': 'leadership/#lead-techniques',
  // Moved to Recently Shipped (Andy, Dec 2)
  'techniques/glyph-lab': 'recently-shipped/glyph-lab/',
  'techniques/display-settings': 'recently-shipped/display-settings/',
  // Pulled from this site (Andy, Nov 18)
  'techniques/one-record': 'leadership/#lead-techniques',
  // Older posts, drafted on Framer Nov 7 (they 404 there now; old links land on Techniques instead)
  'techniques/expanding-your-range-a-designer-s-secret-weapon': 'leadership/#lead-techniques',
  'techniques/navigating-ambiguity-when-in-person-collaboration-is-key-in-product-design': 'leadership/#lead-techniques',
  'techniques/my-journey-as-a-product-designer': 'leadership/#lead-techniques',
  'techniques/design-feedback-anti-patterns-and-how-to-engage-them': 'leadership/#lead-techniques',
  'techniques/its-not-about-design-inclusion-its-about-quality': 'leadership/#lead-techniques',
  'techniques/exploring-the-principles-of-organizational-trust-with-sixty-product-leaders': 'leadership/#lead-techniques',
  'techniques/moving-from-a-design-ic-to-design-manager': 'leadership/#lead-techniques',
  'techniques/avoiding-leading-questions-in-user-interviews': 'leadership/#lead-techniques',
};
