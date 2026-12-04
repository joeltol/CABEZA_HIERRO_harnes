const icon = name => `<i data-lucide="${name}" class="icon" aria-hidden="true"></i>`;
const photo = (n, alt, cls = '', height = '') => `<img class="photo ${cls}" src="./assets/${n}.webp" alt="${alt}" width="920" height="920"${height ? ` style="height:${height}px"` : ''} loading="lazy">`;
const chip = (text, on = false) => `<span class="chip${on ? ' on' : ''}">${text}</span>`;
const action = (text, secondary = false) => `<span class="ph-button${secondary ? ' secondary' : ''}">${text}</span>`;
const phoneHeader = text => `<div class="ph-top">${icon('arrow-left')}<span>${text}</span>${icon('ellipsis')}</div>`;
const nav = index => `<div class="ph-nav">${['Utforsk', 'Kart', 'Samling', 'Mer'].map((s, i) => `<span class="${i === index ? 'active' : ''}">${icon(['compass', 'map', 'bookmark', 'ellipsis'][i])}${s}</span>`).join('')}</div>`;
const phone = content => `<div class="phone"><div class="status"><span>9:41</span><span class="island"></span><span>▰</span></div><div class="phone-content">${content}</div></div>`;
const mapImage = (height, label = 'Turkart · Flekkefjord') => `<div class="ph-map" style="height:${height}px"><img src="./assets/topokart-flekkefjord.webp" alt="Kartverkets topografiske kart med høydekurver i Flekkefjord"><span class="map-tag">${label}</span><div class="map-controls"><span>+</span><span>−</span></div><a class="map-credit" href="https://www.kartverket.no/til-lands/kart/bygge-inn-kart-pa-nett" target="_blank" rel="noopener noreferrer">© Kartverket</a></div>`;
const profile = () => `<div class="row between space"><b>Høydeprofil</b><span class="example">Eksempel</span></div><svg class="profile" viewBox="0 0 240 90" role="img" aria-label="Illustrativ høydeprofil, ikke målt terreng langs en rute"><path d="M5 72H235M5 42H235M5 12H235" fill="none" stroke="#e3e6de"/><path d="M5 72L25 68 45 54 66 51 90 34 112 38 137 15 160 26 185 41 210 45 235 66V78H5Z" fill="#f0dfd5"/><path d="M5 72L25 68 45 54 66 51 90 34 112 38 137 15 160 26 185 41 210 45 235 66" fill="none" stroke="#a44c2d" stroke-width="2"/></svg><div class="profile-axis"><span>0 km</span><span>1 km</span><span>2 km</span></div>`;
const stats = () => `<div class="stats"><div><b>2,0 km</b><small>Lengde</small></div><div><b>↑ 120 m</b><small>Stigning</small></div><div><b>45 min</b><small>Anslått tid</small></div></div>`;
const card = (n, title, desc) => `<div class="ph-photo-card">${photo(n, title)}<b>${title}</b><small>${desc}</small></div>`;
const screens = [
  {
    id: 1, title: 'Velkommen', group: 'A',
    summary: 'En rolig introduksjon til kunsten, stedet og opplevelsen. Besøkende kan utforske uten å opprette en konto.',
    details: ['Jernhoder er den tydelige avsenderen.', 'Kort fortelling om 107 barn og 107 jernhoder.', 'Pålogging foreslås først når brukeren vil lagre funn.'],
    body: `<div class="welcome">${photo(22, 'Et jernhode i lavkledd fjell')}<span class="brand-over">Jernhoder</span><div class="welcome-copy"><div class="ph-display">Oppdag historiene<br>rundt deg.</div><p>107 jernhoder. Kunst, natur og nye opplevelser i Flekkefjord.</p>${action('Begynn å utforske →')}<span class="guest">Utforsk uten innlogging</span></div></div>`
  },
  {
    id: 2, title: 'Utforsk', group: 'A',
    summary: 'Start med inspirasjon, søk og enkel tilgang til kartet. Hodejakt i andre kommuner er et sekundært valg.',
    details: ['Søk etter sted, tur eller kunstverk.', 'Anbefalinger skal bygge på kvalitetssikrede turdata.', 'Samlingen viser bare egen fremdrift, ikke rangering.'],
    body: `<div class="pad"><div class="row between"><h4>Ut på oppdagelse?</h4>${icon('compass')}</div><p class="muted small space">Finn din neste tur i Flekkefjord.</p><div class="search">${icon('search')} Søk etter sted eller tur</div><div class="row">${chip('Alle', true)}${chip('Fjell')}${chip('Ved sjøen')}</div><div class="progress-card"><div class="row between"><b>24 av 107 funnet</b><span>22 %</span></div><div class="progress"></div></div><div class="mini-title">Inspirasjon til neste tur</div><div class="row">${card(15, 'Blant stein og skog', 'Kunst · Natur')}${card(16, 'Langs fjorden', 'Kunst · Utsikt')}</div><div class="mini-title">Hodejakt i regionen</div><p class="small muted">Oppdag Knaben og Åseral →</p></div>${nav(0)}`
  },
  {
    id: 3, title: 'Topografisk kart', group: 'A',
    summary: 'Et ekte turkart med høydekurver og terrenginformasjon. De illustrerte sirklene fra første versjon er fjernet.',
    details: ['Kartverket leverer det topografiske kartgrunnlaget.', 'Lagvalg og zoom kan prøves i fanen Turkart.', 'De 107 skulpturpunktene legges inn når koordinatene er kontrollert.'],
    body: `${mapImage(365)}<div class="map-sheet overlap"><div class="grab"></div><div class="row between"><b>Flekkefjord</b>${icon('layers')}</div><p class="muted small space">Høydekurver, stier og terreng.</p><div class="row space">${chip('Topo', true)}${chip('Filtrer')}${chip('Liste')}</div><p class="muted small space">Skulpturpunkter kobles til kartet etter kvalitetssikring.</p></div>${nav(1)}`
  },
  {
    id: 4, title: 'Søk og filtre', group: 'A',
    summary: 'Finn en opplevelse som passer formen, tiden og følget. Tilgjengelighet skal beskrives konkret og verifiseres.',
    details: ['Filtrer etter lengde, stigning og vanskelighetsgrad.', 'Beskriv underlag, trinn og stigning, ikke bare «tilgjengelig».', 'Jernhoder er valgt som standard; andre hodejakter kan slås på.'],
    body: `${phoneHeader('Tilpass turen')}<div class="pad"><div class="mini-title">Vanskelighetsgrad</div><div class="row">${chip('Lett', true)}${chip('Middels')}${chip('Krevende')}</div><div class="mini-title">Turlengde</div><div class="fake-slider"></div><div class="row between muted"><span>0 km</span><span>Inntil 5 km</span></div><div class="mini-title">Samlet stigning</div><div class="row">${chip('Under 100 m', true)}${chip('100–300 m')}</div><div class="mini-title">Tilgjengelighet</div><div class="row wrap">${chip('Barnevennlig', true)}${chip('Barnevogn')}${chip('Rullestol')}</div><div class="mini-title">Prosjekt</div><div class="row wrap">${chip('Jernhoder', true)}${chip('Knaben')}${chip('Åseral')}</div>${action('Vis aktuelle turer')}</div>`
  },
  {
    id: 5, title: 'Kunstverk og turdetaljer', group: 'B',
    summary: 'Kunsthistorien og den praktiske turinformasjonen samles på ett sted. Fotografiet får hovedrollen.',
    details: ['Foto, kunstnerens fortelling og gradvise hint.', 'Lengde, samlet stigning og tidsanslag vises hver for seg.', 'Informasjon om adkomst må verifiseres før publisering.'],
    body: `${photo(14, 'Jernhode i en bergvegg', '', 180)}<div class="pad"><span class="example">Eksempeltur</span><h4 class="space">Et ansikt i fjellet</h4><p class="muted small space">Kunst av Christian Sunde</p>${stats()}<div class="tabs"><b class="on">Om</b><span>Turen</span><span>Bilder</span></div><p class="small muted">Se nærmere på steinen. Et lite ansikt gir stedet en ny historie.</p><div class="row space">${chip('Natur')}${chip('Kunst')}</div>${action('Se tur og høydeprofil →')}</div>`
  },
  {
    id: 6, title: 'Tur og høydeprofil', group: 'B',
    summary: 'Gjør det lettere å vurdere turen før avreise. Høydeprofilen er tydelig merket som et eksempel, ikke en målt rute.',
    details: ['Kartgrunnlaget er geografisk korrekt.', 'Eksempelprofilen viser foreslått UI; et ekte GPS-spor må erstatte den.', 'Parkering, underlag og adkomst må registreres for hver rute.'],
    body: `${mapImage(175, 'Planlegg turen')}<div class="pad"><h4>Se terrenget før du går</h4>${profile()}${stats()}<p class="small muted">Rute, adkomst og turdata skal kvalitetssikres før lansering.</p>${action('Åpne turvisning →')}</div>`
  },
  {
    id: 7, title: 'Underveis på turen', group: 'B',
    summary: 'En oversiktlig turvisning med terreng, hint og enkel tilgang til registrering. GPS og ruteføring er foreslåtte funksjoner.',
    details: ['Posisjon skal aldri vises som mer presis enn den er.', 'Offlinekart og varsling om avvik krever teknisk utvikling.', 'Tilgang til kamera eller posisjon skal være frivillig og forklares.'],
    body: `${mapImage(330, 'Turvisning · skisse')}<div class="map-sheet overlap"><div class="grab"></div><div class="row between"><b>Se deg rundt</b>${icon('compass')}</div><p class="small muted space">Hint: Se etter det lille ansiktet mellom steinene.</p><span class="example space">Ingen aktiv GPS-rute</span>${action('Registrer et funn')}${action('Avslutt turvisning', true)}</div>`
  },
  {
    id: 8, title: 'Registrer funn', group: 'B',
    summary: 'Et enkelt registreringssteg med QR der dette finnes. Alternativ dokumentasjon kan brukes der kunstverket ikke har en kode.',
    details: ['QR-lenker kan knyttes til DQRSocial.', 'Foto og posisjon må bare brukes med samtykke.', 'Kameraet aktiveres ikke i denne skissen; bakgrunnen er et av de leverte bildene.'],
    body: `<div class="scanner">${photo(19, 'Et lite skulpturhode i en steinmur')}<div class="scan-top"><h4>Registrer funnet ditt</h4><p class="small space">Skann QR-koden der det finnes en.</p></div><div class="scan-frame"></div><div class="scan-footer"><span class="example">Kameravisning · skisse</span><p class="small space">Ingen QR-kode? Bruk alternativ registrering.</p>${action('Registrer med bilde')}${action('Avbryt', true)}</div></div>`
  },
  {
    id: 9, title: 'Funnet og deling', group: 'C',
    summary: 'Feir oppdagelsen med et eget bilde og en enkel delingsmal. Brukeren velger selv om opplevelsen skal deles.',
    details: ['Funn knyttes til en personlig samling.', 'Deling skal skje via en aktiv handling, aldri automatisk.', 'Delingsmalen bruker Jernhoder som avsender og #finnhodet som emneknagg.'],
    body: `<div class="pad success"><div class="checkmark">${icon('check')}</div><h4>Et nytt ansikt funnet!</h4><p class="muted small space">25 av 107 i samlingen din</p>${photo(21, 'Skulpturhode i en stein ved vannet')}<div class="mini-title">En liten oppdagelse å dele.</div><p class="small muted">Jernhoder · #finnhodet</p>${action('Lag et delingskort')}${action('Til samlingen min', true)}<span class="example space">Fremdrift er eksempeldata</span></div>`
  },
  {
    id: 10, title: 'Min samling', group: 'C',
    summary: 'En personlig oversikt over funn og det som gjenstår. Bilder gir samlingen verdi som minne, ikke bare som teller.',
    details: ['Jernhoder har en egen fremdrift på 107.', 'Andre hodeprosjekter holdes atskilt fra hovedsamlingen.', 'Antall hoder i Knaben og Åseral skal hentes fra oppdaterte registre, ikke faste antakelser.'],
    body: `<div class="pad"><h4>Min samling</h4><div class="ring"><b>25 / 107</b><span class="muted small">jernhoder</span></div><div class="tabs"><span class="on">Alle</span><span>Funnet</span><span>Mangler</span></div><div class="photo-grid">${[14,16,19,20,21,22].map(n => `<div>${photo(n, 'Fotografi fra jernhodeprosjektet')}<span>✓</span></div>`).join('')}</div><div class="mini-title">Andre hodejakter</div><div class="ph-list">Knaben <span class="muted">Se egen samling →</span></div><div class="ph-list">Åseral <span class="muted">Se egen samling →</span></div></div>${nav(2)}`
  },
  {
    id: 11, title: 'Oppdag sammen', group: 'C',
    summary: 'Lag, skoleklasser og familier deler en opplevelse og et mål. Fellesskapet er viktigere enn hvem som finner flest.',
    details: ['Invitasjon med lagkode foreslås.', 'Ingen offentlig rangering av barn eller enkeltpersoner.', 'Skole- og familiebruk krever alderstilpasset personvern.'],
    body: `<div class="pad"><h4>Oppdag sammen</h4><p class="small muted space">Små funn. Felles minner.</p><div class="challenge">${photo(15, 'Et skulpturhode nesten skjult i en stor stein')}<b>Familiens helgetur</b><p class="small muted space">Et felles mål: oppdag 5 hoder.</p><div class="progress"><i style="width:60%"></i></div><p class="small muted space">3 av 5 · eksempel</p></div><div class="mini-title">Minner fra turene</div><div class="badges"><span>${icon('compass')}Første funn</span><span>${icon('mountain')}Ut på tur</span><span>${icon('users')}Sammen</span></div>${action('Opprett en felles utfordring')}</div>${nav(3)}`
  },
  {
    id: 12, title: 'Hodejakt i regionen', group: 'C',
    summary: 'Hodejakt er en modul inne i Jernhoder. Den åpner for flere opplevelser av Christian Sundes kunst i regionen.',
    details: ['Jernhoder i Flekkefjord beholder hovedidentiteten.', 'Knaben i Kvinesdal og Åseral får egne prosjektsider.', 'Bildet i skissen er illustrasjon fra det leverte materialet, ikke et dokumentert Knaben- eller Åseral-foto.'],
    body: `${photo(17, 'Et lite skulpturhode i en bergvegg over vannet', '', 160)}<div class="pad"><h4>Hodejakt i regionen</h4><p class="small muted space">Flere steder. Samme nysgjerrighet.</p><div class="region"><span class="num">107</span><div><b>Jernhoder</b><small>Flekkefjord · hovedprosjekt</small></div></div><div class="region"><span class="num">01</span><div><b>Knaben</b><small>Kvinesdal · kunst og gruvehistorie</small></div></div><div class="region"><span class="num">02</span><div><b>Åseral</b><small>Oppdag flere hodeprosjekter</small></div></div><span class="ph-link">Om Christian Sunde →</span></div>${nav(3)}`
  },
  {
    id: 13, title: 'Støttespillere', group: 'D',
    summary: 'En egen side takker Flekkefjord Sparebank. Logoen er original, liten og uendret, med god luft rundt.',
    details: ['Tilgjengelig fra Mer og en diskret henvisning på forsiden.', 'Kun én bank er vist; ingen andre sponsorforhold er lagt til.', 'Ingen annonsebannere, sponsorpopuper eller banklogoer på kartet.'],
    body: `<div class="sponsor-phone">${photo(16, 'Skulpturhode ved fjorden', 'sponsor-photo')}<div class="pad"><h4>Sammen om<br>lokale opplevelser.</h4><p class="small muted space">Takk til vår støttespiller, som bidrar til kunst, turglede og fellesskap.</p><img class="bank-logo" src="./assets/flekkefjord-sparebank.svg" alt="Flekkefjord Sparebank" width="168" height="50"><p class="small muted">Med støtte fra Flekkefjord Sparebank.</p><span class="ph-link">Om støttespilleren ↗</span></div>${nav(3)}</div>`
  }
];
const groups = [
  ['A','Oppdag og velg','En god start for både lokale og besøkende.'],
  ['B','Planlegg og opplev','Tydelig terreng, turinformasjon og registrering.'],
  ['C','Samle og del','Personlige minner og felles opplevelser.'],
  ['D','Støttespillere','Diskret synlighet. Lokal forankring.']
];
const board = s => `<article class="artboard" id="screen-${s.id}"><div class="artboard-title"><span>${String(s.id).padStart(2,'0')}</span><h3>${s.title}</h3></div><div class="phone-stage">${phone(s.body)}</div><p class="artboard-note">${s.summary}</p><button class="artboard-open" data-open-screen="${s.id}">Åpne skjerm ${String(s.id).padStart(2,'0')} ↗</button></article>`;
document.getElementById('boards').innerHTML = groups.map(([key, title, description]) => `<section class="board-group"><div class="group-title"><span>${key}</span><h2>${title}</h2><p>${description}</p></div>${key === 'D' ? `<div class="sponsor-board">${board(screens[12])}<div class="sponsor-board-text"><p class="eyebrow">SKJERM 13 / NY I DENNE VERSJONEN</p><h3>En tydelig takk.<br>En rolig plassering.</h3><p>Flekkefjord Sparebank får en egen støttespillerside. På forsiden er omtalen liten, og i kartet er det kunsten og turen som får all oppmerksomheten.</p><p>Bankens originale blå logo beholdes uendret. Ingen andre sponsorer er lagt til.</p><a href="#sponsor" class="text-link">Åpne støttespillersiden →</a></div></div>` : `<div class="board-grid">${screens.filter(s=>s.group===key).map(board).join('')}</div>`}</section>`).join('');
function drawIcons(){if(window.lucide) window.lucide.createIcons({attrs:{'stroke-width':1.6}})}
drawIcons();

