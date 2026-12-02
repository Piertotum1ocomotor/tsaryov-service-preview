(() => {
  const hero = document.querySelector('.hero');
  const heading = document.querySelector('#hero-title');
  const eyebrow = document.querySelector('.hero-kicker');
  const mainButton = document.querySelector('.hero .button.red');
  const secondaryButton = document.querySelector('.hero .button.ghost');
  const control = document.querySelector('.scene-control');
  const scenes = [
    ['Диагностика', 'и ремонт авто', 'Два филиала в Самаре', 'Записаться', '#branches', 'Все услуги', '#works'],
    ['Техническое', 'обслуживание', 'По регламенту автомобиля', 'Записаться на ТО', '#branches', 'Что входит', '#maintenance'],
    ['Запчасти', 'для авто', 'Подбор по VIN', 'Телефоны запчастей', '#branches', 'Как подобрать', '#parts'],
  ];
  const copy = hero.querySelector('.hero-copy');
  let activeLayer = hero.querySelector('.hero-bg');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const images = ['hero.webp', 'maintenance.webp', 'parts.webp'];
  const cached = new Map();
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  let current = 0;
  let requested = 0;
  let running = false;

  function preload(index) {
    if (cached.has(index)) return cached.get(index);
    const img = new Image();
    const ready = new Promise(resolve => {
      img.onload = () => {
        if (typeof img.decode !== 'function') { resolve(true); return; }
        img.decode().then(() => resolve(true), () => resolve(true));
      };
      img.onerror = () => { cached.delete(index); resolve(false); };
      img.src = new URL('../variant-3/assets/' + images[index], document.baseURI).href;
    });
    cached.set(index, ready);
    return ready;
  }

  function applyScene(n) {
    const [first, second, kicker, action, href, extra, extraHref] = scenes[n];
    hero.dataset.scene = n;
    heading.replaceChildren(first, document.createElement('br'), second);
    eyebrow.textContent = kicker;
    mainButton.textContent = action;
    mainButton.href = href;
    secondaryButton.textContent = extra;
    secondaryButton.href = extraHref;
    sceneButtons.forEach((item, i) => item.setAttribute('aria-pressed', String(n === i)));
    current = n;
  }

  async function showRequested() {
    if (running) return;
    running = true;
    try {
      while (requested !== current) {
        const n = requested;
        const ready = await Promise.race([preload(n), delay(2500).then(() => false)]);
        if (requested !== n) continue;
        if (reduced.matches) {
          if (ready) activeLayer.dataset.bgScene = n;
          applyScene(n);
          continue;
        }

        const next = ready ? document.createElement('div') : null;
        if (next) {
          next.className = 'hero-bg incoming';
          next.dataset.bgScene = n;
          next.setAttribute('aria-hidden', 'true');
          activeLayer.after(next);
          // Establish opacity 0 before triggering the transition.
          next.getBoundingClientRect();
          next.classList.add('is-visible');
        }
        copy.classList.add('is-out');
        await delay(125);
        applyScene(n);
        copy.classList.remove('is-out');
        await delay(next ? 415 : 230);
        if (next) {
          activeLayer.remove();
          next.classList.remove('incoming', 'is-visible');
          activeLayer = next;
        }
      }
    } finally {
      running = false;
    }
  }

  control.hidden = false;
  const sceneButtons = [...control.querySelectorAll('button')];
  sceneButtons.forEach((button, n) => {
    button.addEventListener('click', () => {
      requested = n;
      void showRequested();
    });
    button.addEventListener('keydown', event => {
      let next = n;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (n + 1) % scenes.length;
      else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (n + scenes.length - 1) % scenes.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = scenes.length - 1;
      else return;
      event.preventDefault();
      sceneButtons[next].focus();
      sceneButtons[next].click();
    });
  });
  window.addEventListener('load', () => images.forEach((_, i) => { void preload(i); }), { once: true });

  const bar = document.querySelector('.filters');
  const filters = [...bar.querySelectorAll('button')];
  const cards = [...document.querySelectorAll('[data-work]')];
  bar.hidden = false;
  function apply(filter) {
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
    cards.forEach(card => { card.hidden = filter !== 'all' && card.dataset.work !== filter; });
  }
  filters.forEach(button => button.addEventListener('click', () => apply(button.dataset.filter)));
  function revealTarget(hash) {
    const match = cards.find(card => '#' + card.id === hash);
    if (match?.hidden) apply('all');
  }
  document.addEventListener('click', event => {
    const target = event.target.closest('a[href^="#"]');
    if (target) revealTarget(target.getAttribute('href'));
  });
  window.addEventListener('hashchange', () => revealTarget(location.hash));

  const lift = document.querySelector('.lift-demo');
  if (lift) {
    const run = lift.querySelector('.lift-demo__run');
    const status = lift.querySelector('[role="status"]');
    const steps = [...lift.querySelectorAll('[data-lift-step]')];
    let playing = false;
    let staticRaised = false;
    function liftStage(stage) {
      lift.dataset.stage = stage;
      steps.forEach(step => {
        if (step.dataset.liftStep === stage) step.setAttribute('aria-current', 'step');
        else step.removeAttribute('aria-current');
      });
    }
    run.hidden = false;
    function setLiftLabel() {
      run.textContent = reduced.matches ? (staticRaised ? 'Скрыть зоны проверки' : 'Показать зоны проверки') : 'Показать осмотр';
    }
    setLiftLabel();
    run.addEventListener('click', async () => {
      if (playing) return;
      if (reduced.matches) {
        staticRaised = !staticRaised;
        liftStage(staticRaised ? 'inspect' : 'rest');
        setLiftLabel();
        status.textContent = staticRaised ? 'Выделены зоны осмотра: подвеска, тормоза и днище.' : 'Зоны осмотра скрыты.';
        return;
      }
      playing = true;
      run.setAttribute('aria-disabled', 'true');
      status.textContent = 'Начался показ осмотра.';
      liftStage('rise');
      try {
        await delay(980);
        if (!reduced.matches) {
          liftStage('inspect');
          await delay(1320);
        }
        if (!reduced.matches) {
          liftStage('down');
          await delay(980);
        }
      } finally {
        staticRaised = reduced.matches;
        liftStage(staticRaised ? 'inspect' : 'rest');
        playing = false;
        run.removeAttribute('aria-disabled');
        if (staticRaised) setLiftLabel();
        else run.textContent = 'Повторить осмотр';
        status.textContent = 'Показ завершён. Проверяют подвеску, тормоза и днище.';
      }
    });
    reduced.addEventListener?.('change', () => {
      if (playing) return;
      staticRaised = false;
      liftStage('rest');
      setLiftLabel();
    });
  }

  document.querySelectorAll('.branch-copy').forEach(button => {
    const branch = button.closest('article');
    const status = branch.querySelector('.branch-copy__status');
    const address = 'Самара, ' + branch.querySelector('h3').textContent.trim();
    const label = button.textContent;
    let reset;
    button.hidden = false;
    button.addEventListener('click', async () => {
      status.textContent = '';
      try {
        if (!navigator.clipboard?.writeText) throw new Error('clipboard unavailable');
        await navigator.clipboard.writeText(address);
        branch.querySelector('.branch-copy__manual')?.remove();
        button.textContent = 'Адрес скопирован';
        button.dataset.copied = '';
        status.textContent = 'Адрес скопирован: ' + address;
      } catch {
        if (!branch.querySelector('.branch-copy__manual')) {
          const manual = document.createElement('span');
          manual.className = 'branch-copy__manual';
          manual.textContent = address + ' · выделите, чтобы скопировать';
          status.after(manual);
        }
        status.textContent = 'Копирование недоступно. Адрес показан отдельно.';
      }
      clearTimeout(reset);
      reset = setTimeout(() => {
        button.textContent = label;
        delete button.dataset.copied;
      }, 2200);
    });
  });
})();
