const tabList = document.querySelector(".service-tabs");
const servicesContent = document.querySelector(".services-content");
const tabs = [...tabList.querySelectorAll("button")];
const panels = tabs.map((tab) => document.getElementById(tab.dataset.panel));

const artwork = document.querySelector(".services-art");
const photos = [
  "assets/interior.webp",
  "../variant-3/assets/maintenance.webp",
  "../variant-3/assets/repair.webp",
  "../variant-1/assets/engine.webp",
];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let currentPhoto = artwork?.querySelector("img");
let fadeAnimation;
let photoRequest = 0;
let activeTab = -1;

async function changePhoto(index, animate) {
  if (!currentPhoto) return;
  const request = ++photoRequest;
  const incoming = document.createElement("img");
  incoming.alt = "";
  incoming.decoding = "async";
  incoming.src = photos[index];
  try {
    if (incoming.decode) await incoming.decode();
    else await new Promise((resolve, reject) => {
      if (incoming.complete) return incoming.naturalWidth ? resolve() : reject();
      incoming.addEventListener("load", resolve, { once: true });
      incoming.addEventListener("error", reject, { once: true });
    });
  } catch { return; }
  if (request !== photoRequest) return;

  // If a previous fade is still running, settle on the last image before starting another.
  fadeAnimation?.cancel();
  const outgoing = currentPhoto;
  artwork.classList.add("services-art--layered");
  artwork.append(incoming);
  currentPhoto = incoming;

  if (!animate || reducedMotion.matches || !incoming.animate) {
    outgoing.remove();
    return;
  }

  const motion = incoming.animate(
    [{ opacity: 0 }, { opacity: 1 }],
    { duration: 340, easing: "ease-out" },
  );
  fadeAnimation = motion;
  motion.finished.catch(() => {}).finally(() => outgoing.remove());
}

reducedMotion.addEventListener?.("change", (event) => {
  if (event.matches) fadeAnimation?.cancel();
});

function selectService(selectedIndex, moveFocus = false) {
  tabs.forEach((tab, index) => {
    const selected = index === selectedIndex;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[index].hidden = !selected;
  });

  if (selectedIndex !== activeTab) {
    if (activeTab !== -1) changePhoto(selectedIndex, true);
    activeTab = selectedIndex;
  }
  if (moveFocus) tabs[selectedIndex].focus();
}

tabList.setAttribute("role", "tablist");
tabList.setAttribute("aria-label", "Категории услуг");

tabs.forEach((tab, index) => {
  const panel = panels[index];
  tab.setAttribute("role", "tab");
  tab.setAttribute("aria-controls", panel.id);
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", tab.id);
  panel.tabIndex = 0;

  tab.addEventListener("click", () => selectService(index));
  tab.addEventListener("keydown", (event) => {
    let nextIndex;
    switch (event.key) {
      case "ArrowRight": nextIndex = (index + 1) % tabs.length; break;
      case "ArrowLeft": nextIndex = (index - 1 + tabs.length) % tabs.length; break;
      case "Home": nextIndex = 0; break;
      case "End": nextIndex = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    selectService(nextIndex, true);
  });
});

selectService(0);
servicesContent.classList.add("enhanced");
tabList.hidden = false;

function openLinkedService(id) {
  const index = panels.findIndex(panel => panel.id === id);
  if (index < 0) return false;
  selectService(index);
  return true;
}
window.addEventListener("hashchange", () => openLinkedService(location.hash.slice(1)));
if (location.hash) openLinkedService(location.hash.slice(1));
document.querySelectorAll("[data-match-service]").forEach(link => {
  link.addEventListener("click", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (openLinkedService(link.hash.slice(1))) {
      // Focus the selected category after its panel becomes visible, then let the
      // native fragment navigation scroll to it and preserve Back/Forward.
      tabs.find(tab => '#' + tab.dataset.panel === link.hash)?.focus({ preventScroll: true });
    }
  });
});
