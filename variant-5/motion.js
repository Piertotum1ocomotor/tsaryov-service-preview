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
