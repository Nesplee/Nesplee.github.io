// Each [data-visual="<name>"] element gets its visual module, imported when it nears the viewport.
const MODULES = {
  pushswap: () => import('./visuals/pushswap.js?v=95cab82abe'),
  game: () => import('./visuals/game.js?v=95cab82abe'),
  tracker: () => import('./visuals/tracker.js?v=95cab82abe'),
  annonces: () => import('./visuals/annonces.js?v=95cab82abe'),
  philo: () => import('./visuals/philo.js?v=95cab82abe'),
  minishell: () => import('./visuals/minishell.js?v=95cab82abe'),
  inception: () => import('./visuals/inception.js?v=95cab82abe'),
  kepler: () => import('./visuals/kepler.js?v=95cab82abe'),
};

export function mountStations(ctx) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      const load = MODULES[e.target.dataset.visual];
      if (load) load().then((m) => m.mount(e.target, ctx)).catch((err) => { console.error(err); showError(e.target, ctx); });
    }
  }, { rootMargin: '400px 0px' });
  document.querySelectorAll('[data-visual]').forEach((el) => io.observe(el));
}

// a visual that cannot load (data file or module) says so, instead of staying empty
function showError(target, { t, onLangChange }) {
  const p = document.createElement('p');
  p.className = 'load-error';
  p.setAttribute('role', 'alert');
  const set = () => { p.textContent = t('load.failed'); };
  set();
  onLangChange(set);
  target.prepend(p);
}
