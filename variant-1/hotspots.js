(() => {
  const host = document.querySelector('.v1-hotspots');
  if (!host) return;
  const buttons = [...host.querySelectorAll('button')];
  let active = null;
  function select(button) {
    active = button;
    for (const b of buttons) {
      const current = b === button;
      b.setAttribute('aria-expanded', String(current));
      b.firstElementChild.textContent = current ? '−' : '+';
      document.getElementById(b.getAttribute('aria-controls')).hidden = !current;
    }
  }
  buttons.forEach(b => b.addEventListener('click', () => select(active === b ? null : b)));
  document.addEventListener('click', e => {
    if (active && (!host.contains(e.target) || e.target.closest('.v1-hotspot-note a'))) select(null);
  });
  document.addEventListener('keydown', e => {
    if (active && e.key === 'Escape') { const b=active; select(null); b.focus(); }
  });
  host.hidden = false;
})();