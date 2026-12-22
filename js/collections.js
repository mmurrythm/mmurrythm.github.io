/* Render locally authored portfolio fragments.
   SECURITY CONTRACT: collection-data.js is trusted, repository-maintained HTML.
   Never populate these fields from forms, URLs, APIs, or other untrusted input.
   If content becomes remote/user-authored, replace this renderer with DOM-node
   construction and textContent for all text fields. */
(() => {
  const collections = window.PortfolioCollections || {};

  const render = () => {
    document.querySelectorAll('[data-collection]').forEach(container => {
      const entries = collections[container.dataset.collection];
      if (!Array.isArray(entries) || container.dataset.rendered === 'true') return;

      const fragment = document.createDocumentFragment();
      entries.forEach(item => {
        if (typeof item === 'string') {
          appendTrustedMarkup(fragment, item);
          return;
        }
        if (!item || typeof item !== 'object') return;
        if (typeof item.template === 'string') {
          appendTrustedMarkup(fragment, item.template);
          return;
        }
        const parts = item.title && item.link
          ? ['<article class="preview-card' + (item.image ? '' : ' preview-card-no-image') + '">', item.image, '<p class="project-meta">' + (item.meta || '') + '</p>', '<h3>' + item.title + '</h3>', item.link, '</article>']
          : [item.open, item.image, item.meta, item.head, item.heading, ...(item.paragraphs || []), item.tags, item.actions, item.footer, '</article>'];
          : [item.open, item.image, item.meta, item.head, item.heading, ...(item.paragraphs || []), item.tags, item.footer, item.actions, '</article>'];
        appendTrustedMarkup(fragment, parts.filter(Boolean).join('\n'));
      });

      container.replaceChildren(fragment);
      container.dataset.rendered = 'true';
    });
  };

  function appendTrustedMarkup(parent, markup) {
    if (typeof markup !== 'string' || !markup.trim()) return;
    const template = document.createElement('template');
    template.innerHTML = markup;

    // Ignore legacy Status rows in project evidence.
    template.content.querySelectorAll('.project-evidence p').forEach(row => {
      const label = row.querySelector('strong');
      if (label && label.textContent.trim().replace(/:$/, '').toLowerCase() === 'status') row.remove();
    // Never render legacy Status rows in project evidence, even if stale
    // collection data is served from a browser cache.
    template.content.querySelectorAll('.project-evidence p').forEach(row => {
      const label = row.querySelector('strong');
      if (label && label.textContent.trim().replace(/:$/, '').toLowerCase() === 'status') {
        row.remove();
      }
    });

    parent.append(template.content.cloneNode(true));
  }

  render();
  document.addEventListener('portfolio:pagechange', render);
})();
