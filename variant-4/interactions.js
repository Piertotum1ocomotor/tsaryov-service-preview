const mobileMenu = document.querySelector(".mobile-menu");

mobileMenu.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (link) mobileMenu.open = false;
});

mobileMenu.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileMenu.open) {
    mobileMenu.open = false;
    mobileMenu.querySelector("summary").focus();
  }
});

document.addEventListener("click", (event) => {
  if (mobileMenu.open && !mobileMenu.contains(event.target)) {
    mobileMenu.open = false;
  }
});

const tabList = document.querySelector(".service-tabs");
const tabs = [...tabList.querySelectorAll("button")];
const panels = tabs.map((tab) => document.getElementById(tab.dataset.panel));
const compactCatalog = window.matchMedia("(max-width: 47.5rem)");

let shownService = -1;
const serviceMotion = matchMedia("(prefers-reduced-motion: reduce)");

function selectService(selectedIndex, moveFocus = false) {
  tabs.forEach((tab, index) => {
    const selected = index === selectedIndex;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[index].hidden = !selected;
  });

  if (shownService !== -1 && shownService !== selectedIndex && !serviceMotion.matches) {
    panels[selectedIndex].animate?.([{ opacity:.55, transform:"translateY(4px)" }, { opacity:1, transform:"none" }], { duration:240, easing:"ease-out" });
  }
  shownService = selectedIndex;
  if (moveFocus) tabs[selectedIndex].focus();
}

tabList.setAttribute("role", "tablist");
tabList.setAttribute("aria-label", "Категории услуг");

function updateTabOrientation() {
  tabList.setAttribute("aria-orientation", compactCatalog.matches ? "horizontal" : "vertical");
}

compactCatalog.addEventListener("change", updateTabOrientation);
updateTabOrientation();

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
      case "ArrowRight":
      case "ArrowDown":
        nextIndex = (index + 1) % tabs.length;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        nextIndex = (index - 1 + tabs.length) % tabs.length;
        break;
      case "Home": nextIndex = 0; break;
      case "End": nextIndex = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    selectService(nextIndex, true);
  });
});

selectService(0);
tabList.hidden = false;

if (navigator.clipboard?.writeText) {
  document.querySelectorAll(".branch-copy-address").forEach(button => {
    const address = button.previousElementSibling.textContent.trim();
    const status = button.nextElementSibling;
    button.hidden = false;
    let reset;
    button.addEventListener("click", async () => {
      clearTimeout(reset);
      status.textContent = "";
      try {
        await navigator.clipboard.writeText(`Самара, ${address}`);
        status.textContent = "Адрес скопирован";
      } catch {
        status.textContent = "Не удалось скопировать адрес";
      }
      reset = setTimeout(() => { status.textContent = ""; }, 3600);
    });
  });
}
