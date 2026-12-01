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
    ['Запчасти', 'для автомобиля', 'Подбор по VIN', 'Телефоны запчастей', '#branches', 'Как подобрать', '#parts'],
  ];
  control.hidden = false;
  const sceneButtons = [...control.querySelectorAll('button')];
  sceneButtons.forEach((button, n) => button.addEventListener('click', () => {
    const [first, second, kicker, action, href, extra, extraHref] = scenes[n];
    hero.dataset.scene = n;
    heading.replaceChildren(first, document.createElement('br'), second);
    eyebrow.textContent = kicker;
    mainButton.textContent = action;
    mainButton.href = href;
    secondaryButton.textContent = extra;
    secondaryButton.href = extraHref;
    sceneButtons.forEach((item, i) => item.setAttribute('aria-pressed', String(n === i)));
  }));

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
})();
