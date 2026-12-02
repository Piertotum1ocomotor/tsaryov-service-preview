(() => {
  const host = document.querySelector('.v1-hotspots');
  if (!host) return;
  const buttons = [...host.querySelectorAll('button')];
  let active = null;
  const mobile = matchMedia('(max-width:780px)'), mobileNotes = document.querySelector('.v1-mobile-notes');
  const notes = buttons.map(b => ({parent:b.parentElement, note:document.getElementById(b.getAttribute('aria-controls'))}));
  const placeNotes = () => {if(mobileNotes) for(const {parent,note} of notes) (mobile.matches ? mobileNotes : parent).append(note);};
  mobile.addEventListener('change',placeNotes);
  placeNotes();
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
    if (active && ((!host.contains(e.target) && !mobileNotes?.contains(e.target)) || e.target.closest('.v1-hotspot-note a'))) select(null);
  });
  document.addEventListener('keydown', e => {
    if (active && e.key === 'Escape') { const b=active; select(null); b.focus(); }
  });
  host.hidden = false;
})();
