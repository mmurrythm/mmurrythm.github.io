/* One shared headline animation across the editorial pages. */
(async () => {
  const page = location.pathname.split('/').pop() || 'index.html';
  try {
    const response = await fetch('/hero-config.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error('Headline configuration unavailable');
    const config = await response.json();
    const item = config[page];
    const heading = document.querySelector('main.container > .intro h1');
    if (!item || !heading) return;
    heading.classList.add('hero-title', 'hero-text-uniform');
    const lines = heading.querySelectorAll('.gradient, .gradient-text');
    if (lines[0]) lines[0].classList.add('hero-line-2');
    heading.closest('.intro')?.classList.add('hero-interactive');
    heading.setAttribute('data-text-motion', 'uniform-reveal');
  } catch (error) {
    console.warn('Headline animation skipped:', error);
  }
})();
