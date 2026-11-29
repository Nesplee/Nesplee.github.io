// After a click on an in-page link, the page scrolls smoothly to the section while visuals mount lazily and
// change the page height: the scroll can end away from the section. Once it has ended, bring the section back
// to the top. Any action of the visitor (wheel, touch, key, click, scrollbar) hands the page back to them at
// once: no correction ever follows it.
export const USER_INPUTS = ['wheel', 'touchstart', 'touchmove', 'keydown', 'pointerdown', 'mousedown'];
const TOLERANCE = 60; // px between the section top and the viewport top that is left alone
const QUIET = 150; // ms without a scroll event: the scroll has ended (browsers without `scrollend`)
const CHECKS = [900, 2000]; // late checks, for layout changes after the scroll (browsers without scroll anchoring)
const LIFETIME = 2500; // ms after the click: nothing happens after this

export function settleScroll(target, win = window) {
  const native = 'onscrollend' in win;
  let lastScroll = -Infinity, idle = 0;
  const now = () => win.performance.now();
  const settle = () => {
    if (Math.abs(target.getBoundingClientRect().top) <= TOLERANCE) return;
    try { target.scrollIntoView({ behavior: 'instant' }); } catch { target.scrollIntoView(); }
  };
  // a late check never cuts a scroll that is still running: its end will check again
  const check = () => { if (now() - lastScroll >= QUIET) settle(); };
  const onScroll = () => {
    lastScroll = now();
    if (!native) { win.clearTimeout(idle); idle = win.setTimeout(settle, QUIET); }
  };
  const timers = [...CHECKS.map((ms) => win.setTimeout(check, ms)), win.setTimeout(stop, LIFETIME)];
  const opts = { capture: true, passive: true };
  USER_INPUTS.forEach((type) => win.addEventListener(type, stop, opts));
  win.addEventListener('scroll', onScroll, { passive: true });
  if (native) win.addEventListener('scrollend', settle);

  function stop() {
    [...timers, idle].forEach((id) => win.clearTimeout(id));
    USER_INPUTS.forEach((type) => win.removeEventListener(type, stop, opts));
    win.removeEventListener('scroll', onScroll, { passive: true });
    win.removeEventListener('scrollend', settle);
  }
  return stop;
}
