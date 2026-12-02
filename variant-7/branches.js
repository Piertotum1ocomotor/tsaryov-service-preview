(() => {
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
  function update() {
    const key = select.value;
    if (!photos.has(key) || !panels.has(key)) return;
    for (const [id, photo] of photos) photo.hidden = id !== key;
    for (const [id, panel] of panels) panel.hidden = id !== key;
  }
  update();
  picker.hidden = false;
  select.addEventListener('change', update);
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
