'use strict';
// Großansicht für Fotos: Galerie, Tierprofile und Bilder in den Texten.
// Ein Klick öffnet das Foto groß, „Vollbild“ nutzt den ganzen Bildschirm.
// Ohne JavaScript öffnen die Galerie-Links einfach das Foto.
(function(){
 const dialogSupported = typeof HTMLDialogElement === 'function';
 if(!dialogSupported) return;

 const box = document.createElement('dialog');
 box.className = 'lightbox';
 box.setAttribute('aria-label', 'Fotoansicht');
 box.innerHTML = '<figure><img alt=""><figcaption><b></b><span></span></figcaption></figure>'
  + '<div class="lb-tools"><button type="button" class="lb-full" aria-label="Vollbild" title="Vollbild (F)">'
  + '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="auf" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><path class="zu" d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg></button>'
  + '<button type="button" class="lb-close" aria-label="Schließen" title="Schließen (Esc)">×</button></div>'
  + '<button type="button" class="lb-prev" aria-label="Vorheriges Foto">‹</button>'
  + '<button type="button" class="lb-next" aria-label="Nächstes Foto">›</button>';
 const img = box.querySelector('img'), title = box.querySelector('figcaption b'), info = box.querySelector('figcaption span');
 const fullButton = box.querySelector('.lb-full');
 let list = [], index = 0, opener = null, ownHistory = false, ignorePop = false;

 const fullscreenEnabled = document.fullscreenEnabled || document.webkitFullscreenEnabled;
 const fullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement;
 if(!fullscreenEnabled) fullButton.hidden = true; // z. B. iPhone: die Ansicht füllt dort ohnehin den Bildschirm

 function show(i){
  index = (i + list.length) % list.length;
  const item = list[index];
  box.classList.add('laedt');
  img.onload = img.onerror = () => box.classList.remove('laedt');
  img.src = item.src;
  img.alt = item.alt || '';
  title.textContent = item.title || '';
  info.textContent = [item.info, list.length > 1 ? (index + 1) + ' von ' + list.length : ''].filter(Boolean).join(' · ');
  title.hidden = !item.title;
  if(list.length > 1) new Image().src = list[(index + 1) % list.length].src; // nächstes Foto vorladen
 }

 function open(items, i, from){
  list = items; opener = from || null;
  box.classList.toggle('einzeln', list.length < 2);
  if(!box.isConnected) document.body.append(box);
  show(i || 0);
  box.showModal();
  box.focus();
  if(location.protocol !== 'file:'){ history.pushState({...history.state, bildansicht:true}, ''); ownHistory = true; }
 }

 function close(){ if(box.open) box.close(); }
 box.addEventListener('close', () => {
  if(fullscreenElement()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  if(ownHistory){ ownHistory = false; ignorePop = true; history.back(); }
  opener?.focus({preventScroll:true});
 });
 // Zurück-Taste schließt die Großansicht. Das Ereignis wird hier verbraucht,
 // damit ein geöffnetes Tierprofil darunter nicht neu aufgebaut wird.
 window.addEventListener('popstate', event => {
  if(ignorePop){ ignorePop = false; event.stopImmediatePropagation(); return; }
  if(box.open){ ownHistory = false; event.stopImmediatePropagation(); close(); }
 });

 function toggleFullscreen(){
  if(!fullscreenEnabled) return;
  if(fullscreenElement()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  else { const root = document.documentElement; (root.requestFullscreen || root.webkitRequestFullscreen).call(root); } // ein <dialog> selbst darf nicht ins Vollbild, die Seite schon
 }
 const updateFullButton = () => {
  const on = !!fullscreenElement() && box.open;
  box.classList.toggle('vollbild', on);
  fullButton.setAttribute('aria-label', on ? 'Vollbild beenden' : 'Vollbild');
  fullButton.title = on ? 'Vollbild beenden (F)' : 'Vollbild (F)';
 };
 document.addEventListener('fullscreenchange', updateFullButton);
 document.addEventListener('webkitfullscreenchange', updateFullButton);

 fullButton.addEventListener('click', toggleFullscreen);
 img.addEventListener('dblclick', toggleFullscreen);
 box.querySelector('.lb-close').addEventListener('click', close);
 box.querySelector('.lb-prev').addEventListener('click', () => show(index - 1));
 box.querySelector('.lb-next').addEventListener('click', () => show(index + 1));
 box.addEventListener('click', event => {
  if(swiped){ swiped = false; return; }
  if(event.target === box || event.target.tagName === 'FIGURE') close();
 });
 box.addEventListener('keydown', event => {
  if(event.key === 'ArrowLeft' && list.length > 1) show(index - 1);
  if(event.key === 'ArrowRight' && list.length > 1) show(index + 1);
  if(event.key === 'f' || event.key === 'F') toggleFullscreen();
 });
 // Wischen auf dem Handy
 let startX = null, startY = null, swiped = false;
 box.addEventListener('pointerdown', event => { startX = event.clientX; startY = event.clientY; });
 box.addEventListener('pointerup', event => {
  if(startX === null) return;
  const dx = event.clientX - startX, dy = event.clientY - startY; startX = null;
  swiped = Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy);
  if(swiped && list.length > 1) show(index + (dx < 0 ? 1 : -1));
 });

 window.wumiBildansicht = {open};

 // Galerie „Sie haben ein Zuhause gefunden“
 const albumItems = [...document.querySelectorAll('.album-item')];
 const albumList = albumItems.map(a => ({
  src: a.href, alt: a.querySelector('img')?.alt || '',
  title: a.dataset.name || 'Zuhause gefunden', info: a.dataset.name ? 'Zuhause gefunden' : ''
 }));
 albumItems.forEach((a, i) => a.addEventListener('click', event => {
  if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  open(albumList, i, a);
 }));

 // Fotos in den Texten (Team, Berichte, Startseite …)
 const pictures = [...document.querySelectorAll('.readblock img, .source-content img, .teamfigure img, .story-photo img, .success img')]
  .filter(p => !p.closest('a, button, .album'));
 const pictureList = () => pictures.map(p => ({
  src: p.currentSrc || p.src, alt: p.alt,
  title: p.closest('figure')?.querySelector('figcaption')?.textContent.trim() || '', info: ''
 }));
 pictures.forEach((p, i) => {
  p.classList.add('zoombar');
  p.tabIndex = 0;
  p.setAttribute('role', 'button');
  p.setAttribute('aria-label', (p.alt ? p.alt + ' – ' : '') + 'groß anzeigen');
  const go = () => open(pictureList(), i, p);
  p.addEventListener('click', go);
  p.addEventListener('keydown', event => { if(event.key === 'Enter' || event.key === ' '){ event.preventDefault(); go(); } });
 });

 // Einzelne Fotos mit data-bild, z. B. das Foto im Tierprofil
 document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-bild]');
  if(!trigger) return;
  event.preventDefault();
  open([{src: trigger.dataset.bild, alt: trigger.querySelector('img')?.alt || '', title: trigger.dataset.titel || '', info: ''}], 0, trigger);
 });
})();
