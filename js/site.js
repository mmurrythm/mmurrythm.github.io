/* Shared site behaviour: the sole owner of navigation state and menu interaction. */
(() => {
  const normalizePath = path => {
    const normalized = path.replace(/\/index\.html$/, '/').replace(/\/$/, '') || '/';
    return normalized;
  };

  const init = () => {
    const header = document.querySelector('.site-header');
    const button = header?.querySelector('.menu-button');
    const nav = header?.querySelector('.nav-links');

    if (button && nav && button.dataset.initialized !== 'true') {
      button.dataset.initialized = 'true';
      const closeMenu = () => {
        nav.classList.remove('is-open');
        button.setAttribute('aria-expanded', 'false');
        button.textContent = 'MENU +';
      };

      button.addEventListener('click', () => {
        const open = button.getAttribute('aria-expanded') !== 'true';
        nav.classList.toggle('is-open', open);
        button.setAttribute('aria-expanded', String(open));
        button.textContent = open ? 'CLOSE −' : 'MENU +';
      });
      nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
      document.addEventListener('click', event => {
        if (!event.target.closest('.site-header')) closeMenu();
      });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && nav.classList.contains('is-open')) {
          closeMenu();
          button.focus();
        }
      });
      const desktop = window.matchMedia('(min-width: 761px)');
      desktop.addEventListener?.('change', event => { if (event.matches) closeMenu(); });
    }

    const currentPath = normalizePath(location.pathname);
    header?.querySelectorAll('.nav-links a').forEach(link => {
      const target = normalizePath(new URL(link.href, location.href).pathname);
      if (new URL(link.href, location.href).origin === location.origin && target === currentPath) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    const paletteSlider = document.querySelector('[data-palette-slider]');
    const applyMode = mode => {
      const dark = mode === "dark";
      document.documentElement.dataset.palette = dark ? "forest-night" : "off-white";
      document.documentElement.dataset.themeMode = dark ? "dark" : "light";
      document.documentElement.style.colorScheme = dark ? "dark" : "light";
      if (paletteSlider) {
        paletteSlider.value = dark ? "1" : "0";
        paletteSlider.setAttribute("aria-valuetext", dark ? "Dark mode" : "Light mode");
        paletteSlider.setAttribute("aria-label", "Toggle light and dark mode");
      }
    };
    let savedMode = null;
    try { savedMode = localStorage.getItem("mmurrythm-theme-mode"); } catch {}
    applyMode(savedMode === "dark" ? "dark" : "light");
    if (paletteSlider && paletteSlider.dataset.initialized !== "true") {
      paletteSlider.dataset.initialized = "true";
      const toggleMode = () => {
        const mode = Number(paletteSlider.value) === 1 ? "dark" : "light";
        applyMode(mode);
        try { localStorage.setItem("mmurrythm-theme-mode", mode); } catch {}
      };
      paletteSlider.addEventListener("input", toggleMode);
      paletteSlider.addEventListener("change", toggleMode);
      paletteSlider.addEventListener("keydown", event => {
        if (["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) {
          event.preventDefault();
          paletteSlider.value = event.key === "Home" || event.key === "ArrowLeft" ? "0" : "1";
          toggleMode();
        }
      });
    }

    const currentYear = new Date().getFullYear();
    const year = document.getElementById('year');
    if (year) year.textContent = currentYear;
    document.querySelectorAll('.site-year').forEach(element => { element.textContent = currentYear; });
  };


  /* Persistent-shell navigation: keep the live header/footer nodes and swap
     only the document content between them for same-origin page navigation. */
  const startPersistentNavigation = () => {
    if (window.__mmurrythmNavigationStarted) return;
    window.__mmurrythmNavigationStarted = true;

    const permanentStyles = /\/(?:typography-system|site-navigation|palette-system)\.css(?:\?|$)/;
    let activeRequest = null;
    let navigationId = 0;

    const isShellScript = (script, pageUrl) => {
      if (!script.src) return false;
      const path = new URL(script.getAttribute('src'), pageUrl).pathname;
      return path.endsWith('/js/components.js') || path.endsWith('/js/site.js');
    };

    const updateHead = async (parsed, pageUrl) => {
      let base = document.head.querySelector('base[data-pjax-base]');
      if (!base) { base = document.createElement('base'); base.dataset.pjaxBase = 'true'; document.head.prepend(base); }
      base.href = pageUrl.href;
      document.title = parsed.title || document.title;
      const nextDescription = parsed.querySelector('meta[name="description"]');
      let description = document.querySelector('meta[name="description"]');
      if (nextDescription) {
        if (!description) {
          description = document.createElement('meta');
          description.name = 'description';
          document.head.append(description);
        }
        description.content = nextDescription.content;
      }
      document.documentElement.lang = parsed.documentElement.lang || 'en';

      document.querySelectorAll('link[data-pjax-page-style],style[data-pjax-page-style]').forEach(node => node.remove());
      const styles = [...parsed.querySelectorAll('link[rel~="stylesheet"],style')];
      for (const source of styles) {
        if (source.matches('link[rel~="stylesheet"]')) {
          const href = new URL(source.getAttribute('href'), pageUrl).href;
          if (permanentStyles.test(new URL(href).pathname + new URL(href).search)) continue;
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = href;
          link.dataset.pjaxPageStyle = 'true';
          if (source.media) link.media = source.media;
          if (source.crossOrigin) link.crossOrigin = source.crossOrigin;
          document.head.append(link);
          await new Promise(resolve => {
            if (link.sheet) resolve();
            else { link.addEventListener('load', resolve, {once:true}); link.addEventListener('error', resolve, {once:true}); }
            setTimeout(resolve, 4500);
          });
        } else {
          const style = document.createElement('style');
          style.dataset.pjaxPageStyle = 'true';
          style.textContent = source.textContent;
          document.head.append(style);
        }
      }
    };

    const runPageScripts = async (parsed, pageUrl) => {
      const scripts = [...parsed.head.querySelectorAll('script'), ...parsed.body.querySelectorAll('script')].filter(script => {
        const type = (script.type || '').toLowerCase();
        const src = script.getAttribute('src') || '';
        return !isShellScript(script, pageUrl) &&
          !['application/ld+json','application/json'].includes(type) &&
          !/googletagmanager[.]com|google-analytics[.]com/i.test(src) &&
          !( !src && /gtag[ ]*[(]|dataLayer[ ]*=/.test(script.textContent) );
      });
      for (const source of scripts) {
        const script = document.createElement('script');
        for (const attr of source.attributes) {
          if (attr.name === 'src') continue;
          script.setAttribute(attr.name, attr.value);
        }
        if (source.src) {
          script.src = new URL(source.getAttribute('src'), pageUrl).href;
          await new Promise(resolve => {
            script.addEventListener('load', resolve, {once:true});
            script.addEventListener('error', resolve, {once:true});
            script.dataset.pjaxPageScript = 'true';
            document.body.append(script);
          });
        } else {
          script.textContent = source.type === 'module'
            ? source.textContent
            : '(function(){\n' + source.textContent + '\n}).call(window);';
          document.body.append(script);
          script.remove();
        }
      }
    };

    const renderDocument = async (parsed, url, id) => {
      const header = document.querySelector('.site-header');
      const footer = document.querySelector('.site-footer');
      if (!header || !footer) throw new Error('Persistent site shell is unavailable');

      await updateHead(parsed, url);
      if (id !== navigationId) return;

      window.dispatchEvent(new CustomEvent('mmurrythm:pagewillchange', {detail:{url:url.href}}));
      document.body.className = parsed.body.className;
      [...document.body.attributes].filter(attribute => attribute.name.startsWith('data-')).forEach(attribute => document.body.removeAttribute(attribute.name));
      [...parsed.body.attributes].filter(attribute => attribute.name.startsWith('data-')).forEach(attribute => document.body.setAttribute(attribute.name, attribute.value));
      document.querySelectorAll('body script').forEach(script => {
        if (!isShellScript(script, location.href)) script.remove();
      });
      let node = header.nextSibling;
      while (node && node !== footer) {
        const next = node.nextSibling;
        node.remove();
        node = next;
      }

      const incoming = [...parsed.body.childNodes].filter(child => {
        if (child.nodeType === Node.ELEMENT_NODE) {
          if (child.matches('[data-site-header],[data-site-footer],noscript,script,link[rel~="stylesheet"],style')) return false;
          if (child.matches('.site-header,.site-footer')) return false;
        }
        return true;
      });
      incoming.forEach(child => footer.parentNode.insertBefore(document.importNode(child, true), footer));

      await runPageScripts(parsed, url);
      if (id !== navigationId) return;
      history.scrollRestoration = 'manual';
      window.scrollTo(0,0);
      window.MMURRYTHM_INIT?.();
      window.dispatchEvent(new CustomEvent('mmurrythm:pagechange', {detail:{url:url.href}}));
    };

    const navigate = async (url, {replace=false,popstate=false}={}) => {
      const id = ++navigationId;
      activeRequest?.abort();
      activeRequest = new AbortController();
      try {
        const response = await fetch(url.href, {
          signal:activeRequest.signal,
          headers:{'X-Requested-With':'MMURRYTHM-Navigation'}
        });
        if (!response.ok || !/text\/html/i.test(response.headers.get('content-type') || '')) throw new Error('Page fetch failed');
        const html = await response.text();
        const parsed = new DOMParser().parseFromString(html, 'text/html');
        if (!parsed.querySelector('body')) throw new Error('Invalid page response');
        const refresh = parsed.querySelector('meta[http-equiv="refresh" i]');
        const refreshTarget = refresh?.content.match(/url[ ]*=[ ]*['\"]?([^'\"]+)['\"]?/i)?.[1];
        if (refreshTarget) { navigate(new URL(refreshTarget, url), {replace:true}); return; }
        await renderDocument(parsed, url, id);
        if (id !== navigationId) return;
        if (!popstate) {
          if (replace) history.replaceState({mmurrythm:true}, '', url.href);
          else history.pushState({mmurrythm:true}, '', url.href);
        }
        document.querySelectorAll('.site-header .nav-links a').forEach(link => {
          const target = new URL(link.href, location.href);
          if (target.origin === location.origin && target.pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '') === location.pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '')) link.setAttribute('aria-current','page');
          else link.removeAttribute('aria-current');
        });
      } catch (error) {
        if (error.name !== 'AbortError') location.href = url.href;
      }
    };

    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href]');
      if (!link || link.target || link.hasAttribute('download') || link.getAttribute('rel')?.includes('external')) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
      if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
      if (url.pathname.endsWith('.pdf') || url.pathname.endsWith('.zip')) return;
      event.preventDefault();
      navigate(url);
    });

    window.addEventListener('popstate', () => navigate(new URL(location.href), {popstate:true}));
    history.replaceState({mmurrythm:true}, '', location.href);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
  window.addEventListener('pageshow', init);
  window.MMURRYTHM_INIT = init;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startPersistentNavigation, {once:true});
  else startPersistentNavigation();
})();
