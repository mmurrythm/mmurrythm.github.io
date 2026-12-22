/* Meaning-driven interactions for the three editorial page headlines. */
(async () => {
  const page = location.pathname.split('/').pop() || 'index.html';
  try {
    const response = await fetch('/hero-config.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error('Headline configuration unavailable');
    const config = await response.json();
    const item = config[page];
    const heading = document.querySelector('main.container > .intro h1');
    if (!item || !heading) return;

    const intro = heading.closest('.intro');
    const lines = heading.querySelectorAll('.gradient, .gradient-text');
    const line2 = lines[0];
    if (!line2) return;

    intro.classList.add('hero-interactive', `mode-${item.mode}`);
    heading.classList.add('hero-title');
    line2.classList.add('hero-line-2');
    line2.setAttribute('data-hero-line', '2');

    if (item.mode === 'highlight-build') {
      const firstText = [...heading.childNodes].find(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      if (firstText) {
        const firstLine = document.createElement('span');
        firstLine.className = 'hero-line-1';
        firstLine.textContent = firstText.textContent.trim();
        heading.replaceChild(firstLine, firstText);
      }
    }

    if (item.mode === 'draft-to-ink') {
      const pen = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      pen.classList.add('hero-pen-stroke');
      pen.setAttribute('viewBox', '0 0 600 90');
      pen.setAttribute('preserveAspectRatio', 'none');
      pen.setAttribute('aria-hidden', 'true');
      pen.setAttribute('focusable', 'false');

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.classList.add('hero-ink-path');
      path.setAttribute('pathLength', '780');
      path.setAttribute('d', 'M -10,58 C 45,32 90,72 150,48 C 215,24 270,66 340,42 C 405,22 470,64 535,44 C 570,34 590,52 615,48');
      pen.append(path);
      line2.append(pen);
      const reveal = () => intro.classList.add('is-revealed');
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
          if (entries.some(entry => entry.isIntersecting)) {
            reveal();
            observer.disconnect();
          }
        }, { threshold: 0.45 });
        observer.observe(intro);
      } else reveal();
    }

    if (item.mode === 'spotlight-path') {
      line2.addEventListener('pointermove', event => {
        const rect = line2.getBoundingClientRect();
        const x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
        line2.style.setProperty('--spot-x', `${x}%`);
      });
      line2.addEventListener('pointerleave', () => line2.style.setProperty('--spot-x', '50%'));
    }

    if (item.mode === 'highlight-build' && Array.isArray(item.statusTags) && item.statusTags.length) {
      const badge = document.createElement('span');
      badge.className = 'hero-status';
      badge.setAttribute('role', 'button');
      badge.setAttribute('tabindex', '0');
      badge.setAttribute('aria-label', 'Build status. Activate to cycle status');
      let index = 0;
      badge.textContent = item.statusTags[index];
      const advance = () => {
        index = (index + 1) % item.statusTags.length;
        badge.textContent = item.statusTags[index];
        badge.setAttribute('aria-label', `Build status ${item.statusTags[index]}. Activate to cycle status`);
      };
      badge.addEventListener('click', advance);
      badge.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          advance();
        }
      });
      line2.append(badge);
    }
  } catch (error) {
    console.warn('Headline interaction skipped:', error);
  }
})();