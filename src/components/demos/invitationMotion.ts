/**
 * Choreograph each chapter independently. Only nodes entering the viewport
 * play a short entrance; the DOM, scroll position and interactive controls
 * remain unchanged. No hidden "waiting" styles are required.
 */
type RevealRole = 'title' | 'text' | 'photo' | 'card' | 'stamp' | 'rule' | 'form';
type RevealGroup = readonly [selector: string, role: RevealRole, delay: number, stagger?: number];

const CHAPTER_GROUPS: readonly RevealGroup[] = [
  // Cover: masthead, portrait layers, names, date and call to action.
  ['.issue-masthead > *, .mp-gazette-masthead > *, .journal-paper > *, .premiere-timecode > *, .mp-popup-theatre-ribbon, .mp-concept-label > *, .mp-receipt-header > div:not(.mp-receipt-printer), .mp-receipt-header > strong, .mp-receipt-header > small', 'title', 0, 80],
  ['.collection-cover__photo', 'photo', 0],
  ['.collection-cover__secondary', 'photo', 130],
  ['.mp-v2-cover-accent, .mp-v2-chapter-art, .mp-v2-event-art, .mp-v2-family-ornament, .mp-v3-chapter-mark, .mp-v3-cover-mark, .mp-v4-cover-mark, .mp-v5-footer-art, .mp-v5-kicker-row', 'stamp', 60, 70],
  ['.collection-cover__eyebrow, .collection-cover__monogram, .mp-gazette-breaking', 'stamp', 80, 55],
  ['.collection-cover__copy h1 > *', 'title', 120, 90],
  ['.collection-cover__date', 'rule', 200],
  ['.collection-cover__greeting', 'text', 220],
  ['.collection-cover__actions', 'form', 250],
  ['.signature-main-photo img', 'photo', 0],

  // Each shared chapter has its own short opening sequence.
  ['.experience-heading__motif, .experience-kicker, .signature-story__copy > :first-child, .signature-section-heading > :first-child', 'stamp', 0, 40],
  ['.experience-heading h2, .signature-story__copy h2, .signature-section-heading h2, .signature-venue h2', 'title', 75],
  ['.experience-heading__subtitle, .signature-story__copy p, .signature-section-heading p', 'text', 140],
  ['.experience-heading__rule', 'rule', 165],
  ['.signature-story__photo', 'photo', 70],

  // Calendar and wedding itinerary (including the playful design).
  ['.wedding-date-calendar, .mp-save-wedding-date', 'card', 80, 95],
  ['.signature-event-card, .signature-playful-guide__timeline > *, .signature-playful-guide__cards > article', 'card', 85, 90],
  ['.mp-wedding-timeline h3', 'title', 50],
  ['.mp-wedding-timeline li, .mp-wedding-details-grid > article, .mp-wedding-details > blockquote', 'card', 60, 85],

  // Large media chapters get their own reveal, not a second album.
  ['.experience-album__meta', 'text', 60],
  ['.experience-album__grid > button', 'photo', 40, 85],
  ['.experience-album__more', 'form', 80],
  ['.experience-film__screen', 'photo', 80],
  ['.experience-gift-card', 'card', 80, 100],
  ['.experience-wishes__composer, .experience-wishes__ledger', 'form', 60, 100],

  // Keep interactive areas together; never animate individual inputs.
  ['.signature-venue > div:first-child > :first-child', 'stamp', 0],
  ['.signature-venue h3, .signature-venue > div:first-child > p', 'text', 120, 65],
  ['.signature-venue__actions, .experience-rsvp__intro, .experience-rsvp__form, .experience-rsvp__success', 'form', 70, 70],
  ['.signature-venue__map', 'photo', 85],
  ['.signature-footer > span, .mp-v5-footer-identity > span', 'title', 0],
  ['.signature-footer > p, .signature-footer > a', 'text', 90, 70],
];

