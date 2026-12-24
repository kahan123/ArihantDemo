/** True when the visitor asked their device for less movement. */
export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Set just before a click whose page grows out of the old one, so the new page doesn't also fade in. */
export const morph = { next: false };
export const willMorph = () => { morph.next = 'startViewTransition' in document && !calm(); };
