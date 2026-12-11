'use strict';
const animals = JSON.parse(document.querySelector('#tierdaten').textContent);
const mailbox = 'info@was-deutschland.com';
const panel = document.querySelector('#panel');
const content = document.querySelector('#panelbody');
const closeButton = panel.querySelector('.x');
const directory = new URLSearchParams(location.search).get('liste') === 'alle';
const initialTitle = directory ? 'Alle Tierprofile · Wumi’s Animal Sanctuary' : document.title;
const assetRoot = new URL('.', document.querySelector('script[src$="site.js"]').src);
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const icon = id => '<svg aria-hidden="true" class="icon"><use href="#i-'+id+'"/></svg>';
const records = animals.map((a, i) => ({...a, id:a.id || 'tier-'+(i+1)}));
const byId = id => records.find(a => a.id === id);
const feedback = '<p class="feedback" role="status" aria-live="polite"></p>';
function imageUrl(source) {
  if (/^data:image\/(jpeg|png|webp);base64,[a-z\d+/=]+$/i.test(source)) return source;
  const path = String(source ?? '').replace(/^\//, '');
  // Fotos aus dem Redaktionssystem liegen unter assets/tiere/ (jpg, png oder webp).
  if (/^assets\/(tiere\/)?[\w-]+([ .][\w-]+)*\.(webp|jpe?g|png)$/i.test(path)) return new URL(path.slice(7), assetRoot).href;
  return new URL('pfote.svg',assetRoot).href;
}
function photo(animal, className = '') {
 if(!animal.photo) return '<div class="no-pet-photo '+className+'">'+icon('paw')+'<span>Foto beim Verein anfragen</span></div>';
 const src = escapeHtml(imageUrl(animal.photo));
 const pos = /^[\d.]+% [\d.]+%$/.test(animal.pos) ? animal.pos : '50% 40%';
 // Collagen/Plakate (ganz) und das Foto im Profil werden vollständig gezeigt, der Rand bekommt eine unscharfe Kopie des Bildes.
 const whole = animal.ganz === true || className === 'panelphoto';
 const img = '<img loading="lazy" src="'+src+'" style="object-position:'+pos+'" alt="Foto von '+escapeHtml(animal.name)+'">';
 if(className === 'panelphoto') return '<button type="button" class="petphoto ganz panelphoto" data-bild="'+src+'" data-titel="'+escapeHtml(animal.name)+'" style="--foto:url(\''+src+'\')" aria-label="Foto von '+escapeHtml(animal.name)+' groß anzeigen">'+img+'<span class="zoomhint"><svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke-width="2" stroke-linecap="round"/></svg>Vollbild</span></button>';
 return '<div class="petphoto'+(whole?' ganz':'')+(className?' '+className:'')+'"'+(whole?' style="--foto:url(\''+src+'\')"':'')+'>'+img+'</div>';
}
function linkFor(params) {
 const url = new URL(location.href);
 url.hash = ''; url.search = new URLSearchParams(params).toString();
 return url.href;
}
function routeLink(params, title, style = 'btn') {
 return '<a class="'+style+'" data-route href="'+escapeHtml(linkFor(params))+'">'+title+'</a>';
}
const cards = document.querySelector('#cards');
function card(a) {
 return '<a class="animalcard" data-route href="'+escapeHtml(linkFor({tier:a.id}))+'">'+photo(a)+'<div class="acopy"><div class="animalrow"><h3>'+escapeHtml(a.name)+'</h3>'+icon('chev')+'</div><small>'+escapeHtml(a.info || a.status)+'</small><p>'+escapeHtml(a.bio || a.detail)+'</p></div></a>';
}
const pageSize = 12;
let limit = pageSize;
const species = document.querySelector('#species');
const query = document.querySelector('#petquery');
const morePets = document.querySelector('#nextpets');
const normalize = text => String(text).toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const featured = [byId('luena'), records.find(a => a.species === 'Katze'), byId('struppi')].filter(Boolean);
function displayAnimals() {
 const phrase = normalize(query.value.trim());
 const matches = directory ? records.filter(a =>
   (!species.value || (a.species || 'Hund') === species.value) &&
   (!phrase || normalize([a.name,a.info,a.detail,a.bio].join(' ')).includes(phrase))
 ) : featured.length ? featured : records.slice(0,3);
 cards.innerHTML = matches.slice(0,limit).map(card).join('');
 morePets.hidden = !directory || matches.length <= limit;
 document.querySelector('#resultcount').textContent = matches.length
   ? 'Angezeigt: '+Math.min(matches.length,limit)+' von '+matches.length+' Profilen.'
   : 'Keine passenden Profile gefunden. Ändere die Tierart oder den Suchbegriff.';
}
document.body.classList.toggle('directory',directory);
if(directory) {
 document.querySelector('#catalogue-tools').hidden=false;
 document.querySelector('#catalogue-source').hidden=false;
 const heading=document.querySelector('#tiere h2'),title=document.createElement('h1');
 title.innerHTML='Hunde und <em>Katzen.</em>';
 heading.replaceWith(title);
}
species.addEventListener('change',()=>{limit=pageSize;displayAnimals()});
query.addEventListener('input',()=>{limit=pageSize;displayAnimals()});
morePets.addEventListener('click',()=>{const firstNew = limit; limit+=pageSize;displayAnimals();cards.children[firstNew]?.focus()});
displayAnimals();
document.addEventListener('click', event => {
  const a = event.target.closest('a[href]');
  if (!a || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
  const dest = new URL(a.href,location.href);
  if (dest.origin !== location.origin || dest.pathname !== location.pathname || !(dest.searchParams.has('weg') || dest.searchParams.has('tier'))) return;
  event.preventDefault();
  if(location.protocol === 'file:'){location.assign(dest.href);return}
  if (dest.href !== location.href) history.pushState({wumiOverlay:true},'',dest.href);
  render();
});
function closePanel(){
  if(history.state?.wumiOverlay){history.back();return}
  const url = new URL(location.href);url.search='';if(location.protocol==='file:'){location.replace(url.href);return}history.replaceState(null,'',url.href);render();
}
panel.addEventListener('cancel', event => {event.preventDefault();closePanel()});
panel.addEventListener('click', event => {if(event.target === panel){const r=panel.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closePanel()}});
closeButton.addEventListener('click', closePanel);
window.addEventListener('popstate',render);
function frame(category,title,body,image=''){
 return image+'<div class="panelinner"><p class="eyeline">'+category+'</p><h2 id="paneltitle" tabindex="-1">'+title+'</h2>'+body+'</div>';
}
function animalProfile(a){
 const name = escapeHtml(a.name);
 const status = a.status === 'Beim Verein erfragen' ? 'Das Team bestätigt dir die aktuelle Verfügbarkeit.' : 'Vermittlungsstatus laut Profil: '+escapeHtml(a.status)+'.';
 const adopt = a.status === 'Vermittelt' ? '' : routeLink({weg:'adoption',tier:a.id},'Interesse an '+name);
 let originalLink = '';
 try {
   const source = new URL(a.original);
   if(source.protocol === 'https:') originalLink='<a class="under" href="'+escapeHtml(source.href)+'" target="_blank" rel="noopener">Originalanzeige des Vereins</a>';
 } catch {}
 return frame('Tierprofil',name,'<p>'+escapeHtml(a.info || '')+'</p><p>'+escapeHtml(a.bio)+'</p><p>'+escapeHtml(a.detail)+'</p><p class="note">'+status+'</p><div class="utility">'+adopt+'</div><div class="utility">'+routeLink({weg:'patenschaft',tier:a.id},'Patenschaft für '+name+' anfragen','under')+'</div><div class="divider"></div><div class="utility"><a id="waShare" class="under" target="_blank" rel="noopener">Per WhatsApp teilen</a><button class="textbtn" data-copy="share">Profillink kopieren</button>'+originalLink+'</div>'+feedback,photo(a,'panelphoto'));
}
function shareUrl(a){
 const privatePreview = location.hostname==='localhost'||location.protocol==='file:' || location.hostname==='127.0.0.1';
 if(privatePreview){
  try {const url=new URL(a.original); if(['www.facebook.com','facebook.com','shelta.tasso.net'].includes(url.hostname)&&url.protocol==='https:')return url.href}catch{}
 }
 return linkFor({tier:a.id});
}
const banks={
 de:{label:'Deutscher Verein',name:'Wumis Animal Sanctuary Deutschland e.V.',bank:'Volksbank Trier - Eifel eG',iban:'DE70586601010000690110',bic:'GENODED1BIT',paypal:mailbox},
 ro:{label:'Rumänischer Verein',name:'Asociatia Wumis Animal Sanctuary',bank:'Raiffeisenbank Oltenita',iban:'RO30RZBR0000060021045458',bic:'RZBRROBU',paypal:'wumisanimalsanctuary@gmail.com'}
};
function donation(){
 return frame('Geldspende','Einmalig spenden','<p>Deine Spende hilft bei Futter, Tierarztbesuchen und dem laufenden Betrieb des Tierheims.</p><label>Wem möchtest du spenden?<select id="recipient"><option value="de">Dem deutschen Verein</option><option value="ro">Direkt dem Verein in Rumänien</option></select></label><div id="payments"></div><div class="utility"><a class="under" href="sachspenden-und-geldspenden.html">Angaben auf der Vereinsseite</a></div>');
}
function paymentMethods(){
 const bank=banks[document.querySelector('#recipient').value];
 const query=new URLSearchParams({cmd:'_donations',business:bank.paypal,currency_code:'EUR'});
 document.querySelector('#payments').innerHTML='<h3>Überweisung</h3><div class="bank"><strong>'+bank.name+'</strong><small>'+bank.bank+' · BIC '+bank.bic+'</small><code>'+bank.iban.match(/.{1,4}/g).join(' ')+'</code><button class="textbtn" data-copy="iban">'+icon('copy')+' IBAN kopieren</button>'+feedback+'</div><h3>PayPal</h3><p class="sub">Empfänger: '+bank.paypal+'</p><a class="btn" href="https://www.paypal.com/cgi-bin/webscr?'+escapeHtml(query.toString())+'" target="_blank" rel="noopener">Mit PayPal spenden</a>';
}
function inquiry(mode,selected,params){
 const sponsor = mode==='patenschaft';
 const fieldMode = params.get('art')==='geteilt'?'geteilt':'voll';
 const named = selected ? selected.id : 'foto';
 const options = [['foto','Hund vom Titelbild anfragen'],['vorschlag','Das Team darf ein Tier vorschlagen'],['nummer','Ich kenne Name oder Tiernummer'],...records.map(a=>[a.id,a.name+(records.some(other=>other.id!==a.id && other.name===a.name)?' · '+(a.info || a.id):'')])];
 let body=sponsor?'<p>25 € im Monat decken Futter und Parasitenschutz für ein Tier. Du kannst die Patenschaft auch mit einer anderen Person teilen. Das Team bestätigt, welches Tier noch einen Paten braucht.</p>':'<p>Erzähl dem Vermittlungsteam kurz, wie '+escapeHtml(selected.name)+' bei dir leben würde. Das Team klärt im Gespräch mit dir, ob ihr zusammenpasst.</p>';
 if(sponsor){
  const src = selected ? imageUrl(selected.photo) : new URL('patenschaft.webp',assetRoot).href;
  const label = selected ? selected.name : 'Hund vom Titelbild';
  body+='<div class="current-animal"><img id="chosenPhoto" src="'+escapeHtml(src)+'" alt=""><span><small>Deine Auswahl</small><strong id="chosenLabel">'+escapeHtml(label)+'</strong></span></div>';
 }
 body+='<form id="inquiry">';
 if(sponsor){
  body+='<label>Für welches Tier?<select name="animal">'+options.map(([id,name])=>'<option value="'+escapeHtml(id)+'"'+(id===named?' selected':'')+'>'+escapeHtml(name)+'</option>').join('')+'</select></label><label id="idfield" hidden>Name oder Tiernummer<input name="number" maxlength="80"></label><fieldset><legend>Art der Patenschaft</legend>'+[['voll','25 € monatlich'],['geteilt','Patenschaft teilen']].map(([v,l])=>'<label class="radio"><input type="radio" name="kind" value="'+v+'" '+(v===fieldMode?'checked':'')+'> '+l+'</label>').join('')+'</fieldset>';
 }
 body+='<label>Dein Name <span class="fieldhint">(optional)</span><input name="visitor" autocomplete="name" maxlength="80"></label><label>Deine Nachricht <span class="fieldhint">(optional)</span><textarea name="message" rows="2" maxlength="1200"></textarea></label><div class="sendways"><button class="btn" type="submit" value="email">'+icon('mail')+' Per E-Mail</button><button class="btn alt" type="submit" value="whatsapp">Per WhatsApp</button></div><p class="note">Die Anfrage öffnet sich als Entwurf in der gewählten App. Dort kannst du sie prüfen und an das Vereinsteam senden.</p></form><div class="utility"><button class="textbtn" data-copy="inquiry">Anfragetext kopieren</button><a class="under" href="kontakt.html">Kontakt zum Verein</a></div>'+feedback;
 return frame(sponsor?'Futterpatenschaft':'Vermittlung',sponsor?'Futterpate werden':'Adoption von '+escapeHtml(selected.name),body);
}
function messageFor(form){
 const data=new FormData(form),params=new URLSearchParams(location.search),adopt=params.get('weg')==='adoption';
 let label,subject,start;
 if(adopt){
  const pet=byId(params.get('tier'));label=pet.name+' ('+(pet.info||pet.id)+')';
  subject='Adoptionsanfrage für '+label;
  start='ich interessiere mich für die Adoption von '+label+'. Ist eine Vermittlung aktuell möglich?';
 }else{
  const key=data.get('animal');
  label=({foto:'den weiß-braunen Hund auf dem Foto der Patenschaftsseite',vorschlag:'ein Tier, das ihr vorschlagt',nummer:data.get('number')?.trim()})[key] || byId(key)?.name;
  if(byId(key)) label += ' ('+(byId(key).info || byId(key).id)+')';
  const split=data.get('kind')==='geteilt';
  subject=(split?'Geteilte Futterpatenschaft':'Futterpatenschaft')+' – '+label;
  start='ich interessiere mich für '+(split?'eine geteilte Futterpatenschaft':'eine Futterpatenschaft für 25 € im Monat')+' für '+label+'. Bitte bestätigt mir die Verfügbarkeit und erklärt mir die nächsten Schritte.';
 }
 const visitor=data.get('visitor').trim(),note=data.get('message').trim();
 return {subject,body:['Hallo Wumi’s-Team,',start,note,'Viele Grüße'+(visitor?'\n'+visitor:'')].filter(Boolean).join('\n\n')};
}
function prepareForm(){
 const f=document.querySelector('#inquiry');
 if(f.elements.animal){
  const toggle=()=>{const enable=f.elements.animal.value==='nummer';document.querySelector('#idfield').hidden=!enable;f.elements.number.required=enable;f.elements.number.disabled=!enable;
   const choice=f.elements.animal.value, card=document.querySelector('.current-animal'), pet=byId(choice);
   card.hidden=!(choice==='foto'||pet);
   if(!card.hidden){document.querySelector('#chosenLabel').textContent=pet?.name||'Hund vom Titelbild';document.querySelector('#chosenPhoto').src=pet?imageUrl(pet.photo):new URL('patenschaft.webp',assetRoot).href}
  };
  f.elements.animal.addEventListener('change',toggle);toggle();
 }
 f.addEventListener('submit',event=>{
  event.preventDefault();const m=messageFor(f);
  if(event.submitter?.value==='whatsapp'){
   location.href='https://wa.me/491754622945?text='+encodeURIComponent(m.subject+'\n\n'+m.body);return;
  }
  location.href='mailto:'+mailbox+'?subject='+encodeURIComponent(m.subject)+'&body='+encodeURIComponent(m.body);
  content.querySelector('.feedback').textContent='Falls sich kein E-Mail-Programm öffnet, kopiere den Anfragetext und schreibe an '+mailbox+'.';
 });
}
async function copyText(value,feedbackNode){
 try{if(!navigator.clipboard)throw Error();await navigator.clipboard.writeText(value);feedbackNode.textContent='Kopiert.'}
 catch{const field=document.createElement('textarea');field.value=value;field.readOnly=true;feedbackNode.textContent='Zum manuellen Kopieren:';feedbackNode.appendChild(field);field.select()}
}
content.addEventListener('click',e=>{
 const button=e.target.closest('[data-copy]');if(!button)return;
 let value;
 if(button.dataset.copy==='iban')value=banks[document.querySelector('#recipient').value].iban;
 else if(button.dataset.copy==='share')value=shareUrl(byId(new URLSearchParams(location.search).get('tier')));
 else{const f=document.querySelector('#inquiry');if(!f.reportValidity())return;const m=messageFor(f);value='An: '+mailbox+'\nBetreff: '+m.subject+'\n\n'+m.body}
 copyText(value,content.querySelector('.feedback'));
});
function render(){
 const params=new URLSearchParams(location.search),a=byId(params.get('tier')),mode=params.get('weg');
 let html='';
 if(mode==='spenden')html=donation();
 else if(mode==='patenschaft'||(mode==='adoption'&&a&&a.status!=='Vermittelt'))html=inquiry(mode,a,params);
 else if(a)html=animalProfile(a);
 else if(params.has('tier'))html=frame('Vermittlung','Profil nicht gefunden','<p>Dieses Profil ist nicht mehr im Verzeichnis.</p><a class="btn" href="index.html?liste=alle#tiere">Alle Tierprofile ansehen</a>');
 if(!html){if(panel.open)panel.close();document.title=initialTitle;return}
 content.innerHTML=html;document.title=content.querySelector('#paneltitle').textContent+' · Wumi’s Animal Sanctuary';
 if(mode==='spenden'){document.querySelector('#recipient').addEventListener('change',paymentMethods);paymentMethods()}
 if(content.querySelector('#inquiry'))prepareForm();
 const share=document.querySelector('#waShare');
 if(share){share.href='https://wa.me/?text='+encodeURIComponent(a.name+' bei Wumi’s Animal Sanctuary: '+shareUrl(a))}
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;content.querySelector('#paneltitle').focus({preventScroll:true});
}
render();
