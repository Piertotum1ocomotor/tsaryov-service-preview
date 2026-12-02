(() => {
  const section = document.querySelector('.brake-lab');
  if (!section) return;
  const get = selector => section.querySelector(selector);
  const controls = get('.brake-controls');
  const button = get('.brake-play');
  const range = get('#brake-progress');
  const disc = get('.brake-disc');
  const left = get('.brake-left');
  const right = get('.brake-right');
  if (!controls || !button || !range || !disc || !left || !right) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let isPlaying = false;
  function draw(progress) {
    const p = Math.max(0, Math.min(1, progress));
    const engagement = Math.min(1, p / .55);
    const ease = engagement * engagement * (3 - 2 * engagement);
    const distance = 18 * ease;
    const angle = Math.round(690 * (1 - (1 - p) ** 2));
    disc.setAttribute('transform', 'rotate(' + angle + ')');
    left.setAttribute('transform', 'translate(' + distance.toFixed(2) + ' 0)');
    right.setAttribute('transform', 'translate(' + (-distance).toFixed(2) + ' 0)');
    range.value = String(Math.round(100 * p));
    range.setAttribute('aria-valuetext', p === 0 ? 'Диск свободен' : p >= 1 ? 'Диск остановлен' : Math.round(100 * p) + '%');
  }
  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    isPlaying = false;
  }
  function action() {
    if (isPlaying) {
      stop();
      button.textContent = 'Показать ещё раз';
      return;
    }
    if (reduced.matches) {
      const end = Number(range.value) < 100;
      draw(end ? 1 : 0);
      button.textContent = end ? 'Показать до торможения' : 'Показать после торможения';
      return;
    }
    draw(0);
    isPlaying = true;
    button.textContent = 'Остановить показ';
    let start;
    function tick(now) {
      start ??= now;
      const progress = Math.min((now - start) / 1700, 1);
      draw(progress);
      if (progress < 1) frame = requestAnimationFrame(tick);
      else {
        stop();
        button.textContent = 'Показать ещё раз';
      }
    }
    frame = requestAnimationFrame(tick);
  }
  draw(0);
  if (reduced.matches) button.textContent = 'Показать после торможения';
  button.addEventListener('click', action);
  range.addEventListener('input', () => {
    stop();
    draw(Number(range.value) / 100);
    button.textContent = reduced.matches ? (Number(range.value) < 100 ? 'Показать после торможения' : 'Показать до торможения') : 'Показать торможение';
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && isPlaying) {
      stop();
      button.textContent = 'Показать ещё раз';
    }
  });
  controls.hidden = false;
})();
