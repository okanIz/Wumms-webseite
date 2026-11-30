'use strict';
// Großansicht für die Galerie "Sie haben ein Zuhause gefunden".
// Ohne JavaScript öffnen die Links einfach das Foto.
(function(){
 const items = [...document.querySelectorAll('.album-item')];
 const box = document.querySelector('#lightbox');
 if(!items.length || !box || typeof box.showModal !== 'function') return;
 const img = box.querySelector('img'), name = box.querySelector('figcaption b'), info = box.querySelector('figcaption span');
 let index = 0, opener = null;

 function show(i){
  index = (i + items.length) % items.length;
  const item = items[index];
  img.src = item.href;
  img.alt = item.querySelector('img').alt;
  name.textContent = item.dataset.name || 'Zuhause gefunden';
  info.textContent = (item.dataset.name ? 'Zuhause gefunden · ' : '') + (index + 1) + ' von ' + items.length;
  // nächstes Foto schon vorladen
  new Image().src = items[(index + 1) % items.length].href;
 }
 items.forEach((item, i) => item.addEventListener('click', event => {
  if(event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  opener = item; show(i); box.showModal();
  history.pushState({album:true}, '');
 }));
 function close(){ if(box.open){ box.close(); } }
 box.addEventListener('close', () => { if(history.state?.album) history.back(); opener?.focus(); });
 window.addEventListener('popstate', () => { if(box.open) box.close(); });
 box.querySelector('.lb-close').addEventListener('click', close);
 box.querySelector('.lb-prev').addEventListener('click', () => show(index - 1));
 box.querySelector('.lb-next').addEventListener('click', () => show(index + 1));
 box.addEventListener('click', event => {
  if(swiped){ swiped = false; return; }
  if(event.target === box || event.target.tagName === 'FIGURE') close();
 });
 box.addEventListener('keydown', event => {
  if(event.key === 'ArrowLeft') show(index - 1);
  if(event.key === 'ArrowRight') show(index + 1);
 });
 // Wischen auf dem Handy
 let startX = null, swiped = false;
 box.addEventListener('pointerdown', event => { startX = event.clientX; });
 box.addEventListener('pointerup', event => {
  if(startX === null) return;
  const dx = event.clientX - startX; startX = null;
  swiped = Math.abs(dx) > 50;
  if(swiped) show(index + (dx < 0 ? 1 : -1));
 });
})();
