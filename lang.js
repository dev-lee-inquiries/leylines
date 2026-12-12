/* Language choice for the landing page.
 *
 * The game does exactly this (Scripts/Locale/Locale.gd, _resolve_starting_locale): an Indonesian
 * system language gets Bahasa Indonesia, everyone else gets English, and an explicit choice on a
 * picker always wins over detection afterwards. The picker here is the EN/ID pair in the nav, and
 * the choice is remembered in localStorage so a re-visit never yanks the visitor back.
 *
 * A redirect only ever happens in JavaScript, so a crawler or a visitor without script lands on the
 * English page - which is what hreflang declares as x-default.
 */
(() => {
  const KEY = 'leylines.lang';
  const here = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  const other = here === 'id' ? 'index.html' : 'id.html';

  let stored = null;
  try { stored = localStorage.getItem(KEY); } catch (error) { stored = null; }

  // A press on the switcher is a decision: record it before the browser follows the link.
  document.querySelectorAll('[data-lang-switch] a').forEach((link) => {
    link.addEventListener('click', () => {
      const code = (link.getAttribute('hreflang') || 'en').slice(0, 2).toLowerCase();
      try { localStorage.setItem(KEY, code); } catch (error) { /* private mode: detection only */ }
    });
  });

  const device = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
  const wanted = (stored || device).slice(0, 2).toLowerCase();

  // Only an explicit choice sends a visitor off the page they landed on; a bare detection may move
  // them to their own language but never back.
  if (wanted === 'id' && here !== 'id') {
    location.replace(other + location.hash);
  } else if (stored === 'en' && here === 'id') {
    location.replace(other + location.hash);
  }
})();
