(() => {
  "use strict";
  const menu = document.querySelector(".studio-menu");
  if (menu) {
    menu.addEventListener("click", ev => {
      if (ev.target.closest("nav a")) menu.open = false;
    });
    menu.addEventListener("keydown", ev => {
      if (ev.key === "Escape" && menu.open) {
        menu.open = false;
        menu.querySelector("summary").focus();
      }
    });
  }


  const rail = document.querySelector(".scene-index");
  const track = document.querySelector(".scenes");
  if (rail && track) {
    const tabs = [...rail.querySelectorAll("a")];
    const scenes = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
    if (scenes.every(Boolean)) {
      let active = -1;
      rail.setAttribute("role", "tablist");
      tabs.forEach((tab, index) => {
        tab.id = "chapter-" + (index + 1);
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-controls", scenes[index].id);
        scenes[index].setAttribute("role", "tabpanel");
        scenes[index].setAttribute("aria-labelledby", tab.id);
      });
      track.dataset.chapters = "";

      function select(index, animate = true) {
        if (index < 0 || active === index) return;
        active = index;
        tabs.forEach((tab, i) => {
          tab.setAttribute("aria-selected", String(i === index));
          tab.tabIndex = i === index ? 0 : -1;
          const scene = scenes[i];
          scene.classList.remove("chapter-in");
          scene.hidden = i !== index;
        });
        if (animate) scenes[index].classList.add("chapter-in");
      }
      function update(index, focus = false) {
        select(index);
        if (location.hash !== tabs[index].hash) history.replaceState(null, "", tabs[index].hash);
        if (focus) tabs[index].focus();
      }
      const fromHash = () => tabs.findIndex(tab => tab.hash === location.hash);
      const initial = fromHash();
      select(initial < 0 ? 0 : initial, false);
      if(initial >= 0) requestAnimationFrame(() => scenes[initial].scrollIntoView({block:"start",behavior:"instant"}));
      tabs.forEach((tab, i) => {
        tab.addEventListener("click", event => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
          event.preventDefault();
          update(i);
        });
        tab.addEventListener("keydown", event => {
          const key = event.key;
          const next = key === "Home" ? 0 : key === "End" ? tabs.length-1 : key === "ArrowRight" ? (i+1)%tabs.length : key === "ArrowLeft" ? (i+tabs.length-1)%tabs.length : key === " " ? i : -1;
          if(next < 0) return;
          event.preventDefault();
          update(next, true);
        });
      });
      addEventListener("hashchange", () => {
        const index = fromHash();
        if(index >= 0) {
          select(index);
          scenes[index].scrollIntoView({block:"start"});
        }
      });
      let start;
      track.addEventListener("touchstart", event => {
        start = event.touches.length === 1 && event.target.closest(".scene-media") ? event.touches[0] : null;
      }, {passive:true});
      track.addEventListener("touchcancel", () => { start = null; }, {passive:true});
      track.addEventListener("touchend", event => {
        const end = event.changedTouches[0];
        if (!start || !end) return;
        const dx=end.clientX-start.clientX, dy=end.clientY-start.clientY;
        start=null;
        if(Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy)*1.5) {
          update((active + (dx<0 ? 1 : tabs.length-1)) % tabs.length);
        }
      }, {passive:true});
    }
  }

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("motion");
  const reveal = new IntersectionObserver((entries, observer) => {
    entries.forEach(({target, isIntersecting}) => {
      if (!isIntersecting) return;
      target.classList.add("is-in");
      observer.unobserve(target);
    });
  }, {threshold: 0.1});
  document.querySelectorAll("[data-reveal]").forEach(el => reveal.observe(el));

  const hero = document.querySelector(".hero");
  const scenes = new Set();
  let heroVisible = true;
  let frame = 0;
  const active = new IntersectionObserver(entries => {
    entries.forEach(({target, isIntersecting}) => {
      if (target === hero) heroVisible = isIntersecting;
      else if (isIntersecting) scenes.add(target);
      else scenes.delete(target);
    });
    queue();
  });
  active.observe(hero);
  document.querySelectorAll("[data-parallax]").forEach(el => active.observe(el));

  function queue() {
    if (!frame && !reduced.matches) frame = requestAnimationFrame(paint);
  }
  function paint() {
    frame = 0;
    const viewport = window.innerHeight;
    if (heroVisible) {
      const box = hero.getBoundingClientRect();
      const amount = Math.max(0, Math.min(1, -box.top / box.height));
      hero.style.setProperty("--hero-offset", (amount * 45).toFixed(1) + "px");
      hero.style.setProperty("--hero-scale", (1 + amount * 0.08).toFixed(3));
    }
    scenes.forEach(el => {
      const box = el.getBoundingClientRect();
      const progress = 1 - (box.top + box.height / 2) / viewport;
      const bounded = Math.max(-0.5, Math.min(0.5, progress - 0.5));
      el.style.setProperty("--offset", (bounded * Math.min(34, box.height * 0.11)).toFixed(1) + "px");
    });
  }
  addEventListener("scroll", queue, {passive:true});
  addEventListener("resize", queue, {passive:true});
  reduced.addEventListener("change", () => {
    if (!reduced.matches) return;
    document.documentElement.classList.remove("motion");
    reveal.disconnect();
    active.disconnect();
    scenes.forEach(el => el.style.removeProperty("--offset"));
    hero.style.removeProperty("--hero-offset");
    hero.style.removeProperty("--hero-scale");
  });
  queue();
})();
