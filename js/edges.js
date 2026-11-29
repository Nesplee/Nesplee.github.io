// A box that scrolls sideways with its scrollbar hidden (the section links on a phone, wide diagrams) fades
// out on each side where more content is hidden, so the visitor sees there is more (CSS: --fade-l / --fade-r).
export function edgeFades(box) {
  const set = () => {
    const max = box.scrollWidth - box.clientWidth;
    box.classList.toggle('more-left', box.scrollLeft > 2);
    box.classList.toggle('more-right', box.scrollLeft < max - 2);
  };
  box.addEventListener('scroll', set, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(set).observe(box);
  set();
}
