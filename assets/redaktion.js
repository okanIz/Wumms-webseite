'use strict';
// Lädt die redaktionell gepflegten Inhalte aus dem Ordner "inhalte/".
// Die Dateien werden über Pages CMS (https://app.pagescms.org) bearbeitet
// und liegen im selben Repository wie die Website – es gibt keinen externen Server.
(async function loadEditorialContent(){
 const base = new URL('.', document.currentScript.src);
 const root = new URL('../inhalte/', base);
 const page = location.pathname.split('/').pop()?.replace(/\.html$/,'') || 'index';
 const animals = document.querySelector('#tierdaten');
 const news = document.querySelector('#aktuelles');
 const textFields = (window.wumiTextfelder || {})[page];
 // GitHub Pages speichert Dateien bis zu 10 Minuten zwischen; "no-cache" fragt
 // trotzdem nach einer neueren Version, damit Änderungen schnell sichtbar werden.
 const fetchFile = file => fetch(new URL(file, root), {cache:'no-cache'}).then(response => {
  if(!response.ok) throw Error(file+' konnte nicht geladen werden');
  return response;
 });
 const load = file => fetchFile(file).then(response => response.json());

 const tasks = [];
 if(textFields) tasks.push(load('texte.json').then(texts => {
  for(const [key, selector] of Object.entries(textFields)){
   const value = texts?.[page]?.[key];
   const el = document.querySelector(selector);
   if(el && typeof value === 'string' && value.trim()) el.textContent = value.trim();
  }
 }));
 if(news) tasks.push(load('meldungen.json').then(entries => {
  for(const entry of Array.isArray(entries) ? entries : []){
   if(!entry || entry.sichtbar === false || !(entry.titel || entry.text)) continue;
   const article = document.createElement('article'), heading = document.createElement('h3'), body = document.createElement('p');
   heading.textContent = entry.titel || '';
   body.textContent = entry.text || '';
   body.style.whiteSpace = 'pre-line';
   article.append(heading, body);
   news.append(article);
   news.hidden = false;
  }
 }));
 if(animals) tasks.push(fetchFile('tiere.json').then(response => {
  // Profilstand = Zeitpunkt der letzten Änderung an tiere.json (vom Server gemeldet)
  const changed = new Date(response.headers.get('Last-Modified') || NaN);
  const label = document.querySelector('#profilstand');
  if(label && !isNaN(changed)) label.textContent = 'Profilstand: '+changed.toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'})+'. ';
  return response.json();
 }).then(list => {
  if(!Array.isArray(list)) throw Error('tiere.json ist keine Liste');
  animals.textContent = JSON.stringify(list.filter(a => a && a.name));
 }).catch(error => {
  const note = document.createElement('p');
  note.textContent = 'Die Tierprofile konnten gerade nicht geladen werden. Bitte lade die Seite später neu.';
  document.querySelector('#tiere')?.prepend(note);
  throw error;
 }));

 await Promise.allSettled(tasks);
 if(animals){const script=document.createElement('script');script.src=new URL('site.js',base);document.body.append(script)}
})();