export function startInvitationMotion(root: HTMLElement): () => void {
  if (typeof IntersectionObserver === 'undefined' || typeof window.matchMedia !== 'function') return () => {};
  const experience = ['signature-v6','signature-v7','signature-v8','signature-v9','signature-v9.1','signature-v9.2','signature-v9.3','signature-v9.4','signature-v9.5','signature-v9.6'].includes(root.dataset?.presentationVersion ?? '');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  root.setAttribute('data-mp-choreography', 'true');
  const registered = new Map<HTMLElement, { role: RevealRole; delay: number }>();
  const played = new WeakSet<HTMLElement>();
  let refreshFrame: number | undefined;

  const clear = (element: HTMLElement) => {
    element.removeAttribute('data-mp-reveal');
    element.style.removeProperty('--mp-reveal-delay');
  };
  const complete = (element: HTMLElement) => {
    played.add(element);
    observer.unobserve(element);
    registered.delete(element);
    clear(element);
  };

  function begin(element: HTMLElement) {
    const animation = registered.get(element);
    if (!animation || played.has(element)) return;
    // Unobserve before changing styles; the animation must not re-trigger.
    observer.unobserve(element);
    played.add(element);
    if (preference.matches || element.contains(root.ownerDocument.activeElement)) {
      complete(element);
      return;
    }
    element.style.setProperty('--mp-reveal-delay', `${animation.delay}ms`);
    element.setAttribute('data-mp-reveal', animation.role);
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) begin(entry.target as HTMLElement);
    }
  }, { threshold: 0, rootMargin: '0px 0px 36px 0px' });

  function scan() {
    refreshFrame = undefined;
    if (preference.matches) return;
    // Album expansion / conditionally rendered chapters can add or remove
    // elements. Prune disconnected targets without replaying existing ones.
    for (const element of registered.keys()) {
      if (!root.contains(element)) complete(element);
    }
    for (const chapter of Array.from(root.children)) {
      if (!chapter.matches('section, footer.signature-footer')) continue;
      const isCover = chapter.matches('.collection-cover');
      for (const [selector, role, start, step = 0] of CHAPTER_GROUPS) {
        const targets = chapter.querySelectorAll<HTMLElement>(selector);
        targets.forEach((element, index) => {
          if (played.has(element) || registered.has(element)) return;
          if (experience && !element.matches('.mp-v5-kicker-row') && element.closest('.mp-v5-kicker-row')) return;
          registered.set(element, { role, delay: Math.min(280, start + Math.min(index, 3) * step) });
          // Opening a gate mounts the visible cover immediately. Start these
          // frames before paint to avoid a flash of the finished title.
          if (isCover) {
            const rect = element.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight) {
              begin(element);
              return;
            }
          }
          observer.observe(element);
        });
      }
    }
  }
  const refresh = () => {
    if (refreshFrame === undefined && !preference.matches) refreshFrame = window.requestAnimationFrame(scan);
  };
  const mutations = typeof MutationObserver === 'undefined' ? undefined : new MutationObserver(records => {
    // Ignore text updates (e.g. wish character counter) and attribute changes.
    if (records.some(record => [...record.addedNodes, ...record.removedNodes].some(node => node.nodeType === 1))) refresh();
  });
  const onAnimationEnd = (event: Event) => {
    const element = event.target;
    if (element instanceof HTMLElement && element.hasAttribute('data-mp-reveal') && (event as AnimationEvent).animationName?.startsWith('mp-chapter-')) complete(element);
  };
  const onFocus = (event: FocusEvent) => {
    // Keyboard navigation / tap-to-focus must never wait for an animation.
    if (!(event.target instanceof HTMLElement) || !event.target.matches('a, button, input, textarea, select, iframe, [tabindex="0"]')) return;
    for (const element of registered.keys()) {
      if (element.contains(event.target)) complete(element);
    }
  };
  const onPreferenceChange = () => {
    if (preference.matches) {
      observer.disconnect();
      if (refreshFrame !== undefined) window.cancelAnimationFrame(refreshFrame);
      refreshFrame = undefined;
      for (const element of registered.keys()) clear(element);
      registered.clear();
    } else {
      refresh();
    }
  };

  root.addEventListener('animationend', onAnimationEnd);
  root.addEventListener('animationcancel', onAnimationEnd);
  root.addEventListener('focusin', onFocus);
  preference.addEventListener?.('change', onPreferenceChange);
  mutations?.observe(root, { childList: true, subtree: true });
  scan();

  return () => {
    observer.disconnect();
    mutations?.disconnect();
    if (refreshFrame !== undefined) window.cancelAnimationFrame(refreshFrame);
    for (const element of registered.keys()) clear(element);
    registered.clear();
    root.removeAttribute('data-mp-choreography');
    root.removeEventListener('animationend', onAnimationEnd);
    root.removeEventListener('animationcancel', onAnimationEnd);
    root.removeEventListener('focusin', onFocus);
    preference.removeEventListener?.('change', onPreferenceChange);
  };
}
