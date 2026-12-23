/* Shared site shell: header, navigation and footer. */
(()=>{
  /* Remove decorative north-east arrows from link labels and give those links one quiet button treatment. */
  const normalizeArrowLinks = root => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) if (/[↗]/u.test(walker.currentNode.nodeValue)) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const link = node.parentElement?.closest('a');
      if (link && !link.closest('.site-header,.site-footer')) link.classList.add('soft-link-button');
      node.nodeValue = node.nodeValue.replace(/[↗]/gu, '').replace(/\s{2,}/g, ' ');
    });
  };
  normalizeArrowLinks(document.body);
  const arrowObserver = new MutationObserver(records => records.forEach(record => {
    record.addedNodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE && /[↗]/u.test(node.nodeValue)) {
        const link = node.parentElement?.closest('a');
        if (link && !link.closest('.site-header,.site-footer')) link.classList.add('soft-link-button');
        node.nodeValue = node.nodeValue.replace(/[↗]/gu, '').replace(/\s{2,}/g, ' ');
      } else if (node.nodeType === Node.ELEMENT_NODE) normalizeArrowLinks(node);
    });
  }));
  arrowObserver.observe(document.body, { childList:true, subtree:true });
  const headerNodes = [...document.querySelectorAll('.site-header,[data-site-header]')];
  const footerNodes = [...document.querySelectorAll('.site-footer,[data-site-footer]')];
  const header = headerNodes.shift() || (() => { const node=document.createElement('div'); document.body.prepend(node); return node; })();
  const footer = footerNodes.shift() || (() => { const node=document.createElement('div'); document.body.append(node); return node; })();
  headerNodes.forEach(node => node.remove());
  footerNodes.forEach(node => node.remove());
  if(header) header.outerHTML = "<header class=\"site-header\">\n    <div class=\"container navigation\">\n      <a class=\"brand\" href=\"https://mmurrythm.github.io/\" aria-label=\"MMURRYTHM. PERSONAL LABORATORY — Home\">\n        <img src=\"/assests/logo.png\" alt=\"MMURRYTHM logo\" width=\"264\" height=\"264\">\n        <span class=\"brand-name\">MMURRYTHM<span class=\"gradient-text\">.</span><small class=\"brand-subtitle\">PERSONAL LABORATORY</small></span>\n      </a>\n      <button class=\"menu-button\" type=\"button\" aria-expanded=\"false\" aria-controls=\"primary-navigation\">MENU +</button>\n      <nav class=\"nav-links\" id=\"primary-navigation\" aria-label=\"Main navigation\">\n        <a href=\"https://mmurrythm.github.io/\">HOME</a>\n        <a href=\"/projects.html\">PROJECTS</a>\n        <a href=\"/academics.html\">ACADEMICS</a>\n        <a href=\"/blogs.html\">BLOGS</a>\n              </nav>\n    <a class=\"psychedelic-portal-link\" href=\"mailto:marufbd24fb@gmail.com\" aria-label=\"Email Muhammed Maruf-Ur-Rashid\">\n        <span>CONTACT / COLLABORATE</span>\n      </a>\n    </div>\n  </header>";
  if(footer) footer.outerHTML = "<footer class=\"container site-footer\"><span>© <span id=\"year\"></span> MUHAMMED MARUF-UR-RASHID</span><nav class=\"footer-links\" aria-label=\"External profiles and institutions\"><a href=\"https://github.com/mmurrythm\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"GitHub\">GH</a><a href=\"https://codeforces.com/profile/mmurrythm\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"Codeforces\">CF</a><a href=\"https://www.researchgate.net/profile/Muhammed-Maruf-Ur-Rashid\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"ResearchGate\">RG</a><a href=\"https://orcid.org/0009-0000-2438-780X\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"ORCID\">iD</a><a href=\"https://facebook.com/mmurrythm\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"Facebook\">f</a><a href=\"https://www.instagram.com/maruf_urrashid/\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"Instagram\">◎</a><a href=\"https://buet.ac.bd/\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"BUET\">BUET</a><a href=\"https://cse.buet.ac.bd/\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"BUET CSE\">CSE</a><a href=\"https://ccpc.edu.bd/\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"Chattogram Cantonment Public College\">CCPC</a></nav><div class=\"footer-palette\"><label class=\"sr-only\" for=\"site-palette-slider\">Colour palette</label><input class=\"palette-capsule\" id=\"site-palette-slider\" type=\"range\" min=\"0\" max=\"2\" step=\"1\" value=\"0\" data-palette-slider aria-label=\"Choose colour palette\" aria-valuetext=\"Off-white\"><div class=\"palette-capsule-labels\" aria-hidden=\"true\"><span data-palette-label=\"0\">OFF-WHITE</span><span data-palette-label=\"1\">FOREST NIGHT</span><span data-palette-label=\"2\">ELECTRIC VERMILION</span></div></div></footer>";;
})();
