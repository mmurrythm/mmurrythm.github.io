/* Shared site behaviour: the sole owner of navigation state and menu interaction. */
(() => {
  const normalizePath = path => {
    const normalized = path.replace(/\/index\.html$/, '/').replace(/\/$/, '') || '/';
    return normalized;
  };

  const init = () => {
    const header = document.querySelector('.site-header');
    const button = header?.querySelector('.menu-button');
    const nav = header?.querySelector('.nav-links');

    if (button && nav && button.dataset.initialized !== 'true') {
      button.dataset.initialized = 'true';
      const closeMenu = () => {
        nav.classList.remove('is-open');
        button.setAttribute('aria-expanded', 'false');
        button.textContent = 'MENU +';
      };

      button.addEventListener('click', () => {
        const open = button.getAttribute('aria-expanded') !== 'true';
        nav.classList.toggle('is-open', open);
        button.setAttribute('aria-expanded', String(open));
        button.textContent = open ? 'CLOSE −' : 'MENU +';
      });
      nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
      document.addEventListener('click', event => {
        if (!event.target.closest('.site-header')) closeMenu();
      });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && nav.classList.contains('is-open')) {
          closeMenu();
          button.focus();
        }
      });
      const desktop = window.matchMedia('(min-width: 761px)');
      desktop.addEventListener?.('change', event => { if (event.matches) closeMenu(); });
    }

    const currentPath = normalizePath(location.pathname);
    header?.querySelectorAll('.nav-links a').forEach(link => {
      const target = normalizePath(new URL(link.href, location.href).pathname);
      if (new URL(link.href, location.href).origin === location.origin && target === currentPath) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    const paletteSlider = document.querySelector('[data-palette-slider]');
    const paletteLabels = [...document.querySelectorAll('[data-palette-label]')];
    const paletteNames = {
      "off-white": "Off-white",
      "forest-night": "Forest Night",
      "electric-vermillion": "Electric Vermilion"
    };
    const orderFor = palette => palette === "forest-night"
      ? ["forest-night", "off-white", "electric-vermillion"]
      : ["off-white", "forest-night", "electric-vermillion"];
    const applyPalette = palette => {
      const selected = paletteNames[palette] ? palette : "off-white";
      const order = orderFor(selected);
      document.documentElement.dataset.palette = selected;
      document.documentElement.style.colorScheme = selected === "forest-night" ? "dark" : "light";
      if (paletteSlider) {
        paletteSlider.value = String(order.indexOf(selected));
        paletteSlider.setAttribute("aria-valuetext", paletteNames[selected]);
        paletteLabels.forEach((label, index) => {
          label.textContent = paletteNames[order[index]].toUpperCase();
        });
        paletteSlider.dataset.order = order.join(",");
        const colors = {"off-white":"#F7F6F0","forest-night":"#0A110E","electric-vermillion":"#FF4A2A"};
        const stops = `${colors[order[0]]} 0 33.333%,${colors[order[1]]} 33.333% 66.666%,${colors[order[2]]} 66.666% 100%`;
        paletteSlider.style.setProperty("--capsule-track", `linear-gradient(90deg,${stops})`);
      }
    };
    let savedPalette = null;
    try { savedPalette = localStorage.getItem("mmurrythm-palette"); } catch {}
    applyPalette(savedPalette || "off-white");
    if (paletteSlider && paletteSlider.dataset.initialized !== "true") {
      paletteSlider.dataset.initialized = "true";
      const setPalette = () => {
        const order = (paletteSlider.dataset.order || "off-white,forest-night,electric-vermillion").split(",");
        const palette = order[Number(paletteSlider.value)] || "off-white";
        applyPalette(palette);
        try { localStorage.setItem("mmurrythm-palette", palette); } catch {}
      };
      paletteSlider.addEventListener("input", setPalette);
      paletteSlider.addEventListener("change", setPalette);
      paletteSlider.addEventListener("keydown", event => {
        if (["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) {
          event.preventDefault();
          const current = Number(paletteSlider.value);
          paletteSlider.value = String(event.key === "Home" ? 0 : event.key === "End" ? 2 :
            Math.max(0, Math.min(2, current + (event.key === "ArrowRight" ? 1 : -1))));
          setPalette();
        }
      });
    }

    const currentYear = new Date().getFullYear();
    const year = document.getElementById('year');
    if (year) year.textContent = currentYear;
    document.querySelectorAll('.site-year').forEach(element => { element.textContent = currentYear; });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
  window.addEventListener('pageshow', init);
})();
