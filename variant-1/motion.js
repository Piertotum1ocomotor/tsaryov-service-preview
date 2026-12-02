(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window) {
    const lights = [...document.querySelectorAll('.v1-lights')].map(layer => ({
      layer, car: layer.parentElement.querySelector('img'), inView: false
    }));
    const lookup = new Map(lights.map(item => [item.layer, item]));
    const sync = item => item.layer.toggleAttribute('data-running',
      item.inView && item.car?.complete && item.car.naturalWidth > 0 && !document.hidden && !reduced.matches);
    const syncAll = () => lights.forEach(sync);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const item = lookup.get(entry.target);
        item.inView = entry.isIntersecting && entry.intersectionRatio >= .15;
        sync(item);
      }
    }, { threshold: .15 });
    lights.forEach(item => {
      observer.observe(item.layer);
      item.car?.addEventListener('load', () => sync(item), {once:true});
    });
    document.addEventListener('visibilitychange', syncAll);
    reduced.addEventListener('change', syncAll);
  }

  if ('IntersectionObserver' in window && !reduced.matches) {
    const reveal = new IntersectionObserver(entries => entries.forEach(({target, isIntersecting}) => {
      if (!isIntersecting) return;
      reveal.unobserve(target);
      if (!reduced.matches) target.classList.add('v1-reveal');
    }), { threshold: .11 });
    document.querySelectorAll('.about-copy,.section-heading,.visit-information .guidance-block,.warranty-copy,.before-visit .guidance-block,.branch').forEach(el => {
      if (el.getBoundingClientRect().top >= innerHeight) reveal.observe(el);
    });
  }

  const grid = document.querySelector('.service-grid');
  const controls = document.querySelector('.v1-carousel-controls');
  if (!grid || !controls) return;
  const mobile = matchMedia('(max-width:600px)');
  const cards = [...grid.children];
  const [prev, next] = controls.querySelectorAll('button');
  const count = controls.querySelector('.v1-carousel-count');
  const stops = () => {
    const origin = cards[0].offsetLeft;
    const limit = grid.scrollWidth - grid.clientWidth;
    return cards.map(card => Math.max(0, Math.min(limit, card.offsetLeft - origin)));
  };
  const nearest = a => a.reduce((j, p, i) => Math.abs(p-grid.scrollLeft) < Math.abs(a[j]-grid.scrollLeft) ? i : j, 0);
  let target = null;
  let idle;
  function update(i) {
    prev.disabled = i === 0;
    next.disabled = i === cards.length - 1;
    count.textContent = (i + 1) + ' / ' + cards.length;
  }
  function sync() {
    controls.hidden = !mobile.matches;
    grid.toggleAttribute('data-carousel', mobile.matches);
    target = null;
    if (mobile.matches) update(nearest(stops()));
  }
  function go(direction) {
    const a = stops();
    target = Math.min(cards.length - 1, Math.max(0, (target ?? nearest(a)) + direction));
    update(target);
    grid.scrollTo({ left:a[target], behavior:reduced.matches ? 'instant' : 'smooth' });
    clearTimeout(idle);
    idle = setTimeout(settle, 650);
  }
  function settle() {
    target = null;
    if (mobile.matches) update(nearest(stops()));
  }
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  grid.addEventListener('scroll', () => {
    if (!mobile.matches) return;
    if (target === null) update(nearest(stops()));
    clearTimeout(idle);
    idle = setTimeout(settle, 170);
  }, {passive:true});
  grid.addEventListener('scrollend', settle);
  grid.addEventListener('pointerdown', () => { target = null; }, {passive:true});
  mobile.addEventListener('change', sync);
  sync();
})();
