function initAcademicCarousel(){
 const stage=document.querySelector('.record-stage');
 const strip=document.querySelector('.record-strip');
 if(!stage||!strip)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const originals=[...strip.querySelectorAll('.record-unit')].slice(0,5);
 const duplicates=[...strip.querySelectorAll('.record-unit')].slice(5);
 let pauseTimer;
 const pause=()=>{stage.classList.add('is-paused');clearTimeout(pauseTimer);pauseTimer=setTimeout(()=>{if(!stage.matches(':hover')&&!stage.contains(document.activeElement))stage.classList.remove('is-paused')},30000)};
 const closeCard=card=>{card.open=false;card.closest('.record-unit')?.classList.remove('is-open')};
 const centerBuet=()=>{
   const buet=originals.find(u=>u.classList.contains('buet'));
   if(!buet)return;
   if(reduced){stage.scrollLeft=buet.offsetLeft-(stage.clientWidth-buet.offsetWidth)/2;return}
   const firstWidth=strip.scrollWidth/2;
   const target=buet.offsetLeft-(stage.clientWidth-buet.offsetWidth)/2;
   strip.style.animation='none';
   strip.style.transform='translateX('+(-target)+'px)';
   strip.style.animation='';
   // Start the track at the exact position that centers BUET.
   const duration=48;
   const offsetPct=(target/firstWidth)*50;
   strip.style.animationDelay=(-duration*offsetPct/50)+'s';
 };
 // Ensure the featured card is centered on first paint; then resume the seamless loop.
 requestAnimationFrame(()=>{centerBuet();requestAnimationFrame(()=>{strip.style.animationName='academic-circulate';strip.style.animationPlayState='running'})});
 const sync=()=>{
   [...strip.querySelectorAll('.record-unit')].forEach(unit=>{
     const card=unit.querySelector('details');
     unit.classList.toggle('is-open',card.open);
   });
 };
 [...strip.querySelectorAll('.record-unit')].forEach(unit=>{
   const card=unit.querySelector('details'),summary=card.querySelector('summary');
   unit.addEventListener('mouseenter',()=>{pause();card.open=true;unit.classList.add('is-open')});
   unit.addEventListener('mouseleave',()=>{if(!unit.contains(document.activeElement))closeCard(card)});
   unit.addEventListener('focusin',()=>{pause();card.open=true;unit.classList.add('is-open')});
   unit.addEventListener('focusout',e=>{if(!unit.contains(e.relatedTarget))closeCard(card)});
   summary.addEventListener('click',e=>{
     e.preventDefault();
     pause();
     card.open=!card.open;
     unit.classList.toggle('is-open',card.open);
     if(card.open){clearTimeout(unit._closeTimer);unit._closeTimer=setTimeout(()=>{if(!unit.matches(':hover')&&!unit.contains(document.activeElement))closeCard(card)},30000)}
     else clearTimeout(unit._closeTimer);
   });
 });
 stage.addEventListener('mouseenter',()=>{strip.style.animationPlayState='paused'});
 stage.addEventListener('mouseleave',()=>{if(!stage.contains(document.activeElement))strip.style.animationPlayState='running'});
 window.addEventListener('resize',()=>{if(reduced)centerBuet()});
}
initAcademicCarousel();
document.addEventListener('portfolio:pagechange',initAcademicCarousel);
