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
      /* Put one copy of the stroke behind the letters and short sections above
         them, creating an alternating over/under weave. */
      const text = document.createElement('span');
      text.className = 'hero-line-text';
      while (line2.firstChild) text.append(line2.firstChild);

      const makePen = (layer) => {
        const pen = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        pen.classList.add('hero-pen-stroke', layer);
        pen.setAttribute('viewBox', '0 0 1000 170');
        pen.setAttribute('preserveAspectRatio', 'none');
        pen.setAttribute('aria-hidden', 'true');
        pen.setAttribute('focusable', 'false');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.classList.add('hero-ink-path');
        path.setAttribute('pathLength', '1483');
        path.setAttribute('d', 'M -35,108 C 10,45 38,148 72,118 C 106,88 122,22 158,64 C 188,98 212,136 244,72 C 272,14 318,22 332,78 C 346,136 392,142 428,84 C 454,42 478,12 512,56 C 548,102 582,144 632,102 C 674,66 688,18 726,64 C 758,104 786,144 824,84 C 854,36 888,28 914,82 C 938,132 978,138 1025,92 C 1052,66 1055,112 1030,118');
        if (layer === 'hero-pen-over') {
          const mask = document.createElementNS('http://www.w3.org/2000/svg', 'mask');
          mask.setAttribute('id', 'hero-ink-over-mask');
          mask.setAttribute('maskUnits', 'userSpaceOnUse');
          mask.setAttribute('x', '0');
          mask.setAttribute('y', '0');
          mask.setAttribute('width', '1000');
          mask.setAttribute('height', '170');
          const base = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          base.setAttribute('width', '1000');
          base.setAttribute('height', '170');
          base.setAttribute('fill', 'white');
          mask.append(base);
          [[95,35],[275,35],[455,35],[650,35],[835,35]].forEach(([x,w]) => {
            const gap = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            gap.setAttribute('x', String(x));
            gap.setAttribute('y', '0');
            gap.setAttribute('width', String(w));
            gap.setAttribute('height', '170');
            gap.setAttribute('fill', 'black');
            mask.append(gap);
          });
          pen.append(mask);
          path.setAttribute('mask', 'url(#hero-ink-over-mask)');
        }
        pen.append(path);
        return pen;
      };

      line2.append(makePen('hero-pen-under'), text, makePen('hero-pen-over'));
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