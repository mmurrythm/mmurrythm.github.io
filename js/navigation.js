/* Persistent shell: only content fragments are fetched on primary navigation. */
(()=>{
 const paths=new Map([['/','index'],['/index.html','index'],['/projects.html','projects'],['/academics.html','academics'],['/blogs.html','blogs']]);
 const page=u=>u.origin===location.origin?paths.get(u.pathname):null;
 const header=document.querySelector('.site-header');
 if(!header||!document.querySelector('main#main')||!page(new URL(location.href)))return;
 const start=document.createComment('page art start'),end=document.createComment('page art end');
 document.body.prepend(start);header.before(end);
 const cache=new Map();let serial=0,active=location.href;
 const fetchPage=name=>{
  if(!cache.has(name))cache.set(name,fetch('/fragments/'+name+'.json').then(r=>{if(!r.ok)throw Error('Fragment unavailable');return r.json()}).catch(e=>{cache.delete(name);throw e}));
  return cache.get(name);
 };
 const mark=url=>{
  header.querySelectorAll('.nav-links a').forEach(a=>{if(page(new URL(a.href))===page(url))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  const b=header.querySelector('.menu-button'),n=header.querySelector('.nav-links');
  if(b&&n){n.classList.remove('is-open');b.setAttribute('aria-expanded','false');b.textContent='MENU +'}
 };
 const metadata='meta[name="description"],meta[property^="og:"],meta[name^="twitter:"],meta[property^="twitter:"],link[rel="canonical"],link[rel="alternate"][hreflang]';
 async function navigate(url,mode){
  const id=++serial;
  try{
   const d=await fetchPage(page(url));if(id!==serial)return;
   const t=document.createElement('template');t.innerHTML=d.main;
   const next=t.content.querySelector('main#main');if(!next)throw Error('Invalid fragment');
   const art=document.createElement('template');art.innerHTML=d.art;
   const styles=d.styles.map(h=>{const t=document.createElement('template');t.innerHTML=h;return t.content.firstElementChild});
   document.querySelectorAll('style').forEach(s=>s.remove());
   const anchor=document.querySelector('link[href="/css/site-navigation.css"]');
   styles.forEach(s=>anchor?anchor.before(s):document.head.append(s));
   while(start.nextSibling&&start.nextSibling!==end)start.nextSibling.remove();
   end.before(art.content);document.querySelector('main#main').replaceWith(next);
   document.querySelectorAll(metadata).forEach(n=>n.remove());
   const m=document.createElement('template');m.innerHTML=d.meta.join('');document.head.append(m.content);document.title=d.title;
   if(mode==='push')history.pushState({},'',url.href);
   active=url.href;mark(url);
   document.dispatchEvent(new Event('portfolio:pagechange'));
   for(const source of d.scripts){const s=document.createElement('script');s.textContent=source;document.body.append(s);s.remove()}
   if(mode==='push'){window.scrollTo(0,0);next.setAttribute('tabindex','-1');next.focus({preventScroll:true})}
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
