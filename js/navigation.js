/* Native navigation keeps each page's own styles, scripts and document lifecycle isolated. */
(() => {
  const mark = () => {
    const normalize = path => path === '/' || path === '/index.html' ? '/' : path;
    const current = normalize(location.pathname);
    document.querySelectorAll('.site-header .nav-links a').forEach(link => {
      const url = new URL(link.href, location.href);
      if (url.origin === location.origin && normalize(url.pathname) === current) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mark, { once: true });
  else mark();
  window.addEventListener('pageshow', mark);
})();
