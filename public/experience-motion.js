import { animate } from '/vendor/motion-mini.js';

// Only animate a newly opened dialog, never search, filter, or polling updates.
// Keep the native CSS transition as fallback if this enhancement cannot load.
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.classList.add('motion-enabled');
const observer = new MutationObserver(records => {
  if (reduced.matches) return;
  for (const record of records) for (const node of record.addedNodes) {
    if (!(node instanceof HTMLElement) || !node.classList.contains('modalback')) continue;
    const dialog = node.querySelector('.modal');
    if (!dialog) continue;
    const controls = animate(dialog, { opacity: [0,1], transform: ['translateY(8px) scale(.99)','translateY(0) scale(1)'] }, { duration: .22, ease: [0.22, 1, 0.36, 1] });
    reduced.addEventListener('change', () => { if (reduced.matches) controls.complete(); }, { once: true });
  }
});
observer.observe(document.body, {childList:true});
