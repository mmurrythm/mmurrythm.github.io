/* One canonical intro reveal for every editorial page. */
(() => {
  const init = () => {
    document.querySelectorAll('main.container > .intro h1').forEach(heading => {
      if (heading.dataset.uniformMotionReady === 'true') return;
      heading.dataset.uniformMotionReady = 'true';
      heading.classList.add('hero-title', 'hero-text-uniform');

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
      }

      heading.querySelectorAll('.hero-line-1, .hero-line-2').forEach(line => {
        line.classList.add('hero-line-enter');
      });
    });
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once:true });
  } else init();
})();
