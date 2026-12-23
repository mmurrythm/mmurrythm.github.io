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
    const applyMode = mode => {
      const dark = mode === "dark";
      document.documentElement.dataset.palette = dark ? "forest-night" : "off-white";
      document.documentElement.dataset.themeMode = dark ? "dark" : "light";
      document.documentElement.style.colorScheme = dark ? "dark" : "light";
      if (paletteSlider) {
        paletteSlider.value = dark ? "1" : "0";
        paletteSlider.setAttribute("aria-valuetext", dark ? "Dark mode" : "Light mode");
        paletteSlider.setAttribute("aria-label", "Toggle light and dark mode");
      }
    };
    let savedMode = null;
    try { savedMode = localStorage.getItem("mmurrythm-theme-mode"); } catch {}
    applyMode(savedMode === "dark" ? "dark" : "light");
    if (paletteSlider && paletteSlider.dataset.initialized !== "true") {
      paletteSlider.dataset.initialized = "true";
      const toggleMode = () => {
        const mode = Number(paletteSlider.value) === 1 ? "dark" : "light";
        applyMode(mode);
        try { localStorage.setItem("mmurrythm-theme-mode", mode); } catch {}
      };
      paletteSlider.addEventListener("input", toggleMode);
      paletteSlider.addEventListener("change", toggleMode);
      paletteSlider.addEventListener("keydown", event => {
        if (["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) {
          event.preventDefault();
          paletteSlider.value = event.key === "Home" || event.key === "ArrowLeft" ? "0" : "1";
          toggleMode();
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
