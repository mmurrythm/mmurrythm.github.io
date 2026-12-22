/* Render shared collections on native page loads. */
(() => {
  const collections = window.PortfolioCollections || {};
  const render = () => {
    document.querySelectorAll('[data-collection]').forEach(el => {
      const entries = collections[el.dataset.collection];
      if (!entries || el.dataset.rendered) return;
      el.innerHTML = entries.map(item => {
        if (typeof item === 'string') return item;
        if (item.template) return item.template;
        if (item.title && item.link) return '<article class="preview-card' + (item.image ? '' : ' preview-card-no-image') + '">' + [item.image, '<p class="project-meta">' + item.meta + '</p>', '<h3>' + item.title + '</h3>', item.link].filter(Boolean).join('\n') + '</article>';
        return [item.open, item.image, item.meta, item.head, item.heading,
          ...(item.paragraphs || []), item.tags, item.actions, item.footer,
          '</article>'].filter(Boolean).join('\n');
      }).join('\n');
      el.dataset.rendered = 'true';
    });
  };
  render();
  document.addEventListener('portfolio:pagechange', render);
})();
