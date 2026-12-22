/* Canonical reveal plus each editorial page's original, page-specific headline motion. */
(async () => {
  const page = location.pathname.split('/').pop() || 'index.html';
  try {
    const response = await fetch('/hero-config.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error('Headline configuration unavailable');
    const config = await response.json();
    const item = config[page];
    const heading = document.querySelector('main.container > .intro h1');
    if (!item || !heading) return;

    heading.classList.add('hero-title', 'hero-text-uniform', `mode-${item.mode}`);
    heading.closest('.intro')?.classList.add('hero-interactive');

    // Wrap both visual lines without discarding existing inline markup/classes.
    const breakNode = [...heading.childNodes].find(node =>
      node.nodeType === Node.ELEMENT_NODE && node.tagName === 'BR'
    );
    if (breakNode) {
      const first = document.createElement('span');
      first.className = 'hero-line-1';
      while (heading.firstChild && heading.firstChild !== breakNode) first.append(heading.firstChild);
      heading.insertBefore(first, breakNode);
      breakNode.remove();

      const second = document.createElement('span');
      second.className = 'hero-line-2';
      while (heading.firstChild) second.append(heading.firstChild);
      heading.append(second);
    } else {
      const gradient = heading.querySelector('.gradient, .gradient-text');
      if (gradient) gradient.classList.add('hero-line-2');
    }

    const line1 = heading.querySelector('.hero-line-1');
    const line2 = heading.querySelector('.hero-line-2');
    if (line1) line1.classList.add('hero-line-enter');
    if (line2) line2.classList.add('hero-line-enter');

    if (item.mode === 'draft-to-ink' && line2) {
      line2.classList.add('hero-write-line');
      line2.setAttribute('data-cursor', item.cursor ? 'true' : 'false');
    } else if (item.mode === 'spotlight-path' && line2) {
      line2.classList.add('hero-spotlight-line');
    } else if (item.mode === 'highlight-build' && line2) {
      line2.classList.add('hero-marker-line');
    }

    heading.setAttribute('data-text-motion', item.mode);
  } catch (error) {
    console.warn('Headline animation skipped:', error);
  }
})();
