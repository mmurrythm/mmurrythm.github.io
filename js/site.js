/* MMURRYTHM shared site behaviour. Keep navigation logic in one place. */
(() => {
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
      window.matchMedia('(min-width: 761px)').addEventListener('change', event => {
        if (event.matches) closeMenu();
      });
    }

    const normalizePath = path => path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
    const currentPath = normalizePath(location.pathname || '/');
    header?.querySelectorAll('.nav-links a').forEach(link => {
      const target = normalizePath(new URL(link.href, location.href).pathname);
      if (target === currentPath) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();

/* Shared two-line title typing: identical cadence on both lines and every page. */
(() => {
  const typeTitle = () => {
    const heading = document.querySelector('main .intro h1, main .hero h1');
    if (!heading || heading.dataset.typingReady) return;
    const second = heading.querySelector('.gradient, .gradient-text');
    if (!second || !heading.querySelector('br')) return;
    const first = heading.firstChild;
    if (!first || first.nodeType !== Node.TEXT_NODE) return;
    heading.dataset.typingReady = 'true';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const firstText = first.textContent, secondText = second.textContent;
    heading.setAttribute('aria-label', (firstText.trim() + ' ' + secondText.trim()));
    heading.setAttribute('aria-live', 'off');
    const cursor = document.createElement('span');
    cursor.className = 'typing-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.textContent = '▋';
    heading.append(cursor);
    first.textContent = '';
    second.textContent = '';
    const characters = [...firstText, ...secondText];
    let i = 0;
    const tick = () => {
      if (!heading.isConnected) return;
      if (i < characters.length) {
        if (i < [...firstText].length) first.textContent += characters[i];
        else second.textContent += characters[i];
        i++;
        setTimeout(tick, 48);
      } else cursor.classList.add('typing-cursor-done');
    };
    setTimeout(tick, 280);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', typeTitle, {once:true});
  else typeTitle();
  document.addEventListener('portfolio:pagechange', typeTitle);
})();
