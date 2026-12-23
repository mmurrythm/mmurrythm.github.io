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
    const applyPalette = mode => {
      const dark = mode === 'dark';
      document.documentElement.dataset.palette = dark ? 'dark' : 'light';
      document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
      if (paletteSlider) {
        paletteSlider.value = dark ? '1' : '0';
        paletteSlider.setAttribute('aria-valuetext', dark
          ? 'Dark theme'
          : 'Light theme');
      }
    };
    let savedPalette = null;
    try { savedPalette = localStorage.getItem('mmurrythm-palette'); } catch {}
    applyPalette(savedPalette === 'dark' ? 'dark' : 'light');
    if (paletteSlider && paletteSlider.dataset.initialized !== 'true') {
      paletteSlider.dataset.initialized = 'true';
      const setPalette = () => {
        const mode = Number(paletteSlider.value) === 1 ? 'dark' : 'light';
        applyPalette(mode);
        try { localStorage.setItem('mmurrythm-palette', mode); } catch {}
      };
      paletteSlider.addEventListener('input', setPalette);
      paletteSlider.addEventListener('change', setPalette);
      paletteSlider.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
          event.preventDefault();
          paletteSlider.value = event.key === 'ArrowLeft' || event.key === 'Home' ? '0' : '1';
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
