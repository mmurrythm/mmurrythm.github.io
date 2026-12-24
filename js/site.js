/* Shared site behaviour: the sole owner of navigation state and menu interaction. */
(() => {
  /* Google Tag Manager: load once for the persistent site shell and all PJAX pages. */
  if (!window.__mmurrythmGtmLoaded) {
    window.__mmurrythmGtmLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    const gtmScript = document.createElement('script');
    gtmScript.async = true;
    gtmScript.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-TZPDQ2DT';
    document.head.appendChild(gtmScript);
  }

  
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
    const navSectionFor = path => {
      const p = normalizePath(path);
      if (p === '/' || p === '/index.html') return 'home';
      if (p === '/projects.html' || p.startsWith('/projects/')) return 'projects';
      if (p === '/blogs.html' || p === '/blog.html' || p.startsWith('/blogs/') || p.startsWith('/blog/')) return 'blogs';
      if (p === '/academics.html' || p.startsWith('/academics/')) return 'academics';
      return p;
    };
    const activeSection = navSectionFor(currentPath);
    header?.querySelectorAll('.nav-links a').forEach(link => {
      const targetUrl = new URL(link.href, location.href);
      const target = normalizePath(targetUrl.pathname);
      if (targetUrl.origin === location.origin && navSectionFor(target) === activeSection) {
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
      const base = document.head.querySelector('base[data-pjax-base]') || (() => {
        const node = document.createElement('base');
        node.dataset.pjaxBase = 'true';
        document.head.prepend(node);
        return node;
      })();
      base.href = pageUrl.href;

      const nextTitle = parsed.title || document.title;
      const nextDescription = parsed.querySelector('meta[name="description"]')?.content;
      const nextLang = parsed.documentElement.lang || 'en';
      const staged = [];

      /* Stage all destination styles concurrently; never serialize network waits. */
      const stylesheetLoads = [];
      for (const source of [...parsed.querySelectorAll('link[rel~="stylesheet"],style')]) {
        if (source.matches('link[rel~="stylesheet"]')) {
          const href = new URL(source.getAttribute('href'), pageUrl).href;
          const parsedHref = new URL(href);
          if (permanentStyles.test(parsedHref.pathname + parsedHref.search)) continue;
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = href;
          link.media = 'not all';
          link.dataset.pjaxNextStyle = 'true';
          if (source.media) link.dataset.originalMedia = source.media;
          if (source.crossOrigin) link.crossOrigin = source.crossOrigin;
          if (source.integrity) link.integrity = source.integrity;
          const loaded = new Promise(resolve => {
            if (link.sheet) return resolve();
            let timeout;
            const finish = () => { clearTimeout(timeout); resolve(); };
            link.addEventListener('load', finish, {once:true});
            link.addEventListener('error', finish, {once:true});
            /* A single bounded fallback prevents a stalled request freezing navigation. */
            timeout = setTimeout(finish, 2500);
          });
          document.head.append(link);
          staged.push(link);
          stylesheetLoads.push(loaded);
        } else {
          const style = document.createElement('style');
          style.dataset.pjaxNextStyle = 'true';
          style.textContent = source.textContent;
          document.head.append(style);
          staged.push(style);
        }
      }
      await Promise.all(stylesheetLoads);

      return () => {
        document.title = nextTitle;
        if (nextDescription !== undefined) {
          let description = document.querySelector('meta[name="description"]');
          if (!description) {
            description = document.createElement('meta');
            description.name = 'description';
            document.head.append(description);
          }
          description.content = nextDescription;
        }
        document.documentElement.lang = nextLang;
        staged.forEach(node => {
          if (node.tagName === 'LINK') node.media = node.dataset.originalMedia || 'all';
          delete node.dataset.pjaxNextStyle;
        });
        document.querySelectorAll('link[data-pjax-page-style],style[data-pjax-page-style]').forEach(node => node.remove());
        staged.forEach(node => { node.dataset.pjaxPageStyle = 'true'; });
      };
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

      const commitHead = await updateHead(parsed, url);
      if (id !== navigationId) {
        document.querySelectorAll('[data-pjax-next-style]').forEach(node => node.remove());
        return;
      }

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
      commitHead();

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
          const section = path => {
            const p = normalizePath(path);
            if (p === '/' || p === '/index.html') return 'home';
            if (p === '/projects.html' || p.startsWith('/projects/')) return 'projects';
            if (p === '/blogs.html' || p === '/blog.html' || p.startsWith('/blogs/') || p.startsWith('/blog/')) return 'blogs';
            if (p === '/academics.html' || p.startsWith('/academics/')) return 'academics';
            return p;
          };
          if (target.origin === location.origin && section(target.pathname) === section(location.pathname)) link.setAttribute('aria-current','page');
          else link.removeAttribute('aria-current');
        });
      } catch (error) {
        if (error.name !== 'AbortError') location.href = url.href;
      }
    };

    document.addEventListener('click', event => {
      /* Standalone WebGL experiments opt out: their renderer lifecycle and page-owned CSS require a full document navigation. */
      if (document.body.hasAttribute('data-pjax-off')) return;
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