let currentScreen = 1;
const dialog = document.getElementById('screen-dialog');
function fillDialog(id){
  currentScreen=id;
  const s=screens[id-1];
  document.getElementById('dialog-title').textContent=`${String(id).padStart(2,'0')} · ${s.title}`;
  document.getElementById('dialog-content').innerHTML=phone(s.body)+`<div class="dialog-description"><p class="eyebrow">VISUELL UI-SKISSE</p><h2>${s.title}</h2><p>${s.summary}</p><ul>${s.details.map(d=>`<li>${d}</li>`).join('')}</ul><p class="small">Knapper i mobilrammen viser planlagte funksjoner. Bruk Forrige og Neste for å bla i skissene.</p>${[3,6,7].includes(id)?'<a class="text-link dialog-link" href="#kart">Prøv det interaktive kartet →</a>':''}${id===13?'<a class="text-link dialog-link" href="#sponsor">Åpne støttespillersiden →</a>':''}</div>`;
  document.getElementById('screen-counter').textContent=`${id} av ${screens.length}`;
  document.getElementById('prev-screen').disabled=id===1;
  document.getElementById('next-screen').disabled=id===screens.length;
  drawIcons();
}
document.addEventListener('click',e=>{
  const opener=e.target.closest('[data-open-screen]');
  if(opener){fillDialog(Number(opener.dataset.openScreen));dialog.showModal();}
  if(e.target.closest('.dialog-link'))dialog.close();
});
document.getElementById('dialog-close').onclick=()=>dialog.close();
document.getElementById('prev-screen').onclick=()=>{if(currentScreen>1)fillDialog(currentScreen-1)};
document.getElementById('next-screen').onclick=()=>{if(currentScreen<screens.length)fillDialog(currentScreen+1)};
const sources=document.getElementById('sources-dialog');
document.getElementById('source-addresses').innerHTML=[...sources.querySelectorAll('li a')].map(a=>`<p style="overflow-wrap:anywhere"><strong>${a.textContent}</strong><br><span>${a.href}</span></p>`).join('');
document.getElementById('sources-open').onclick=()=>sources.showModal();
document.getElementById('sources-close').onclick=()=>sources.close();
for(const d of [dialog,sources])d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});

