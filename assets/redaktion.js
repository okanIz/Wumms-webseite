'use strict';
(async function loadEditorialContent(){
 const base = new URL('.',document.currentScript.src);
 const page = location.pathname.split('/').pop()?.replace(/\.html$/,'') || 'index';
 const animals = document.querySelector('#tierdaten');
 const news = document.querySelector('#aktuelles');
 const textFields = window.wumiTextfelder || {};
 // Nur Seiten mit redaktionell pflegbaren Inhalten fragen den Redaktionsserver ab.
 const needsEditorialData = animals || news || Object.values(textFields).some(target => target[0] === page);
 if(!needsEditorialData) return;
 const timeout = typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(7000) : undefined;
 try{
  const response=await fetch('https://wumis-redaktion.woollywaxwing32.chatgpt.site/api/public',{cache:'no-store',credentials:'omit',signal:timeout});
  if(!response.ok)throw Error('Lesen fehlgeschlagen');
  const entries=await response.json();
  const pets=animals?new Map(JSON.parse(animals.textContent).map(a=>[a.id,a])):null;
  for(const entry of entries){
   if(entry.kind==='tier'&&pets){
    const key=entry.id.slice(5);if(entry.data===null)pets.delete(key);else pets.set(key,entry.data);
   }
   if(entry.kind==='text'&&entry.data){
    const target=textFields[entry.id];if(target?.[0]===page){
     const el=document.querySelector(target[1]);if(el)el.textContent=entry.data.body;
    }
   }
   if(entry.kind==='meldung'&&entry.data&&news){
    news.hidden=false;const article=document.createElement('article'),heading=document.createElement('h3'),body=document.createElement('p');
    heading.textContent=entry.data.name;body.textContent=entry.data.body;body.style.whiteSpace='pre-line';article.append(heading,body);news.append(article);
   }
  }
  if(animals)animals.textContent=JSON.stringify([...pets.values()]);
 }catch{
  if(animals){const note=document.createElement('p');note.textContent='Die aktuellen Redaktionsänderungen konnten nicht geladen werden. Angezeigt wird der gespeicherte Profilstand.'; document.querySelector('#tiere')?.prepend(note)}
 }finally{
  if(animals){const script=document.createElement('script');script.src=new URL('site.js',base);document.body.append(script)}
 }
})();
