/* Render locally authored portfolio fragments.
   SECURITY CONTRACT: collection-data.js is trusted, repository-maintained HTML.
   Never populate these fields from forms, URLs, APIs, or other untrusted input. */
(() => {
  const collections = window.PortfolioCollections || {};

  function stripProjectStatus(root) {
    root.querySelectorAll?.('.projects .card, .projects article.card, [data-collection="projects"]').forEach(card => {
      card.querySelectorAll(
        '[class*="status" i], [id*="status" i], [data-status], [aria-label*="status" i], [title*="status" i]'
      ).forEach(node => node.remove());

      card.querySelectorAll('p, li, span, small, div').forEach(node => {
        const text = (node.textContent || '').trim();
        if (/^(?:project\s+)?status\s*:?\s*(?:.*)?$/i.test(text) ||
            /^(?:in progress|in development|under development|planned|complete|completed|active|archived)$/i.test(text) &&
            /status/i.test(node.className?.toString?.() || '')) {
          const wrapper = node.closest('.project-evidence, .stack-status, .project-status, .status') || node;
          wrapper.remove();
        }
      });

      card.querySelectorAll('.project-evidence').forEach(node => {
        if (!node.textContent.trim()) node.remove();
      });
    });
  }

  const render = () => {
    document.querySelectorAll('[data-collection]').forEach(container => {
      const entries = collections[container.dataset.collection];
      // Static HTML is the source of truth; retain rendering for dynamically inserted collections.
      if (container.children.length || !Array.isArray(entries) || container.dataset.rendered === 'true') return;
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
        appendTrustedMarkup(fragment, parts.filter(Boolean).join('\n'));
      });
      container.replaceChildren(fragment);
      container.dataset.rendered = 'true';
      stripProjectStatus(container);
    });
  };

  function appendTrustedMarkup(parent, markup) {
    if (typeof markup !== 'string' || !markup.trim()) return;
    const template = document.createElement('template');
    template.innerHTML = markup;
    template.content.querySelectorAll(
      '[class*="status" i], [id*="status" i], [data-status], [aria-label*="status" i], [title*="status" i]'
    ).forEach(node => node.remove());
    template.content.querySelectorAll('.project-evidence p').forEach(row => {
      const label = row.querySelector('strong');
      if (label && /^(?:project\s+)?(?:status|role)$/i.test(label.textContent.trim().replace(/:$/, ''))) row.remove();
    });
    template.content.querySelectorAll('.project-evidence').forEach(node => {
      if (!node.textContent.trim()) node.remove();
    });
    parent.append(template.content.cloneNode(true));
  }

  render();
  const observer = new MutationObserver(() => stripProjectStatus(document));
  observer.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('portfolio:pagechange', render);
})();