let map, layer, initialMapLoaded=false;
let currentLayer='topo';
const mapCenter=[58.301,6.652];
const status=document.getElementById('map-status');
function failure(){
  if(!initialMapLoaded){status.textContent='Karttjenesten svarte ikke. Et lokalt kartutsnitt vises nedenfor.';document.querySelector('.map-fallback').hidden=false;document.getElementById('live-map').style.display='none';}
}
function setLayer(type){
  currentLayer=type;
  if(layer)map.removeLayer(layer);
  status.textContent='Laster kart fra Kartverket …';
  layer=L.tileLayer(`https://cache.kartverket.no/v1/wmts/1.0.0/${type}/default/webmercator/{z}/{y}/{x}.png`,{
    minZoom:5,maxZoom:18,attribution:'&copy; <a href="https://www.kartverket.no/til-lands/kart/bygge-inn-kart-pa-nett" target="_blank" rel="noopener noreferrer">Kartverket</a>'
  });
  let hadSuccess=false,hadError=false;
  layer.on('tileload',()=>{hadSuccess=true;initialMapLoaded=true;document.querySelector('.map-fallback').hidden=true;document.getElementById('live-map').style.display='block';});
  layer.on('tileerror',()=>{hadError=true;status.textContent='Enkelte kartfliser kunne ikke lastes. Prøv et annet kartlag eller zoomnivå.';});
  layer.on('load',()=>{if(hadSuccess)status.textContent=hadError?'Kartet er delvis lastet. Prøv et annet utsnitt ved manglende fliser.':'© Kartverket · Topografisk kart med høydekurver · Ingen verifiserte skulpturpunkter lagt inn.';else failure()});
  layer.addTo(map);
  document.getElementById('color-map').classList.toggle('selected',type==='topo');
  document.getElementById('gray-map').classList.toggle('selected',type==='topograatone');
  document.getElementById('color-map').setAttribute('aria-pressed',String(type==='topo'));
  document.getElementById('gray-map').setAttribute('aria-pressed',String(type==='topograatone'));
}
function initMap(){
  if(map){map.invalidateSize();return}
  if(!window.L){failure();return}
  map=L.map('live-map',{scrollWheelZoom:false}).setView(mapCenter,14);
  map.zoomControl.setTitle?.({zoomInTitle:'Zoom inn',zoomOutTitle:'Zoom ut'});
  const zIn=document.querySelector('.leaflet-control-zoom-in'),zOut=document.querySelector('.leaflet-control-zoom-out');
  zIn.title='Zoom inn';zIn.setAttribute('aria-label','Zoom inn');zOut.title='Zoom ut';zOut.setAttribute('aria-label','Zoom ut');
  L.control.scale({imperial:false,maxWidth:120}).addTo(map);
  setLayer('topo');
  setTimeout(()=>{if(!initialMapLoaded)failure()},15000);
}
document.getElementById('color-map').onclick=()=>{if(map)setLayer('topo')};
document.getElementById('gray-map').onclick=()=>{if(map)setLayer('topograatone')};
document.getElementById('reset-map').onclick=()=>{if(map)map.setView(mapCenter,14)};
function route(){
  const name=['presentasjon','ui','kart','sponsor'].includes(location.hash.slice(1))?location.hash.slice(1):'presentasjon';
  document.querySelectorAll('main>.page').forEach(p=>p.hidden=p.id!==name);
  document.querySelectorAll('[data-tab]').forEach(a=>{a.classList.toggle('active',a.dataset.tab===name);if(a.dataset.tab===name)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  document.title=`Jernhoder | ${{presentasjon:'Presentasjon',ui:'UI-kart',kart:'Turkart',sponsor:'Støttespillere'}[name]}`;
  window.scrollTo(0,0);
  if(name==='kart')requestAnimationFrame(initMap);
}
window.addEventListener('hashchange',route);
route();
