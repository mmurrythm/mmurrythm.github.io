/* Persistent navigation for the four primary pages. */
(()=>{
 const paths=new Map([['/','index'],['/index.html','index'],['/projects.html','projects'],['/academics.html','academics'],['/blogs.html','blogs']]);
 const page=u=>u.origin===location.origin?paths.get(u.pathname):null;
 const header=document.querySelector('.site-header');
 if(!header||!document.querySelector('main#main')||!page(new URL(location.href)))return;
 const start=document.createComment('page art start'),end=document.createComment('page art end');
 document.body.prepend(start);header.before(end);
 const cache=new Map();let serial=0,active=location.href;
 const metadata='meta[name="description"],meta[property^="og:"],meta[name^="twitter:"],meta[property^="twitter:"],link[rel="canonical"],link[rel="alternate"][hreflang],script[type="application/ld+json"]';
 const fetchPage=name=>{
  if(!cache.has(name))cache.set(name,fetch(name==='index'?'/':'/'+name+'.html').then(r=>{if(!r.ok)throw Error('Page unavailable');return r.text()}).then(html=>new DOMParser().parseFromString(html,'text/html')).catch(e=>{cache.delete(name);throw e}));
  return cache.get(name);
 };
 const mark=url=>{
  header.querySelectorAll('.nav-links a').forEach(a=>{if(page(new URL(a.href))===page(url))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  const b=header.querySelector('.menu-button'),n=header.querySelector('.nav-links');
  if(b&&n){n.classList.remove('is-open');b.setAttribute('aria-expanded','false');b.textContent='MENU +'}
 };
 async function navigate(url,mode){
  const id=++serial;
  try{
   const d=await fetchPage(page(url));if(id!==serial)return;
   const next=d.querySelector('main#main'),slot=d.querySelector('[data-site-header]');
   if(!next||!slot)throw Error('Invalid page');
   const art=document.createDocumentFragment();
   for(const n of d.body.childNodes){if(n===slot)break;if(n.nodeType===1&&!n.matches('script,noscript,link,style'))art.append(document.importNode(n,true))}
   const styles=[...d.querySelectorAll('link[rel="stylesheet"]')].map(n=>document.importNode(n,true));
   document.querySelectorAll('link[rel="stylesheet"]').forEach(n=>n.remove());
   styles.forEach(n=>document.head.append(n));
   while(start.nextSibling&&start.nextSibling!==end)start.nextSibling.remove();
   end.before(art);
   const main=document.importNode(next,true);document.querySelector('main#main').replaceWith(main);
   document.querySelectorAll(metadata).forEach(n=>n.remove());
   d.querySelectorAll(metadata).forEach(n=>document.head.append(document.importNode(n,true)));
   document.title=d.title;
   if(mode==='push')history.pushState({},'',url.href);
   active=url.href;mark(url);
   document.dispatchEvent(new Event('portfolio:pagechange'));
   fetch('https://api.counterapi.dev/v1/mmurrythm-github-io/total-page-views/up',{cache:'no-store'}).catch(()=>{});
   if(mode==='push'){window.scrollTo(0,0);main.setAttribute('tabindex','-1');main.focus({preventScroll:true})}
   if(window.gtag)window.gtag('event','page_view',{page_path:url.pathname,page_title:document.title,page_location:url.href});
  }catch(e){if(id===serial)location.href=url.href}
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');
  if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download'))return;
  const u=new URL(a.href,location.href);if(!page(u)||u.hash||u.search)return;
  e.preventDefault();if(page(u)===page(new URL(active))){++serial;mark(u);window.scrollTo(0,0);return}navigate(u,'push');
 });
 window.addEventListener('popstate',()=>{const u=new URL(location.href);if(!page(u)||u.hash||u.search){location.reload();return}navigate(u,'pop')});
 mark(new URL(location.href));
})();
