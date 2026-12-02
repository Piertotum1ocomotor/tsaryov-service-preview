(() => {
  const aboutPhoto = document.querySelector('.about-photo');
  if (aboutPhoto && 'IntersectionObserver' in window &&
      window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      const img = aboutPhoto.querySelector('img');
      const play = () => {
        const bounds = aboutPhoto.getBoundingClientRect();
        if (bounds.bottom > 0 && bounds.top < window.innerHeight) aboutPhoto.classList.add('is-in-frame');
      };
      if (img && !img.complete) img.addEventListener('load', play, { once: true });
      else play();
    }, { threshold: .24 });
    observer.observe(aboutPhoto);
  }
  const section = document.getElementById('contacts');
  if (!section) return;
  const picker = section.querySelector('[data-branch-picker]');
  const select = section.querySelector('#branch-select');
  if (!picker || !select) return;
  const photos = new Map(
    Array.from(section.querySelectorAll('[data-branch-photo]'), item => [item.dataset.branchPhoto, item])
  );
  const panels = new Map(
    Array.from(section.querySelectorAll('[data-branch-info]'), item => [item.dataset.branchInfo, item])
  );
  const keys = Array.from(select.options, option => option.value);
  if (!keys.length || photos.size !== keys.length || panels.size !== keys.length ||
      !keys.every(key => photos.has(key) && panels.get(key)?.querySelector('[data-branch-call]'))) return;
  const purposes = Array.from(section.querySelectorAll('input[name="contact-purpose"]'));
  let lastBranch;
  function update() {
    const key = select.value;
    if (!photos.has(key) || !panels.has(key)) return;
    const branchChanged = lastBranch !== undefined && key !== lastBranch;
    for (const [id, photo] of photos) {
      photo.hidden = id !== key;
      if (branchChanged) photo.classList.toggle('is-new-facade', id === key);
    }
    lastBranch = key;
    const purpose = purposes.find(input => input.checked)?.value === 'parts' ? 'parts' : 'repair';
    for (const [id, panel] of panels) {
      panel.hidden = id !== key;
      for (const link of panel.querySelectorAll('[data-contact-mode]')) {
        link.classList.toggle('is-priority', link.dataset.contactMode === purpose);
      }
      const source = panel.querySelector('[data-contact-mode="' + purpose + '"]');
      const call = panel.querySelector('[data-branch-call]');
      const addr = panel.querySelector('h3')?.textContent.trim();
      if (source && call && addr) {
        const text = purpose === 'parts' ? 'Позвонить по запчастям' : 'Позвонить для записи';
        call.setAttribute('href', source.getAttribute('href'));
        call.setAttribute('aria-label', text + ': ' + addr);
        call.textContent = text;
      }
    }
  }
  update();
  picker.hidden = false;
  select.addEventListener('change', update);
  for (const input of purposes) input.addEventListener('change', update);
  for (const link of document.querySelectorAll('[data-pick-purpose="parts"]')) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const parts = purposes.find(input => input.value === 'parts');
      if (parts) {
        parts.checked = true;
        update();
      }
    });
  }
  window.addEventListener('pageshow', update);
  for (const link of document.querySelectorAll('[data-pick-branch]')) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const key = link.dataset.pickBranch;
      if (!keys.includes(key)) return;
      select.value = key;
      update();
    });
  }
})();
