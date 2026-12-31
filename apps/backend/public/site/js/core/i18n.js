/* Keeps whatever the page scripts draw in the visitor's language, and runs the language switch.
   window.t and window.SITE_LANG come from /site-i18n, loaded just before this file. */
(() => {
  const t = window.t || (s => s);
  // Written in the CMS or typed by the visitor: left exactly as it is.
  const KEEP = 'script, style, textarea, [contenteditable], [data-no-t], .rte-body, .rte-content, #tags, .topics';
  const ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
  const text = n => {
    if (n.parentElement?.closest(KEEP)) return;
    // Without its own value an option would submit the translated label.
    const p = n.parentElement;
    const out = t(n.nodeValue);
    if (out === n.nodeValue) return;
    if (p?.tagName === 'OPTION' && !p.hasAttribute('value')) p.value = n.nodeValue;
    n.nodeValue = out;
  };
  const attr = (el, name) => {
    const v = el.getAttribute(name);
    if (v == null || el.closest('.rte-body, .rte-content')) return;
    const out = t(v);
    if (out !== v) el.setAttribute(name, out);
  };
  const walk = node => {
    if (node.nodeType === 3) return text(node);
    if (node.nodeType !== 1) return;
    ATTRS.forEach(a => attr(node, a));
    if (node.matches(KEEP)) return;
    node.childNodes.forEach(walk);
  };
  new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(walk);
      else if (m.type === 'characterData') text(m.target);
      else attr(m.target, m.attributeName);
    }
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  addEventListener('DOMContentLoaded', () => {
    walk(document.body);
    document.title = document.title.split(' | ').map(t).join(' | ');
  });
  addEventListener('click', e => {
    const b = e.target.closest?.('[data-setlang]');
    if (!b) return;
    document.cookie = `lang=${b.dataset.setlang}; path=/; max-age=31536000; samesite=lax`;
    location.reload();
  });
})();
