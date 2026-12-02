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


  const mediaLink = document.querySelector("[data-repair-media]");
  const viewer = document.querySelector("#repair-viewer");
  if (mediaLink && viewer && typeof viewer.showModal === "function") {
    const photo = viewer.querySelector("img");
    const video = viewer.querySelector("video");
    // Supply data-video-src only after a workshop clip is approved and available.
    function usePhoto() {
      video.hidden = true;
      photo.hidden = false;
      photo.src = mediaLink.href;
    }
    function approvedVideo() {
      if (!mediaLink.dataset.videoSrc) return null;
      try {
        const source = new URL(mediaLink.dataset.videoSrc, location.href);
        return source.origin === location.origin && /^https?:$/.test(source.protocol) ? source : null;
      } catch {
        return null;
      }
    }
    mediaLink.addEventListener("click", event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      viewer.showModal();
      const source = approvedVideo();
      if (source) {
        photo.hidden = true;
        video.hidden = false;
        video.src = source.href;
        video.play().catch(() => { /* Native controls remain available. */ });
      } else {
        usePhoto();
      }
    });
    video.addEventListener("error", () => {
      if (viewer.open && !video.hidden) usePhoto();
    });
    viewer.addEventListener("close", () => {
      video.pause();
      if (video.hasAttribute("src")) {
        video.removeAttribute("src");
        video.load();
      }
      if (document.activeElement === document.body) mediaLink.focus();
    });
    viewer.addEventListener("click", event => {
      if (event.target !== viewer) return;
      const box = viewer.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) viewer.close();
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
