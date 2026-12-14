
    const icons = {
      search: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
      download: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
      sliders: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>',
      back: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>',
      right: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>',
      info: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16.5"/><circle cx="12" cy="7.8" r="1" fill="currentColor" stroke="none"/></svg>',
      pin: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
      layers: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
      share: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>',
      compass: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
      users: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
      mountain: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>',
      message: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
      heart: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
      check: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="20 6 9 17 4 12"/></svg>',
      bookmark: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>',
      plus: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
      // Glifos de colección: rombo macizo (Jernhoder) y lente abierta (Hidden heads).
      jernhoder: '<svg class="collection-glyph glyph-jernhoder" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1.2 10.8 6 6 10.8 1.2 6Z" fill="currentColor"/></svg>',
      hiddenHead: '<svg class="collection-glyph glyph-hidden" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><circle cx="5.1" cy="5.1" r="3.3"/><path d="M7.6 7.6 10.4 10.4"/></svg>',
      // F20: pestaña Mer + pictogramas GPS compactos (estilo UT/Google).
      menu: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>',
      locateOutline: '<svg class="icon gps-icon-outline" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/></svg>',
      locateFilled: '<svg class="icon gps-icon-fill" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><circle cx="12" cy="12" r="7" fill="currentColor"/><circle cx="12" cy="12" r="3" fill="#fff" stroke="none"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/></svg>',
      close: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>'
    };

    // Real Flekkefjord Jernhoder photography from ./assets/
    function sculptureArtwork(variant = 1, height = 180) {
      const photos = [
        './assets/14.webp',
        './assets/16.webp',
        './assets/15.webp',
        './assets/21.webp',
        './assets/22.webp'
      ];
      const src = photos[(variant - 1) % photos.length];
      return `<img src="${src}" alt="Jernhode skulptur i Flekkefjord" onerror="this.onerror=null;this.style.opacity='0'" style="width:100%;height:${height}px;object-fit:cover;display:block">`;
    }

    const initialTrails = [
      {
        id: 'stein-og-skog',
        lat: 58.3039,
        lng: 6.6653,
        title: 'Blant stein og skog',
        area: 'Fjell',
        difficulty: 'Lett',
        km: 2.0,
        ascent: 120,
        minutes: 45,
        accessibility: ['Barnevennlig'],
        headTitle: 'Et ansikt i fjellet',
        artist: 'Christian Sunde',
        artVariant: 1,
        found: true,
        hint: 'Se etter det lille ansiktet mellom steinene og mosen langs stien.',
        story: 'Stien stiger jevnt gjennom skog og berg. Christian Sundes støpejernshode blir først synlig når blikket søker inn i detaljene i fjellet.',
        elevation: [24, 38, 62, 78, 95, 118, 120, 102, 74, 48],
        guestbook: [
          { author: 'Familien Solberg', date: 'I går', text: 'Fant det på første forsøk! Nydelig lys mellom trærne.' },
          { author: 'Marte K.', date: '3 dager siden', text: 'Hilsen fra Flekkefjord – fin søndagstur.' }
        ],
        reviews: [
          { author: 'Marte K.', surface: 'Tørt og fint', kidFriendly: true, perceivedDiff: 'Lett', note: 'Fin søndagstur med barn på 6 og 9 år. Tydelig sti.' },
          { author: 'Anders L.', surface: 'Tørt og fint', kidFriendly: true, perceivedDiff: 'Lett', note: 'Gøy å lete etter hodet blant steinene!' },
          { author: 'Siri H.', surface: 'Noe glatt', kidFriendly: true, perceivedDiff: 'Middels', note: 'Litt bratt siste stykket etter regn, men overkommelig.' },
          { author: 'Jonas B.', surface: 'Tørt og fint', kidFriendly: true, perceivedDiff: 'Lett', note: 'Veldig fin utsikt på toppen.' }
        ]
      },
      {
        id: 'svaberg-fjord',
        lat: 58.2925,
        lng: 6.6395,
        title: 'Langs fjorden og svaberg',
        area: 'Ved sjøen',
        difficulty: 'Lett',
        km: 1.4,
        ascent: 45,
        minutes: 30,
        accessibility: ['Barnevennlig', 'Barnevogn'],
        headTitle: 'Skulptur ved vannkanten',
        artist: 'Christian Sunde',
        artVariant: 2,
        found: true,
        hint: 'Se mot berget like over vannlinjen der svaberget møter sjøen.',
        story: 'Et rolig kyststrekk med utsikt over fjorden. Skulpturen sitter diskret i fjellet og inviterer til å stoppe opp uten hastverk.',
        elevation: [12, 18, 26, 22, 35, 41, 29, 19, 14, 8],
        guestbook: [
          { author: 'Kari & Theo', date: '2 dager siden', text: 'Utrolig flott utsikt over fjorden herfra.' }
        ],
        reviews: [
          { author: 'Kari S.', surface: 'Tørt og fint', kidFriendly: true, perceivedDiff: 'Lett', note: 'Fungerte fint med sportsvogn helt frem til utsiktspunktet.' },
          { author: 'Henrik T.', surface: 'Tørt og fint', kidFriendly: true, perceivedDiff: 'Lett', note: 'Kort og nydelig kveldstur langs fjorden.' },
          { author: 'Lene M.', surface: 'Tørt og fint', kidFriendly: true, perceivedDiff: 'Lett', note: 'Perfekt første møte med jernhodene.' }
        ]
      },
      {
        id: 'hoyde-utsikt',
        lat: 58.315,
        lng: 6.688,
        title: 'Åpen hei og utsyn',
        area: 'Fjell',
        difficulty: 'Middels',
        km: 3.4,
        ascent: 210,
        minutes: 75,
        accessibility: ['Barnevennlig'],
        headTitle: 'Vokter i høyden',
        artist: 'Christian Sunde',
        artVariant: 3,
        found: false,
        hint: 'Følg ryggen mot det åpne partiet der vinden tar litt mer tak.',
        story: 'En tur for deg som vil ha litt mer høyde og vid horisont over landskapet rundt Flekkefjord.',
        elevation: [40, 68, 96, 134, 165, 192, 210, 175, 120, 82],
        guestbook: [
          { author: 'Olav R.', date: '1 uke siden', text: 'Frisk vind på toppen, vel verdt turen!' }
        ],
        reviews: [
          { author: 'Olav R.', surface: 'Tørt og fint', kidFriendly: true, perceivedDiff: 'Middels', note: 'God stigning, men fantastisk utsyn over fjorden.' },
          { author: 'Ingrid V.', surface: 'Noe glatt', kidFriendly: false, perceivedDiff: 'Middels', note: 'Anbefaler gode tursko; ikke egnet for vogn.' }
        ]
      },
      {
        id: 'bynaer-promenade',
        lat: 58.298,
        lng: 6.656,
        title: 'Rolig rundtur ved vannet',
        area: 'Ved sjøen',
        difficulty: 'Lett',
        km: 1.1,
        ascent: 18,
        minutes: 25,
        accessibility: ['Barnevennlig', 'Barnevogn', 'Rullestol'],
        headTitle: 'Ansikt ved bryggekanten',
        artist: 'Christian Sunde',
        artVariant: 4,
        found: false,
        hint: 'Hold blikket lavt langs mur og stein der vannet beveger seg rolig.',
        story: 'Tilrettelagt for en kort og tilgjengelig tur der flere kan delta sammen på egne premisser.',
        elevation: [4, 6, 9, 12, 15, 18, 14, 10, 7, 5],
        guestbook: [
          { author: 'Torill N.', date: '4 dager siden', text: 'Veldig tilgjengelig og fin liten runde.' }
        ],
        reviews: [
          { author: 'Torill N.', surface: 'Tørt og fint', kidFriendly: true, perceivedDiff: 'Lett', note: 'Jevnt dekke hele veien, veldig tilgjengelig for alle.' },
          { author: 'Espen G.', surface: 'Tørt og fint', kidFriendly: true, perceivedDiff: 'Lett', note: 'Fin liten runde med besteforeldre og barnebarn.' }
        ]
      }
    ];

    // ---------- HiddenHeads: capítulos y colecciones hermanas ----------
    const CHAPTER_CONFIG = {
      id: 'flekkefjord',
      title: 'Jernhoder',
      place: 'Flekkefjord',
      artist: 'Christian Sunde',
      total: 107,
      parentBrand: 'HiddenHeads'
    };
    const PROGRESS_KEY = 'hiddenheads_progress_v1.' + CHAPTER_CONFIG.id;
    const HIDDENHEADS_CHAPTERS = [
      { id: 'flekkefjord', name: 'Flekkefjord', subtitle: 'chapter.flekkefjordSub', total: 107, current: true, url: '' },
      { id: 'knaben', name: 'Knaben', subtitle: 'chapter.knabenSub', total: null, url: 'https://dqrsocial.com/visitknaben/hodejakt.html' },
      { id: 'aseral', name: 'Åseral', subtitle: 'chapter.aseralSub', total: null, url: 'https://dqrsocial.com/visitaseral/hodejakt.html' },
      { id: 'rodloper', name: 'Rødløper', subtitle: 'chapter.rodloperSub', total: null, url: 'https://dqrsocial.com/visitflekkefjord/hodejakt.html' }
    ];

    // ---------- Distancia: ocho pasos y «Alle» ----------
    // Tabla única del selector. `null` = sin límite («Alle») y es el valor por
    // defecto: la app enseña todo el municipio hasta que el usuario acota.
    const DISTANCE_STEPS = [1, 2, 5, 10, 20, 35, 50, null];

    function distanceStepIndex(value) {
      const index = DISTANCE_STEPS.findIndex(step => step === value);
      return index === -1 ? DISTANCE_STEPS.length - 1 : index;
    }

    // ---------- Textos (i18n) ----------
    // Todo el texto NUEVO o MODIFICADO en v16 sale de aquí: añadir `en`/`de` será
    // añadir otra tabla y elegirla en `t()`, sin tocar las plantillas. Los textos
    // heredados que esta tarjeta no toca siguen en su sitio.
    const I18N = {
      no: {
        locale: 'nb-NO',
        letHer: 'Let her',
        directions: 'Veibeskrivelse',
        shareFromHead: 'Del oppdagelsen',
  infoTitle: 'Mer info',
  infoWeather: 'Vær her',
  infoWeatherOff: 'Vær ikke tilgjengelig uten nett',
  infoClose: 'Lukk',
        nearBarTitle: 'Du er i nærheten. Se deg rundt i steinen.',
        nearBarFound: 'Du er ved et funnet jernhode',
        nearBarFoundTag: 'Allerede i samlingen',
        nearBarClose: 'Lukk varsel',
        foundCta: 'Jeg fant hodet!',
        foundCtaFound: 'Vis i samlingen',
        foundTooFar: 'Gå nærmere: du er {meters} m unna. Du må være innenfor {limit} m for å registrere funnet.',
        revealKicker: 'Funnet',
        revealShare: 'Del oppdagelsen',
        revealSave: 'Fortsett å utforske',
        revealClose: 'Lukk',
        revealFoundNote: 'Lagt til i samlingen din',
        nextHead: 'Neste hode er {minutes} min unna',
        allNearbyFound: 'Alle hoder i nærheten er funnet',
        spotlightKickerNear: 'Nærmeste jernhode',
        spotlightKicker: 'Et jernhode å finne',
        spotlightCta: 'Finn denne nå',
        seeOnMap: 'Se på kartet →',
        shareAction: 'Del',
        shareDownload: 'Last ned',
        sharePhoto: 'Bruk eget bilde',
        shareLead: 'Jeg fant {number}',
  shareSecondary: '{number} · {zone}',
        shareTitle: 'Jeg fant {number} · {name}',
        shareCanvasAlt: 'Delbart kort fra Jernhoder',
        shareCaption: 'Jeg fant {number} · {name} i Flekkefjord. #finnhodet',
        shareFooter: 'jernhoder.no · #finnhodet',
        shareStamp: 'Jernhoder · Flekkefjord',
        shareProgress: '{found} / {total}',
        shareShared: 'Delt',
        shareDownloaded: 'Bildet er lastet ned',
        shareFailed: 'Kunne ikke dele bildet. Prøv «Last ned».',
        shareClose: 'Lukk',
        'nav.velkommen': 'Velkommen',
        'nav.utforsk': 'Utforsk',
        'nav.kart': 'Topografisk kart',
        'nav.filtre': 'Søk og filtre',
        'nav.detaljer': 'Kunstverk og funn',
        'nav.profil_rute': 'Høydeprofil',
        'nav.underveis': 'Underveis',
        'nav.funnet': 'Funnet og deling',
        'nav.samling': 'Min samling',
        'nav.sammen': 'Oppdag sammen',
        'nav.region': 'Hodejakt i regionen',
        'nav.sponsor': 'Støttespillere',
        'nav.profil': 'Min profil',
        'nav.bucketlist': 'Ønskeliste',
        'filter.title': 'Filtrer hoder',
        'filter.area': 'Område',
        'filter.difficulty': 'Vanskelighetsgrad',
        'filter.accessibility': 'Tilgjengelighet',
        'filter.maxDistance': 'Maks avstand',
        'filter.all': 'Alle',
        'filter.mountain': 'Fjell',
        'filter.seaside': 'Ved sjøen',
        'filter.easy': 'Lett',
        'filter.medium': 'Middels',
        'filter.child': 'Barnevennlig',
        'filter.stroller': 'Barnevogn',
        'filter.wheelchair': 'Rullestol',
        'filter.show': 'Vis {count} hoder som passer',
        'filter.trailCount': 'Hoder som passer ({count})',
        'filter.status': 'Status',
        'filter.notFound': 'Ikke funnet',
        'filter.found': 'Funnet',
        'filter.access': 'Adkomst',
        'access.easy': 'Lett',
        'access.terrain': 'Sti og terreng',
        'access.demanding': 'Krevende',
        'filter.nearMe': 'Nær meg',
        'filter.nearMeHint': 'Viser hoder innen 2 km fra posisjonen din.',
        'filter.showHeads': 'Vis {count} hoder',
        'filter.ironHeads': 'Jernhoder',
        'filter.hiddenHeads': 'Hidden heads',
        'focus.clear': 'Fjern filter',
        'focus.gpsNeeded': 'Slå på posisjon for å bruke Nær meg.',
        'focus.cleared': 'Filtre nullstilt',
        'welcome.title': 'Skjulte skulpturer i virkelige omgivelser',
        'welcome.sub': 'Jernhoder i Flekkefjord er kapittel 1 i det globale nettverket HiddenHeads. Finn skulpturene der de står – i byrom, kyst og natur.',
        'welcome.accountCta': 'Opprett konto / Logg inn',
        'welcome.accountBenefit': 'Ta vare på funnene dine på tvers av enheter.',
        'install.title': 'Legg til på hjemskjermen',
        'install.subtitle': 'Åpne som app uten å søke i nettleseren.',
        'install.iosTitle': 'Legg til på Hjem-skjermen',
        'install.iosStep1': 'Trykk på Del-ikonet nederst (firkant med pil opp).',
        'install.iosStep2': 'Velg «Legg til på Hjem-skjermen».',
        'install.androidTitle': 'Legg til på startskjermen',
        'install.androidStep1': 'Trykk på ⋮-menyen øverst til høyre.',
        'install.androidStep2': 'Velg «Legg til på startskjermen» eller «Installer app».',
        'install.gotIt': 'Skjønner',
        'account.keepTitle': 'Ta vare på samlingen din',
        'account.keepText': 'Opprett en konto for å ta vare på funnene dine på tvers av enheter.',
        'account.dismiss': 'Lukk',
        'funnet.title': 'Du fant det!',
        'funnet.sub': '{found} av {total} jernhoder er nå i samlingen din.',
        'funnet.hint': 'Hint',
        'funnet.share': 'Del funnet (#finnhodet #hiddenheads)',
        'funnet.details': 'Se verket i detaljer',
        'funnet.collection': 'Gå til samlingen min',
        'funnet.saveAccount': 'Ta vare på progresjonen med en konto',
        'utforsk.title': 'Ut på oppdagelse?',
        'utforsk.sub': '107 jernhoder gjemt i stein, skog og byrom rundt Flekkefjord.',
        'utforsk.search': 'Søk etter sted eller Hidden Head …',
        'utforsk.found': '{found} av {total} funnet',
        'utforsk.allFilters': 'Alle filtre',
        'utforsk.showAll': 'Vis alle Hidden Heads',
        'utforsk.matching': 'Hidden Heads som passer ({count})',
        'utforsk.empty': 'Ingen Hidden Heads matcher valget akkurat nå.',
        'utforsk.showMap': 'Vis treff på kartet',
        'tab.utforsk': 'Utforsk',
        'tab.kart': 'Kart',
        'tab.samling': 'Samling',
        'tab.profil': 'Min profil',
        'tab.navLabel': 'Hovednavigasjon',
        'map.gpsOff': 'GPS av',
        'map.turnOnGps': 'Slå på GPS',
        'map.turnOff': 'Slå av',
        'map.myPosition': 'Min posisjon',
        'map.saveOffline': 'Lagre kart uten nett',
        'map.saved': 'Kartet er lagret',
        'map.saving': 'Lagrer kartet …',
        'account.transferTitle': 'Overfør fremgang',
        'account.transferText': 'Flytt funn og ønskeliste til appen med en kode.',
        'account.transferCreate': 'Lag overføringskode',
        'account.transferClaim': 'Skriv inn kode',
        'account.syncText': 'Synkroniser mellom enheter, eller overfør fremgang til appen — uten krav om konto.',
        'account.dataTitle': 'Dine data (GDPR)',
        'account.dataText': 'Last ned dataene dine, eller slett kontoen.',
        'account.transferCodeTitle': 'Din overføringskode',
        'account.transferValid': 'Gyldig i 15 min.',
        'account.transferCopy': 'Kopier kode',
        'common.back': 'Tilbake',
        'profile.defaultName': 'Utforsker i Flekkefjord',
        'profile.defaultRole': 'Lokal hodejeger · Familie',
        'profile.nameLabel': 'Ditt visningsnavn',
        'profile.reviewFallback': 'Bekreftet',
        'profile.planTitle': 'Planlegging og fellesskap',
        'profile.bucketTitle': 'Ønskeliste',
        'profile.bucketCount': '{count} planlagte hoder',
        'profile.sammenSub': 'Felles mål for familie og skoleklasse',
        'profile.regionSub': 'Flekkefjord, Knaben (Kvinesdal) og Åseral',
        'profile.settingsTitle': 'Tilpasninger',
        'profile.hintsTitle': 'Vis hint automatisk på hodejakt',
        'profile.hintsSub': 'Viser ledetråd når du åpner et hode',
        'profile.contrastTitle': 'Høyere tekstkontrast',
        'profile.contrastSub': 'Tydeligere lesbarhet utendørs i sollys',
        'profile.alertsTitle': 'Varsler om nye jernhoder',
        'profile.alertsSub': 'Én enkel tillatelse — kan slås av når som helst',
        'profile.storageTitle': 'Lokal lagring · Klar uten dekning',
        'profile.storageSub': 'Ingen tvungen innlogging · lagres direkte på enheten',
        'profile.reset': 'Nullstill',
        'profile.backupTitle': 'Sikkerhetskopi',
        'profile.backupOptional': 'Valgfritt',
        'profile.backupText': 'Ta med samlingen til en ny telefon, eller gjenopprett den etter reinstallasjon.',
        'profile.backupExport': 'Kopier sikkerhetskopi',
        'profile.backupImport': 'Gjenopprett',
        'profile.version': 'Versjon: {version}',
        'bucket.topTitle': 'Ønskeliste',
        'bucket.export': 'Eksporter',
        'bucket.screenTitle': 'Planlagte hoder',
        'bucket.sub': 'Lagre jernhoder, stier og steder du vil oppleve i Flekkefjord og regionen.',
        'bucket.doneTitle': 'Fullført på listen',
        'bucket.count': '{done} av {total}',
        'bucket.placeholder': 'Legg til hode eller sted (f.eks. Hidra) …',
        'bucket.addLabel': 'Nytt hode',
        'bucket.add': 'Legg til',
        'bucket.markDone': 'Marker som fullført',
        'bucket.remove': 'Fjern',
        'sammen.title': 'Oppdag sammen',
        'sammen.screenTitle': 'Felles oppdagelser',
        'sammen.sub': 'Familier, skoleklasser og lag deler opplevelser og minner — uten individuelle resultatlister.',
        'sammen.familyTitle': 'Familiens hodejakt',
        'sammen.count': '{count} av 5',
        'sammen.register': '+ Registrer felles funn',
        'sammen.met': 'Felles mål fullført ✓',
        'sammen.memories': 'Minner',
        'sammen.firstFind': 'Første funn',
        'sammen.outHunting': 'Ut på hodejakt',
        'sammen.together': 'Sammen',
        'region.topTitle': 'Regionen',
        'region.title': 'Hodejakt i regionen',
        'region.sub': 'Jernhoder er kapittel 1 i HiddenHeads. Utforsk søstersamlingene.',
        'sponsor.topTitle': 'Støttespillere',
        'sponsor.title': 'Sammen om lokale opplevelser',
        'sponsor.sub': 'Diskret lokal forankring som gjør kunst- og naturopplevelser tilgjengelige for flere.',
        'sponsor.text': 'Med støtte fra Flekkefjord Sparebank kan vi lage en rolig, reklamefri opplevelse for innbyggere og besøkende.',
        'map.gpsOn': 'GPS på',
        'map.gpsOffTitle': 'GPS er slått av',
        'map.gpsAccuracy': 'Nøyaktighet ±{accuracy} m',
        'map.gpsDenied': 'GPS-tilgang avslått',
        'map.gpsUnsupported': 'GPS støttes ikke',
        'map.searchingGps': 'Søker GPS …',
        'map.allFound': 'Alle funnet',
        'map.nearest': 'Nærmeste',
        'map.sheetExpand': 'Vis kartpanelet',
        'map.sheetCollapse': 'Skjul kartpanelet',
        'map.legend': 'Tegnforklaring',
        'map.grayscale': 'Gråtone',
        'map.topographic': 'Topografisk',
        'map.topographicMap': 'Topografisk kart',
        'map.grayscaleMap': 'Gråtonekart',
        'hike.onSite': 'Du er på stedet (≤ 5 m)',
        'hike.nearHead': 'Nær hodet (≤ 30 m) · Gå helt inntil',
        'hike.followTerrain': 'Følg terrenget mot punktet',
        'hike.gpsOn': 'GPS på',
        'hike.useGps': 'Bruk GPS',
        'hike.seeAround': 'Se deg rundt',
        'hike.showHint': 'Vis hint',
        'hike.hideHint': 'Skjul hint',
        'hike.hintWhenNear': 'Når du er innenfor 30 meter får du et varsel. Registrering åpnes automatisk ved 5 meter.',
        'hike.checkIn': 'Sjekk inn ved hodet',
        'hike.locked': 'Låst · Gå innenfor 5 m ({dist} m)',
        'hike.metersAway': '{dist} m unna',
        'pass.title': 'HiddenHeads-passet',
        'pass.cardTitle': 'HiddenHeads-pass',
        'pass.chapters': '{count} samlinger',
        'pass.intro': 'Jernhoder er kapittel 1 i HiddenHeads — samme jakt, nye steder.',
        'pass.complete': 'Samling fullført',
        'pass.progress': 'I gang · {found} / {total}',
        'pass.explore': 'Utforsk søsterappen',
        'chapter.flekkefjordSub': 'Jernhoder · Christian Sunde',
        'chapter.knabenSub': 'Kvinesdal · Knabeheia og gruvehistorie',
        'chapter.aseralSub': 'Fjell og seterdaler',
        'chapter.rodloperSub': 'Tollbodplassen · byrommet',
        'detail.length': 'Lengde',
        'detail.ascent': 'Stigning',
        'detail.estimatedTime': 'Anslått tid',
        'detail.weather': 'Været for turen',
        'detail.showOnMap': 'Vis {name} på kartet',
        'detail.directions': 'Veibeskrivelse til startpunkt',
        'detail.tabAbout': 'Om',
        'detail.tabRoute': 'Turen',
        'detail.tabReviews': 'Vurderinger',
        'detail.answers': 'Svar ({count})',
        'detail.seeElevation': 'Se høydeprofil og rute →',
        'detail.foundInCollection': 'Funnet i samling',
        'review.title': 'Hvordan var turen?',
        'review.intro': 'Ditt svar oppdaterer felles oppsummering for «{title}».',
        'review.surfaceTitle': 'Underlag og føre',
        'review.surfaceDry': 'Tørt og fint',
        'review.surfaceSlippery': 'Noe glatt',
        'review.surfaceWet': 'Vått / krevende',
        'review.kidTitle': 'Passet turen for barn?',
        'review.kidYes': 'Ja, barnevennlig',
        'review.kidNo': 'Nei, bedre uten',
        'review.diffTitle': 'Opplevd vanskelighetsgrad',
        'review.submit': 'Lagre tilbakemelding',
        'access.medium': 'Middels',
        'area.sea': 'Ved sjøen',
        'area.forest': 'Skog og berg',
        'area.mountain': 'Fjell',
        'area.town': 'Sentrum',
        'route.title': 'Terreng og profil',
        'route.elevation': 'Høydeprofil',
        'route.sample': 'Eksempelprofil',
        'route.start': 'Start',
        'route.mid': 'Midtveis',
        'route.mapSaved': 'Kart og profil lagret uten nett (4,2 MB)',
        'route.downloading': 'Laster ned rutekart …',
        'route.download': 'Last ned kart før du går (4,2 MB)',
        'ficha.ratings': 'Vurderinger',
        'ficha.send': 'Send vurdering',
        'ficha.saved': 'Takk! Vurderingen er lagret.',
        'ficha.findFirst': 'Finn hodet først for å dele din vurdering',
        'ficha.offline': 'Vurderinger er ikke tilgjengelig uten nett',
        'ficha.server': 'Vurderinger krever tilkobling til server',
        'ficha.count': '{count} vurderinger',
        'ficha.countOne': '1 vurdering',
        'ficha.offlineShort': 'Offline',
        'ficha.unavailable': 'Ikke tilgjengelig',
        'ficha.loading': 'Laster vurderinger …',
        'ficha.listOffline': 'Vurderinger er ikke tilgjengelig uten nett.',
        'ficha.listServer': 'Vurderinger krever tilkobling til server.',
        'ficha.pick': 'Velg 1–5 på alle aksene.',
        'axis.area': 'Område',
        'axis.difficulty': 'Vanskelighetsgrad',
        'axis.accessibility': 'Tilgjengelighet',
        'axis.distance': 'Avstand',
        'ach.milestones': 'Milepæler',
        'ach.progressByArea': 'Fremgang per område',
        'ach.done': 'Oppnådd',
        'ach.lead': 'Sobri oversikt over hva du har funnet — ingen rangering.',
        'ach.first-find': 'Første hode',
        'ach.explorer-10': 'Utforsker',
        'ach.region-flekkefjord': 'Flekkefjord komplett',
        'ach.region-knaben': 'Knaben komplett',
        'ach.region-aseral': 'Åseral komplett',
        'ach.region-rodloper': 'Rødløper komplett',
        'ach.found-50': 'Femti hoder',
        'push.unlockedTitle': 'Registrering låst opp',
        'push.nearTitle': 'Jernhode i nærheten',
        'push.unlockedBody': 'Du er på stedet (≤ 5 m)! Du kan registrere funnet nå.',
        'push.nearBody': 'Du er innenfor 30 m. Gå nærmere enn 5 m for å låse opp registrering.',
        'push.now': 'nå',
        'push.seeRoute': 'Se rute →',
        'collection.jernhode': 'Jernhoder',
        'collection.hidden_head': 'HiddenHeads',
        'map.searchPlaceOrHead': 'Søk sted eller hode',
        'map.searchClose': 'Lukk søket',
        'map.searchSubmit': 'Søk',
        'map.searchNoResults': 'Fant ingen steder eller hoder for «{query}».',
        'map.searchOffline': 'Uten nett kan du søke i katalogen etter hoder, soner og samlinger.',
        'map.searching': 'Søker …',
        'map.searchFailed': 'Søket fungerte ikke. Prøv igjen.',
        'map.showNearestHeads': 'Vis nærmeste hoder',
        'map.placeCollection': '{place} · {collection}',
        'distance.meters': '{meters} m unna',
        'distance.kilometers': '{km} km unna',
        'nearTargetLocked': 'Låst · gå innenfor 5 m',
        'nearTargetReady': 'Klar · registrer funnet',
        'map.noHeadsHereMessage': 'Ingen hoder registrert her ennå. Utforsk kartet fritt, eller gå tilbake til hodene.',
        'profile.aboutTitle': 'Om Jernhoder · Christian Sunde',
        'profile.about': 'Christian Sunde har formet 107 jernhoder gjemt i stein, skog og byrom rundt Flekkefjord. Hvert hode har sitt eget uttrykk, og stedene er en del av verket — ta vare på naturen.',
        'route.mapSavedSize': 'Kart og høydeprofil er lagret ({size})',
        'route.mapSaving': 'Lagrer rutekartet …',
        'route.mapSaveTrail': 'Lagre rutekartet for turen ({size})',
        'account.syncSub': 'Synkroniser samlingen mellom enheter.',
        'account.syncSubGuest': 'Synkroniser funn og ønskeliste mellom enheter.',
        'account.transferValid': 'Gyldig i 15 min.',
        'account.transferCopy': 'Kopier kode',
        'account.passwordShort': 'Passordet må ha minst 8 tegn.',
        'account.genericError': 'Noe gikk galt. Prøv igjen.',
        'account.defaultName': 'Utforsker',
        'map.useGps': 'Bruk GPS',
        'map.gpsLocating': 'Henter GPS-posisjon …',
        'map.gpsWeak': 'GPS ±{accuracy} m · svakt signal, gå ut i åpent terreng',
        'map.gpsUpdating': 'GPS ±{accuracy} m · oppdateres automatisk',
        'map.gpsDenied': 'GPS ble avslått. Tillat posisjon for appen og prøv igjen.',
        'map.gpsNoFix': 'GPS svarte ikke. Gå ut i åpent terreng og prøv igjen.',
        'map.gpsFailed': 'Kunne ikke hente GPS. Sjekk at posisjon er på, eller bruk simulatoren.',
        'map.gpsUnsupported': 'Nettleseren støtter ikke GPS. Bruk simulatoren.',
        'map.gpsTurningOn': 'Slår på GPS …',
        'map.gpsDeniedShort': 'GPS ble avslått. Tillat posisjon for appen.',
        'map.gpsNoFixYet': 'GPS svarte ikke ennå. Prøv igjen utendørs.',
        'map.gpsSearching': 'Søker GPS…',
        'map.centered': 'Sentrert på din posisjon',
        'map.gpsWaiting': 'Venter på GPS-posisjon …',
        'island.near': 'Nær hode · {meters} m',
        'island.ready': 'Klar · {meters} m',
        'push.channelName': 'Jernhoder nærhet',
        'push.channelDesc': 'Varsler når du nærmer deg et jernhode',
        'hike.atSpot': 'Du er på stedet (≤ 5 m)',
        'hike.followTerrain': 'Følg terrenget mot punktet',
        'hike.tooFar': 'For langt unna ({meters} m). Gå innenfor 5 m.',
        'map.foundIt': 'Du fant det!',
        'map.searchZone': 'Jernhode i søkesonen',
        'map.searchZoneBody': 'Se deg rundt — et jernhode gjemmer seg i nærheten ({meters} m).',
        'review.noResponses': 'Ingen tilbakemeldinger registrert ennå.',
        'review.dryVerdict': 'tørt og fint underlag',
        'review.wetVerdict': 'stedvis glatt eller vått føre',
        'review.familyYes': 'bekreftes som barnevennlig',
        'review.familyOlder': 'best egnet for litt eldre barn',
        'review.summary': 'Basert på {total} tilbakemeldinger: {surface} ({dryPct} %) og {family} ({kidPct} %).',
        'review.drySurface': 'Tørt og fint underlag',
        'trail.areaAccess': 'Område: {area}. Tilrettelagt for: {access}.',
        'trail.safety': 'Turvett: Appen er et hjelpemiddel. Vurder vær, føre og lokale forhold, og hold trygg avstand til bratte skrenter og jernbanespor.',
        'common.sheetHandle': 'Dra for å justere panelet',
        'map.showOnMap': 'Vis på kartet',
        'hike.hintWhenNear': 'Når du er innenfor 30 meter får du et varsel. Registrering åpnes automatisk ved 5 meter.',
        'region.exploreLine': 'Utforsk Knaben i Kvinesdal, Åseral og Rødløper',
        'bucket.saveWishlist': 'Lagre i ønskeliste',
        'map.showOnMapAria': 'Vis {name} (#{number}) på kartet, {zone}',
        'common.degE': 'Ø',
        'bucket.added': 'Lagt til i ønskelisten',
        'bucket.already': 'Allerede i ønskelisten',
        'bucket.customGoalMeta': 'Eget reisemål · Flekkefjord',
        'bucket.addedGoal': 'Mål lagt til i ønskelisten',
        'bucket.exportHeader': 'Min ønskeliste · Jernhoder Flekkefjord',
        'bucket.copied': 'Ønskeliste kopiert som tekst',
        'wish.found': 'Funnet',
        'wish.pending': 'Ikke funnet ennå',
        'wish.zoneCount': '{count} hoder',
        'wish.zoneProgress': '{found} av {total} hoder',
        'wish.searchMap': 'Søk i kartet: «{query}»',
        'wish.personalNote': 'Personlig notat',
        'wish.removed': 'Fjernet fra ønskelisten',
        'wish.undo': 'Angre',
        'wish.restored': 'Gjenopprettet i ønskelisten',
        'wish.openOnMap': 'Åpne i kartet',
        'wish.suggestionsLabel': 'Forslag',
        'profile.autoHintsOn': 'Automatiske hint på',
        'profile.autoHintsOff': 'Automatiske hint av',
        'profile.contrastOn': 'Høy kontrast aktivert',
        'profile.contrastOff': 'Standard kontrast',
        'codes.created': 'Overføringskode laget',
        'codes.claimed': 'Fremgangen er overført',
        'sammen.register': '+ Registrer felles funn',
        'sammen.alreadyDone': 'Felles helgemål allerede fullført',
        'ach.newMilestone': 'Ny milepæl: {title}',
        'alerts.on': 'Varsler om nye jernhoder er på',
        'alerts.off': 'Varsler er av',
        'alerts.revoked': 'Varsler er avslått',
        'push.notifUnlockedBody': 'Du er på stedet ({meters} m). Du kan registrere funnet nå.',
        'push.notifNearBody': 'Du er innenfor 30 m ({meters} m). Gå nærmere enn 5 m for å låse opp.',
        'weather.now': 'Nå',
        'weather.plus3': '+3t',
        'weather.tomorrow': 'I morgen',
        'weather.dayAfter': 'Overimorgen',
        'weather.severe': '⚠️ Krevende vær nå ({wind} m/s) — kle deg godt og velg gjerne en lun rute.',
        'bucket.d1Title': 'Åpen hei og utsyn',
        'bucket.d1Meta': '3,4 km · Fjell',
        'bucket.d2Title': 'Solnedgang ved svabergene',
        'bucket.d2Meta': '1,4 km · Ved sjøen',
        'bucket.d3Title': 'Besøke Knaben og gruveområdet',
        'bucket.d3Meta': 'Kvinesdal · Regionstur',
        'ach.desc.first-find': 'Du fant ditt første jernhode.',
        'ach.desc.explorer-10': 'Ti jernhoder funnet.',
        'ach.desc.region-flekkefjord': 'Alle jernhodene i Flekkefjord funnet.',
        'ach.desc.region-knaben': 'Alle jernhodene på Knaben funnet.',
        'ach.desc.region-aseral': 'Alle jernhodene i Åseral funnet.',
        'ach.desc.region-rodloper': 'Alle jernhodene på Rødløper funnet.',
        'ach.desc.found-50': 'Femti jernhoder funnet.',
        'collection.title': 'Min samling',
        'collection.all': 'Alle',
        'collection.found': 'Funnet',
        'collection.missing': 'Mangler',
        'collection.inCollection': 'Jernhoder i samlingen',
        'collection.foundOnMap': 'Funnet på kartet og underveis på turen.',
        'collection.none': 'Ingen jernhoder i samlingen ennå — åpne kartet og følg en rød ring.',
        'collection.foundTag': 'Funnet',
        'collection.more': '+{count} flere i samlingen',
        'profile.title': 'Min profil',
        'profile.private': 'Privat oversikt',
        'profile.ironHeads': 'Jernhoder',
        'profile.walking': 'Til fots',
        'profile.elevation': 'Stigning',
        'profile.myRatings': 'Mine vurderinger ({count})',
        'profile.newRating': '+ Ny vurdering',
        'profile.noRatings': 'Du har ikke lagt inn egne vurderinger ennå. Åpne et verk og del hvordan det var for å hjelpe andre.',
        'profile.language': 'Språk',
        'account.signIn': 'Logg inn',
        'account.signUp': 'Opprett konto',
        'account.optional': 'Valgfritt',
        'account.name': 'Visningsnavn (valgfritt)',
        'account.email': 'E-post',
        'account.password': 'Passord (minst 8 tegn)',
        'account.cancel': 'Avbryt',
        'account.syncCard': 'Konto og synkronisering',
        'account.role': 'Rolle',
        'account.syncNow': 'Synkroniser nå',
        'account.logout': 'Logg ut',
        'account.export': 'Eksporter data',
        'account.delete': 'Slett konto',
        'welcome.start': 'Start jakten',
        'welcome.guest': 'Utforsk uten innlogging',
        'pilot.title': 'Lukket pilot',
        'pilot.text': 'Skriv inn tilgangskoden for å åpne Jernhoder.',
        'pilot.code': 'Tilgangskode',
        'pilot.unlock': 'Åpne',
        'pilot.invalid': 'Feil tilgangskode. Prøv igjen.',
        'pilot.accountTitle': 'Har du pilotkonto?',
        'pilot.accountText': 'Logg inn med pilot-, helper-, artist- eller admin-konto for å åpne uten kode.',
        'pilot.accountEmail': 'E-post',
        'pilot.accountPassword': 'Passord',
        'pilot.accountSubmit': 'Logg inn med konto',
        'pilot.accountError': 'Kontoen kunne ikke åpne piloten. Sjekk e-posten og passordet.',
        'nav.mer': 'Mer',
        'nav.planlegging': 'Planlegging & fellesskap',
        'nav.om': 'Om prosjektet & regionen',
        'nav.innstillinger': 'Innstillinger, konto & GDPR',
        'tab.mer': 'Mer',
        'welcome.kicker': 'Jernhoder · HiddenHeads',
        'welcome.step1Title': 'Utforsk kartet',
        'welcome.step1Text': 'Finn skjulte hoder i byrom, kyst og natur.',
        'welcome.step2Title': 'Følg ledetrådene',
        'welcome.step2Text': 'Gå helt inntil og oppdag dem med egne øyne.',
        'welcome.step3Title': 'Samle og del',
        'welcome.step3Text': 'Registrer funnene dine med GPS (≤ 5 m) og bygg din samling.',
        'mer.title': 'Mer',
        'mer.sub': 'Profil, planlegging, prosjektet og innstillinger.',
        'mer.profileTitle': 'Min profil',
        'mer.profileSub': 'Dine funn, fremgang og milepæler.',
        'mer.planTitle': 'Planlegging & fellesskap',
        'mer.planSub': 'Ønskeliste og fellesskap på jakten.',
        'mer.aboutTitle': 'Om prosjektet & regionen',
        'mer.aboutSub': 'Historien, regionen, støttespillerne og introduksjonen.',
        'mer.settingsTitle': 'Innstillinger, konto & GDPR',
        'mer.settingsSub': 'Språk, pister, konto, installasjon og personvern.',
        'plan.title': 'Planlegging & fellesskap',
        'plan.sub': 'Planlegg neste hodejakt og oppdag sammen med andre.',
        'plan.watchTitle': 'Ønskeliste',
        'about.title': 'Om prosjektet & regionen',
        'about.jernhoderTitle': 'Jernhoder · Christian Sunde',
        'about.jernhoderText': 'Jernhoder er Christian Sundes skulpturprosjekt i Flekkefjord: 107 unike jernhoder i landskapet, støpt og plassert med omhu.',
        'about.hiddenTitle': 'HiddenHeads',
        'about.hiddenText': 'HiddenHeads er nettverket av skjulte skulpturer i virkelige omgivelser. Jernhoder i Flekkefjord er kapittel 1; nye byer og regioner kommer til.',
        'about.replay': 'Se introduksjonen',
        'settings.title': 'Innstillinger, konto & GDPR',
        'gdpr.export': 'Last ned mine data',
        'gdpr.exportLocal': 'Last ned lokale data',
        'gdpr.delete': 'Lukk kontoen og slett mine data',
        'gdpr.exported': 'Data lastet ned',
        'gdpr.localExported': 'Lokale data lastet ned',
        'gdpr.exportError': 'Kunne ikke laste ned dataene',
        'gdpr.deleteTitle': 'Lukk kontoen permanent?',
        'gdpr.deleteBody': 'Dette kan ikke angres. Kontoen, funn, vurderinger, ønskeliste, koder FH-XXXX og koblede enheter slettes. Telemetri beholdes bare anonymt.',
        'gdpr.deletePassword': 'Bekreft med passordet ditt',
        'gdpr.deleteConfirm': 'Lukk kontoen og slett alt',
        'gdpr.deleteCancel': 'Avbryt',
        'gdpr.deleteWrongPassword': 'Feil passord. Kontoen er ikke slettet.',
        'gdpr.deleteError': 'Kunne ikke lukke kontoen. Prøv igjen.',
        'gdpr.deleteLastSuperadmin': 'Den siste superadmin kan ikke slettes.',
        'map.gpsAriaOff': 'Slå på GPS',
        'map.gpsAriaSearching': 'Søker etter GPS-posisjon',
        'map.gpsAriaActive': 'Min posisjon',
        'map.gpsAriaTurnOff': 'Slå av GPS',
        'access.fieldMode': 'Feltmodus',
        'access.admin': 'Admin',
        'access.tools': 'Verktøy',
        'status.found': 'Funnet',
        'codes.transferPrompt': 'Overføringskode (f.eks. FH-4829):'
      },
      en: (typeof window !== 'undefined' && window.__HH_I18N_EN) || {}
    };

    // Idioma activo de la interfaz (no por defecto). `t()` cae siempre al
    // noruego si falta la clave, así una traducción incompleta nunca rompe.
    let ACTIVE_LANG = 'no';
    const LANG_KEY = 'jernhoder_lang';

    function initialLang() {
      try {
        const stored = localStorage.getItem(LANG_KEY);
        if (stored === 'en' || stored === 'no') return stored;
      } catch {}
      // Primera visita sin elección guardada: idioma del navegador/teléfono.
      // Noruego (nb/nn/no) -> 'no'; cualquier otro idioma -> 'en'.
      const raw = (typeof navigator !== 'undefined' && (navigator.languages || [navigator.language])) || [];
      const list = Array.isArray(raw) ? raw : [raw];
      const primary = String(list[0] || '').toLowerCase();
      if (/^(nb|nn|no)(-|$)/.test(primary)) return 'no';
      return 'en';
    }
    ACTIVE_LANG = initialLang();

    // `{n}` se sustituye sin regex: los textos son literales y cortos.
    function t(key, vars) {
      const table = I18N[ACTIVE_LANG] || I18N.no;
      let text = Object.prototype.hasOwnProperty.call(table, key) ? table[key] : I18N.no[key];
      if (text === undefined) text = key;
      if (vars) {
        Object.keys(vars).forEach(name => {
          text = text.split('{' + name + '}').join(String(vars[name]));
        });
      }
      return text;
    }

    function applyLangToDom() {
      if (typeof document === 'undefined') return;
      document.documentElement.lang = ACTIVE_LANG === 'en' ? 'en' : 'nb-NO';
      applyStaticI18n();
    }

    // Textos estáticos del HTML (barra de navegación) sin repintar la pantalla.
    function applyStaticI18n() {
      if (typeof document === 'undefined') return;
      document.querySelectorAll('[data-i18n]').forEach(node => {
        node.textContent = t(node.getAttribute('data-i18n'));
      });
      document.querySelectorAll('[data-i18n-aria]').forEach(node => {
        node.setAttribute('aria-label', t(node.getAttribute('data-i18n-aria')));
      });
    }

    function setLanguage(lang, opts) {
      const next = lang === 'en' ? 'en' : 'no';
      ACTIVE_LANG = next;
      if (state && typeof state === 'object') state.lang = next;
      try { localStorage.setItem(LANG_KEY, next); } catch {}
      applyLangToDom();
      // Con sesión, el idioma viaja al servidor (preferencia NO / EN).
      try {
        if (state.account && state.account.loggedIn && isOnline()) {
          apiRequest('POST', '/auth/preferences', { preferred_lang: next }).catch(() => {});
        }
      } catch {}
      if (!opts || opts.render !== false) {
        try { render(); } catch {}
      }
    }

    // F14: el diccionario EN ahora es assets/i18n/en.js, cargado con <script>
    // antes del runtime. `window.__HH_I18N_EN` está disponible de forma
    // síncrona al definir I18N (sin parpadeo ni fetch, también en file://).

    // ---------- F8 · Configuración de módulos + puerta de piloto ----------
    const CONFIG_KEY = 'jernhoder_config_v1';
    function defaultConfig() {
      return {
        pilot_gate_enabled: false,
        pilot_unlocked: true,
        features: { reviews: true, achievements: true, push: true, stats: true, i18n: true }
      };
    }
    function featureEnabled(key) {
      return !(state.config && state.config.features && state.config.features[key] === false);
    }
    function readCachedConfig() {
      try {
        const raw = localStorage.getItem(CONFIG_KEY);
        if (!raw) return null;
        const data = JSON.parse(raw);
        return data && typeof data === 'object' ? data : null;
      } catch { return null; }
    }
    function mergeConfig(data) {
      const base = defaultConfig();
      return {
        pilot_gate_enabled: Boolean(data && data.pilot_gate_enabled),
        pilot_unlocked: data && data.pilot_unlocked !== undefined ? Boolean(data.pilot_unlocked) : true,
        features: Object.assign(base.features, (data && data.features) || {})
      };
    }
    function loadConfig() {
      const cached = readCachedConfig();
      if (cached) state.config = mergeConfig(cached);
      if (!featureEnabled('i18n')) {
        ACTIVE_LANG = 'no';
        state.lang = 'no';
        applyLangToDom();
      }
      try { render('fade'); } catch (error) { console.warn('Jernhoder: render inicial falló', error); }
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      fetch(apiBase() + '/config', { cache: 'no-store' })
        .then(response => (response.ok ? response.json() : null))
        .then(data => {
          if (!data || typeof data !== 'object') return;
          state.config = mergeConfig(data);
          try { localStorage.setItem(CONFIG_KEY, JSON.stringify(state.config)); } catch {}
          if (!featureEnabled('i18n')) {
            ACTIVE_LANG = 'no';
            state.lang = 'no';
            applyLangToDom();
          }
          try { render(); } catch {}
        })
        .catch(() => {});
    }
    async function unlockPilot() {
      const input = document.getElementById('pilot-code');
      const code = input ? input.value.trim() : '';
      const errorEl = document.getElementById('pilot-error');
      const btn = document.getElementById('pilot-unlock');
      if (btn) btn.disabled = true;
      try {
        const data = await apiRequest('POST', '/pilot/unlock', { code });
        if (data && data.unlocked) {
          state.config.pilot_unlocked = true;
          try { localStorage.setItem(CONFIG_KEY, JSON.stringify(state.config)); } catch {}
          render();
        } else if (errorEl) {
          errorEl.hidden = false;
        }
      } catch {
        if (errorEl) errorEl.hidden = false;
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    // F19 · Login de cuenta desde la pantalla de «Lukket pilot»: un pilot,
    // helper, artist o superadmin abre la app sin código (bypass automático).
    async function submitPilotLogin() {
      const emailEl = document.getElementById('pilot-login-email');
      const passEl = document.getElementById('pilot-login-password');
      const errEl = document.getElementById('pilot-login-error');
      const btn = document.getElementById('pilot-login-submit');
      const email = emailEl ? emailEl.value.trim() : '';
      const password = passEl ? passEl.value : '';
      if (errEl) errEl.hidden = true;
      if (!email || password.length < 8) {
        if (errEl) errEl.hidden = false;
        return;
      }
      if (btn) btn.disabled = true;
      try {
        const data = await apiRequest('POST', '/auth/login', { email, password });
        if (data && data.user) {
          state.account.loggedIn = true;
          state.account.email = data.user.email || email;
          state.account.displayName = data.user.display_name || t('account.defaultName');
          state.account.role = data.user.role || data.role || '';
          state.account.capabilities = data.capabilities || data.user.capabilities || null;
          accountForm = null;
          transferNotice = null;
          AppStorage.save();
          await refreshConfigNow();
          if (state.config.pilot_unlocked) {
            showToast('Logget inn');
            render('fade');
            return;
          }
          try { await apiRequest('POST', '/auth/logout'); } catch {}
          resetAccount();
          if (errEl) errEl.hidden = false;
        }
      } catch (error) {
        if (errEl) errEl.hidden = false;
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    // ---------- F10 · Instalar en pantalla de inicio + CTA de cuenta ----------
    let deferredInstallPrompt = null;
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeinstallprompt', event => {
        event.preventDefault();
        deferredInstallPrompt = event;
      });
    }
    function isStandalone() {
      try {
        return window.matchMedia('(display-mode: standalone)').matches
          || window.navigator.standalone === true;
      } catch { return false; }
    }
    function isIos() {
      return /iPad|iPhone|iPod/.test(navigator.userAgent)
        || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    }
    function installCtaHtml(id) {
      if (isStandalone()) return '';
      return `<button class="install-cta" id="${id}-install" type="button">
        <span class="install-cta-icon" aria-hidden="true">＋</span>
        <span class="install-cta-text"><b>${t('install.title')}</b><span>${t('install.subtitle')}</span></span>
      </button>`;
    }
    async function installApp() {
      if (isStandalone()) return;
      if (deferredInstallPrompt && typeof deferredInstallPrompt.prompt === 'function') {
        try {
          deferredInstallPrompt.prompt();
          await deferredInstallPrompt.userChoice;
        } catch {}
        deferredInstallPrompt = null;
        return;
      }
      openInstallSheet();
    }
    function openInstallSheet() {
      let overlay = document.getElementById('install-sheet');
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'install-sheet';
        overlay.className = 'install-sheet-overlay';
        overlay.hidden = true;
        document.body.appendChild(overlay);
        overlay.addEventListener('click', event => { if (event.target === overlay) closeInstallSheet(); });
      }
      const ios = isIos();
      overlay.innerHTML = `<div class="install-sheet-card" role="dialog" aria-modal="true" aria-labelledby="install-sheet-title">
        <button class="head-info-close" type="button" id="install-sheet-close" aria-label="${t('infoClose')}">×</button>
        <p class="install-sheet-kicker">Jernhoder</p>
        <h2 class="install-sheet-title" id="install-sheet-title">${ios ? t('install.iosTitle') : t('install.androidTitle')}</h2>
        <ol class="install-steps">
          ${ios ? `<li>${t('install.iosStep1')}</li><li>${t('install.iosStep2')}</li>`
                : `<li>${t('install.androidStep1')}</li><li>${t('install.androidStep2')}</li>`}
        </ol>
        <button class="btn btn-secondary mt-3" type="button" id="install-sheet-ok">${t('install.gotIt')}</button>
      </div>`;
      overlay.querySelector('#install-sheet-close').addEventListener('click', closeInstallSheet);
      overlay.querySelector('#install-sheet-ok').addEventListener('click', closeInstallSheet);
      overlay.hidden = false;
      document.body.classList.add('install-sheet-open');
    }
    function closeInstallSheet() {
      const overlay = document.getElementById('install-sheet');
      if (overlay) overlay.hidden = true;
      document.body.classList.remove('install-sheet-open');
    }
    function openAccountForm() {
      accountForm = 'register';
      navigate('profil', 'push');
    }

    const state = {
      screen: 'velkommen',
      lang: ACTIVE_LANG,
      config: defaultConfig(),
      history: [],
      trails: JSON.parse(JSON.stringify(initialTrails)),
      foundCount: 0,
      totalHeads: CHAPTER_CONFIG.total,
      mapCollection: 'Alle',
      category: 'Alle',
      difficulty: 'Alle',
      accessibility: 'Alle',
      maxKm: null,
      searchQuery: '',
      selectedTrailId: 'stein-og-skog',
      detailTab: 'Om',
      collectionTab: 'Alle',
      mapStyle: 'topograatone',
      sharedChallenge: 3,
      // v16: el mapa abre plegado (selector + fila «Nærmeste»); la hoja entera
      // sigue a un toque y el mapa gana la altura real. La preferencia guardada
      // del usuario manda: sólo el valor por defecto cambia.
      sheetMode: 'compact',
      showHintInHike: false,
      offlineMaps: {
        'stein-og-skog': false,
        'svaberg-fjord': true,
        'hoyde-utsikt': false,
        'bynaer-promenade': false,
        'flekkefjord-area': false
      },
      downloadingMapId: null,
      distanceMeters: 42,
      gpsActive: false,
      gpsAccuracy: null,
      gpsWatch: null,
      selectedHead: null,
      verifiedMeta: null,
      foundHeadIds: [],
      foundHeadDates: {},
      achievements: { catalog: [], unlocked: {}, regions: [] },
      mapZone: 'Alle',
      statusFilter: 'Alle',
      accessFilter: 'Alle',
      nearMe: false,
      accountReminderDismissed: false,
      pushTriggered30m: false,
      unlockedAlerted: false,
      unlockedPulse: false,
      reviewModalOpen: false,
      draftReview: {
        surface: 'Tørt og fint',
        kidFriendly: true,
        perceivedDiff: 'Lett',
        note: ''
      },
      user: {
        name: t('profile.defaultName'),
        role: t('profile.defaultRole'),
        autoHints: true,
        highContrast: false,
        newHeadAlerts: false,
        extraKmWalked: 14.8,
        extraAscent: 640
      },
      // F1: cuenta opcional y sincronización offline-first. Nunca guarda token:
      // la sesión viaja en una cookie HttpOnly; aquí sólo vive el estado visible.
      account: {
        loggedIn: false,
        email: '',
        displayName: '',
        // F19: rol y capacidades del usuario autenticado (los expone /auth/me).
        role: '',
        capabilities: null,
        syncStatus: 'idle', // idle | syncing | synced | error
        lastSyncAt: null
      },
      bucketlist: [
        { id: 'b1', trailId: 'hoyde-utsikt', title: 'Åpen hei og utsyn', titleKey: 'bucket.d1Title', meta: '3,4 km · Fjell', metaKey: 'bucket.d1Meta', done: false },
        { id: 'b2', trailId: 'svaberg-fjord', title: 'Solnedgang ved svabergene', titleKey: 'bucket.d2Title', meta: '1,4 km · Ved sjøen', metaKey: 'bucket.d2Meta', done: true },
        { id: 'b3', trailId: null, title: 'Besøke Knaben og gruveområdet', titleKey: 'bucket.d3Title', meta: 'Kvinesdal · Regionstur', metaKey: 'bucket.d3Meta', done: false }
      ]
    };

    // ---------- Guardado local: validación defensiva ----------
    // Un guardado de otra versión (o manipulado) no puede dejar la app en blanco: se
    // valida clave por clave, con tipos, antes de tocar el estado. Si los datos no son
    // recuperables se apartan en .bak y la app arranca con los valores por defecto.
    const SCHEMA_VERSION = 2;
    const STATE_DEFAULTS = JSON.parse(JSON.stringify(state));

    function isPlainObject(value) {
      return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
    }

    function isFiniteNumber(value) {
      return typeof value === 'number' && Number.isFinite(value);
    }

    function isBoundedNumber(value, min, max) {
      return isFiniteNumber(value) && value >= min && value <= max;
    }

    function stringList(value) {
      return Array.isArray(value) ? value.filter(item => typeof item === 'string') : null;
    }

    // Un guardado antiguo de v12/v13 (maxKm: 5.0) se sigue leyendo: los valores
    // fuera de la tabla se normalizan al paso más cercano y un valor imposible
    // (texto, negativo, > 50) cae en «Alle» en vez de romper el arranque.
    function normalizeMaxKm(value) {
      if (value === null) return null;
      if (!isFiniteNumber(value) || value < 0.5 || value > 50) return null;
      let best = null;
      let delta = Infinity;
      for (const step of DISTANCE_STEPS) {
        if (step === null) continue;
        const diff = Math.abs(step - value);
        if (diff < delta) {
          delta = diff;
          best = step;
        }
      }
      return best;
    }

    function validTrailPayload(trail) {
      return isPlainObject(trail)
        && typeof trail.id === 'string' && trail.id.trim() !== ''
        && typeof trail.title === 'string'
        && typeof trail.headTitle === 'string'
        && typeof trail.area === 'string'
        && isFiniteNumber(trail.km) && trail.km > 0
        && isFiniteNumber(trail.ascent)
        && Array.isArray(trail.accessibility)
        && Array.isArray(trail.elevation) && trail.elevation.length > 1;
    }

    function elevationList(value, fallback) {
      const list = (Array.isArray(value) ? value : []).filter(isFiniteNumber);
      if (list.length > 1) return list;
      return (Array.isArray(fallback) ? fallback : []).filter(isFiniteNumber);
    }

    function reviewList(value, fallback) {
      const list = Array.isArray(value) ? value : (Array.isArray(fallback) ? fallback : []);
      return list.filter(isPlainObject).map(item => ({
        author: typeof item.author === 'string' ? item.author : '',
        surface: typeof item.surface === 'string' ? item.surface : '',
        kidFriendly: Boolean(item.kidFriendly),
        perceivedDiff: typeof item.perceivedDiff === 'string' ? item.perceivedDiff : '',
        note: typeof item.note === 'string' ? item.note : ''
      }));
    }

    function guestbookList(value, fallback) {
      const list = Array.isArray(value) ? value : (Array.isArray(fallback) ? fallback : []);
      return list.filter(isPlainObject).map(item => ({
        author: typeof item.author === 'string' ? item.author : '',
        date: typeof item.date === 'string' ? item.date : '',
        text: typeof item.text === 'string' ? item.text : ''
      }));
    }

    // Un trail guardado se completa con su gemelo de initialTrails: si le falta un
    // campo, se pinta el valor por defecto en lugar de romper la vista.
    function normalizeTrail(trail) {
      const base = initialTrails.find(item => item.id === trail.id) || {};
      const text = key => (typeof trail[key] === 'string' ? trail[key] : (typeof base[key] === 'string' ? base[key] : ''));
      const number = key => (isFiniteNumber(trail[key]) ? trail[key] : (isFiniteNumber(base[key]) ? base[key] : 0));
      return {
        id: String(trail.id),
        lat: number('lat'),
        lng: number('lng'),
        title: text('title'),
        area: text('area'),
        difficulty: text('difficulty'),
        km: number('km'),
        ascent: number('ascent'),
        minutes: number('minutes'),
        accessibility: stringList(trail.accessibility) || stringList(base.accessibility) || [],
        headTitle: text('headTitle'),
        artist: text('artist'),
        artVariant: number('artVariant'),
        found: typeof trail.found === 'boolean' ? trail.found : Boolean(base.found),
        hint: text('hint'),
        story: text('story'),
        elevation: elevationList(trail.elevation, base.elevation),
        guestbook: guestbookList(trail.guestbook, base.guestbook),
        reviews: reviewList(trail.reviews, base.reviews)
      };
    }

    // Saneadores por clave: cada uno devuelve el valor limpio o null para descartarlo.
    const SAVED_FIELD_SANITIZERS = {
      trails(value) {
        if (!Array.isArray(value) || !value.length) return null;
        if (!value.every(validTrailPayload)) return null;
        return value.map(normalizeTrail);
      },
      foundHeadIds(value) {
        return stringList(value);
      },
      foundHeadDates(value) {
        if (!isPlainObject(value)) return null;
        const clean = {};
        for (const key of Object.keys(value)) {
          if (typeof value[key] === 'string') clean[key] = value[key];
        }
        return clean;
      },
      foundCount(value) {
        return isBoundedNumber(value, 0, 100000) ? Math.round(value) : null;
      },
      totalHeads(value) {
        return isBoundedNumber(value, 1, 100000) ? Math.round(value) : null;
      },
      maxKm(value) {
        return normalizeMaxKm(value);
      },
      sharedChallenge(value) {
        return isBoundedNumber(value, 0, 5) ? Math.round(value) : null;
      },
      mapStyle(value) {
        return value === 'topo' || value === 'topograatone' ? value : null;
      },
      // El filtro de colección y la hoja son preferencias de vista: el payload
      // antiguo (sin clave, o con "medium") cae en un valor válido.
      mapCollection(value) {
        return value === 'jernhode' || value === 'hidden_head' ? value : 'Alle';
      },
      sheetMode(value) {
        // v16: el valor válido por defecto es «compact»; sólo un guardado
        // explícito de «expanded» reabre la hoja al arrancar.
        return value === 'expanded' ? 'expanded' : 'compact';
      },
      user(value) {
        if (!isPlainObject(value)) return null;
        const clean = Object.assign({}, STATE_DEFAULTS.user);
        if (typeof value.name === 'string') clean.name = value.name;
        if (typeof value.role === 'string') clean.role = value.role;
        if (typeof value.autoHints === 'boolean') clean.autoHints = value.autoHints;
        if (typeof value.highContrast === 'boolean') clean.highContrast = value.highContrast;
        if (typeof value.newHeadAlerts === 'boolean') clean.newHeadAlerts = value.newHeadAlerts;
        if (isBoundedNumber(value.extraKmWalked, 0, 100000)) clean.extraKmWalked = value.extraKmWalked;
        if (isBoundedNumber(value.extraAscent, 0, 1000000)) clean.extraAscent = value.extraAscent;
        return clean;
      },
      account(value) {
        if (!isPlainObject(value)) return null;
        const clean = Object.assign({}, STATE_DEFAULTS.account);
        if (typeof value.loggedIn === 'boolean') clean.loggedIn = value.loggedIn;
        if (typeof value.email === 'string') clean.email = value.email;
        if (typeof value.displayName === 'string') clean.displayName = value.displayName;
        if (value.syncStatus === 'idle' || value.syncStatus === 'syncing' || value.syncStatus === 'synced' || value.syncStatus === 'error') clean.syncStatus = value.syncStatus;
        if (value.lastSyncAt === null || typeof value.lastSyncAt === 'string') clean.lastSyncAt = value.lastSyncAt;
        return clean;
      },
      bucketlist(value) {
        if (!Array.isArray(value)) return null;
        return value
          .filter(item => isPlainObject(item) && typeof item.id === 'string' && typeof item.title === 'string')
          .map(item => ({
            id: item.id,
            trailId: typeof item.trailId === 'string' ? item.trailId : null,
            title: item.title,
            meta: typeof item.meta === 'string' ? item.meta : '',
            done: Boolean(item.done),
            kind: item.kind === 'head' || item.kind === 'zone' || item.kind === 'collection' ? item.kind : 'custom',
            headId: typeof item.headId === 'string' ? item.headId : null,
            zoneName: typeof item.zoneName === 'string' ? item.zoneName : null,
            collectionKey: typeof item.collectionKey === 'string' ? item.collectionKey : null
          }));
      },
      offlineMaps(value) {
        if (!isPlainObject(value)) return null;
        const clean = Object.assign({}, STATE_DEFAULTS.offlineMaps);
        for (const key of Object.keys(clean)) {
          if (typeof value[key] === 'boolean') clean[key] = value[key];
        }
        return clean;
      },
      draftReview(value) {
        if (!isPlainObject(value)) return null;
        const clean = Object.assign({}, STATE_DEFAULTS.draftReview);
        if (typeof value.surface === 'string') clean.surface = value.surface;
        if (typeof value.kidFriendly === 'boolean') clean.kidFriendly = value.kidFriendly;
        if (typeof value.perceivedDiff === 'string') clean.perceivedDiff = value.perceivedDiff;
        if (typeof value.note === 'string') clean.note = value.note;
        return clean;
      }
    };

    // Claves sin saneador propio: sólo pasan si conservan el tipo por defecto.
    function sameShapeAsDefault(key, value) {
      const fallback = STATE_DEFAULTS[key];
      if (typeof fallback === 'string') return typeof value === 'string';
      if (typeof fallback === 'number') return isFiniteNumber(value);
      if (typeof fallback === 'boolean') return typeof value === 'boolean';
      return false;
    }

    const AppStorage = {
      key: 'jernhoder_app_v3',
      backupKey: 'jernhoder_app_v3.bak',
      // Copia aparte de lo que no se ha podido leer, sin borrar nada antes de guardarla.
      quarantine(raw) {
        let copied = false;
        try {
          localStorage.setItem(this.backupKey, raw);
          copied = true;
        } catch {}
        if (copied) {
          try { localStorage.removeItem(this.key); } catch {}
        }
      },
      sanitize(saved) {
        const clean = {};
        if (!isPlainObject(saved)) return clean;
        for (const key of Object.keys(STATE_DEFAULTS)) {
          if (!(key in saved)) continue;
          const sanitizer = SAVED_FIELD_SANITIZERS[key];
          const value = sanitizer
            ? sanitizer(saved[key])
            : (sameShapeAsDefault(key, saved[key]) ? saved[key] : null);
          if (value !== null && value !== undefined) clean[key] = value;
        }
        return clean;
      },
      load() {
        let raw = null;
        try { raw = localStorage.getItem(this.key); } catch { raw = null; }

        let saved = null;
        let readable = true;
        if (raw) {
          try {
            saved = JSON.parse(raw);
          } catch {
            readable = false;
          }
        }
        // Un guardado de una versión posterior se lee igual: el saneador descarta lo
        // que no conoce y conserva lo que sí comparte el esquema actual.
        const clean = readable ? this.sanitize(saved) : {};

        // Compatibilidad: el progreso nuevo vive en hiddenheads_progress_v1.*,
        // pero seguimos leyendo la clave antigua jernhoder_app_v3.
        let chapter = null;
        try { chapter = JSON.parse(localStorage.getItem(PROGRESS_KEY)); } catch { chapter = null; }
        if (chapter && Array.isArray(chapter.foundHeadIds)) {
          clean.foundHeadIds = stringList(chapter.foundHeadIds);
          if (isFiniteNumber(chapter.foundCount)) clean.foundCount = Math.max(0, Math.round(chapter.foundCount));
        }

        // Si no hay forma de reutilizar los datos, se apartan en .bak y se sigue con
        // los valores por defecto (nunca pantalla en blanco).
        if (raw && (!readable || !clean.trails)) this.quarantine(raw);

        for (const key of Object.keys(clean)) {
          if (key in STATE_DEFAULTS) state[key] = clean[key];
        }

        // GPS er levende tilstand: en lagret posisjon kan ikke gjenopptas uten en ny watch.
        state.history = [];
        state.reviewModalOpen = false;
        state.gpsActive = false;
        state.gpsWatch = null;
        state.gpsAccuracy = null;
        state.pushTriggered30m = false;
        state.unlockedAlerted = false;

        if (!Array.isArray(state.trails) || !state.trails.length) {
          state.trails = JSON.parse(JSON.stringify(initialTrails));
        }
        if (!Array.isArray(state.foundHeadIds)) state.foundHeadIds = [];
        // F13: una sola fuente de verdad para los hallazgos: los ids locales.
        // Así la cabecera del perfil, el badge de Samling y Milepæler muestran
        // siempre la misma cifra real (antes el contador demo arrancaba en 24).
        state.foundCount = state.foundHeadIds.length;
        if (!state.achievements || typeof state.achievements !== 'object') {
          state.achievements = { catalog: [], unlocked: {}, regions: [] };
        }
        if (typeof state.mapZone !== 'string') state.mapZone = 'Alle';
        if (!state.trails.some(trail => trail.id === state.selectedTrailId)) {
          state.selectedTrailId = state.trails[0].id;
        }
      },
      save() {
        try {
          const wasGpsActive = state.gpsActive;
          const { history, reviewModalOpen, gpsActive, gpsWatch, gpsAccuracy, ...clean } = state;
          if (wasGpsActive) delete clean.distanceMeters;
          clean.schemaVersion = SCHEMA_VERSION;
          localStorage.setItem(this.key, JSON.stringify(clean));
          // Progreso por capítulo (HiddenHeads) sin romper la clave anterior.
          localStorage.setItem(PROGRESS_KEY, JSON.stringify({
            chapter: CHAPTER_CONFIG.id,
            parentBrand: CHAPTER_CONFIG.parentBrand,
            total: state.totalHeads,
            foundCount: state.foundCount,
            foundHeadIds: state.foundHeadIds,
            updatedAt: new Date().toISOString()
          }));
        } catch {}
      },
      // Copia portátil: sobrevive a reinstalar o cambiar de teléfono sin cuenta.
      exportBackup() {
        const omit = ['history', 'reviewModalOpen', 'gpsActive', 'gpsWatch', 'gpsAccuracy', 'screen', 'pushTriggered30m', 'unlockedAlerted', 'account'];
        const data = {};
        for (const key of Object.keys(state)) {
          if (omit.indexOf(key) === -1) data[key] = state[key];
        }
        return JSON.stringify({ app: 'jernhoder', version: 1, exportedAt: new Date().toISOString(), data }, null, 2);
      },
      importBackup(raw) {
        let parsed;
        try {
          parsed = JSON.parse(raw);
        } catch {
          return { ok: false, error: 'Ugyldig format' };
        }
        if (!parsed || parsed.app !== 'jernhoder' || !parsed.data) {
          return { ok: false, error: 'Ikke en Jernhoder-sikkerhetskopi' };
        }
        if (Number(parsed.version) > 1) {
          return { ok: false, error: 'Sikkerhetskopien er fra en nyere versjon' };
        }
        if (parsed.data.trails !== undefined && !Array.isArray(parsed.data.trails)) {
          return { ok: false, error: 'Sikkerhetskopien mangler dataene sine' };
        }
        const allowed = [
          'trails', 'foundCount', 'totalHeads', 'bucketlist', 'user', 'sharedChallenge',
          'offlineMaps', 'collectionTab', 'category', 'difficulty', 'accessibility',
          'maxKm', 'selectedTrailId', 'detailTab', 'mapStyle', 'distanceMeters', 'foundHeadIds', 'foundHeadDates'
        ];
        for (const key of allowed) {
          if (parsed.data[key] !== undefined) state[key] = parsed.data[key];
        }
        // Una copia antigua puede traer cualquier maxKm: se normaliza a la tabla.
        state.maxKm = normalizeMaxKm(state.maxKm);
        state.pushTriggered30m = false;
        state.unlockedAlerted = false;
        return { ok: true };
      }
    };
    AppStorage.load();

    // ---------- F1 · Cuenta opcional + sincronización offline-first ----------
    // La sesión viaja en una cookie HttpOnly; aquí sólo vive el estado visible.
    let accountForm = null;      // 'login' | 'register' | null
    let transferNotice = null;   // { kind: 'code'|'error', ... } transitorio
    let syncInFlight = false;

    function apiBase() {
      const cap = typeof window !== 'undefined' ? window.Capacitor : null;
      if (cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) {
        return 'https://jernhoder.no/api';
      }
      return '/api';
    }

    function isOnline() {
      return typeof navigator === 'undefined' || navigator.onLine !== false;
    }

    async function apiRequest(method, path, body) {
      const headers = { Accept: 'application/json' };
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      const response = await fetch(apiBase() + path, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        credentials: 'same-origin'
      });
      let data = null;
      try { data = await response.json(); } catch {}
      if (!response.ok) {
        const error = new Error((data && data.error && data.error.message) || ('HTTP ' + response.status));
        error.code = data && data.error ? data.error.code : 'http_' + response.status;
        error.status = response.status;
        throw error;
      }
      return data;
    }

    function mergeVisits(visits) {
      if (!Array.isArray(visits)) return;
      const ids = Array.isArray(state.foundHeadIds) ? state.foundHeadIds.slice() : [];
      const dates = Object.assign({}, state.foundHeadDates || {});
      visits.forEach(v => {
        if (!v || !v.head_slug) return;
        const id = String(v.head_slug);
        if (ids.indexOf(id) === -1) ids.push(id);
        if (v.found_at) dates[id] = v.found_at;
      });
      state.foundHeadIds = ids;
      state.foundHeadDates = dates;
      state.foundCount = Math.max(state.foundCount, ids.length);
    }

    function applySettings(settings) {
      if (!settings || typeof settings !== 'object') return;
      if (typeof settings.auto_hints === 'boolean') state.user.autoHints = settings.auto_hints;
      if (typeof settings.high_contrast === 'boolean') state.user.highContrast = settings.high_contrast;
      if (typeof settings.new_head_alerts === 'boolean') state.user.newHeadAlerts = settings.new_head_alerts;
    }

    function resetAccount() {
      state.account.loggedIn = false;
      state.account.email = '';
      state.account.displayName = '';
      state.account.role = '';
      state.account.capabilities = null;
      state.account.syncStatus = 'idle';
      state.account.lastSyncAt = null;
      accountForm = null;
      transferNotice = null;
      AppStorage.save();
    }

    function buildPayload(transfer) {
      const ids = Array.isArray(state.foundHeadIds) ? state.foundHeadIds : [];
      const visits = ids.map(id => ({ head_slug: String(id), found_at: (state.foundHeadDates && state.foundHeadDates[id]) || new Date().toISOString() }));
      if (!transfer) visits.forEach(v => { v.source = 'manual'; });
      const bucketlist = (Array.isArray(state.bucketlist) ? state.bucketlist : []).map(item => {
        const row = { trail_id: item.trailId || null, title: item.title, meta: item.meta || '', done: !!item.done };
        row[transfer ? 'id' : 'client_id'] = String(item.id);
        if (!transfer && item.kind === 'head' && item.headId) row.head_slug = String(item.headId);
        return row;
      });
      return transfer ? { visits, bucketlist } : { visits, bucketlist, user_settings: { auto_hints: !!state.user.autoHints, high_contrast: !!state.user.highContrast, new_head_alerts: !!state.user.newHeadAlerts } };
    }

    // Aplica el estado unificado del servidor sin perder progreso local.
    function applySyncResult(data) {
      if (!data) return;
      mergeVisits(data.visits);
      applySettings(data.user_settings);
      if (Array.isArray(data.bucketlist)) {
        // F21: al sincronizar se conserva el vínculo local (escultura/zona/
        // colección) por client_id; el servidor sólo devuelve head_id numérico.
        const previous = new Map((Array.isArray(state.bucketlist) ? state.bucketlist : []).map(item => [String(item.id), item]));
        state.bucketlist = data.bucketlist.map((item, i) => {
          const id = String(item.client_id || item.id || ('b_' + Date.now() + '_' + i));
          const prev = previous.get(id) || null;
          return {
            id,
            trailId: item.trail_id || (prev && prev.trailId) || null,
            title: item.title || (prev && prev.title) || '',
            meta: item.meta || (prev && prev.meta) || '',
            done: !!item.done,
            kind: prev && prev.kind ? prev.kind : 'custom',
            headId: prev && prev.headId ? prev.headId : null,
            zoneName: prev && prev.zoneName ? prev.zoneName : null,
            collectionKey: prev && prev.collectionKey ? prev.collectionKey : null
          };
        });
      }
      if (Array.isArray(data.newly_unlocked) && data.newly_unlocked.length) {
        if (!state.achievements || typeof state.achievements !== 'object') {
          state.achievements = { catalog: [], unlocked: {}, regions: [] };
        }
        data.newly_unlocked.forEach(item => {
          if (item && item.code) state.achievements.unlocked[item.code] = item.unlocked_at || new Date().toISOString();
        });
        const first = data.newly_unlocked[0] || {};
        showToast(t('ach.newMilestone', { title: achLabel(first.code, first.title || first.code) }));
        refreshAchievementsDom();
      }
      AppStorage.save();
    }

    // Sync silencioso: no bloquea la UI y nunca muestra muro de login.
    async function silentSync() {
      if (!state.account.loggedIn || !isOnline() || syncInFlight) return;
      syncInFlight = true;
      state.account.syncStatus = 'syncing';
      AppStorage.save();
      try {
        applySyncResult(await apiRequest('POST', '/sync', buildPayload(false)));
        state.account.syncStatus = 'synced';
        state.account.lastSyncAt = new Date().toISOString();
        AppStorage.save();
      } catch (error) {
        state.account.syncStatus = 'error';
        if (error.code === 'unauthorized' || error.status === 401) resetAccount();
        else AppStorage.save();
      } finally {
        syncInFlight = false;
        syncAccountStatusDom();
      }
    }

    // Rehidrata la cuenta al arrancar: la cookie es HttpOnly, así que se
    // pregunta a /api/me; sin red se conserva el último estado conocido.
    async function refreshAccount() {
      if (!isOnline()) return;
      try {
        const me = await apiRequest('GET', '/me');
        if (me && me.user) {
          state.account.loggedIn = true;
          state.account.email = me.user.email || '';
          state.account.displayName = me.user.display_name || '';
          state.account.role = me.user.role || '';
          state.account.capabilities = me.capabilities || me.user.capabilities || null;
          applySettings(me.settings);
          AppStorage.save();
          refreshFromScreen('#account-card');
        }
      } catch (error) {
        if (error.code === 'unauthorized' || error.status === 401) resetAccount();
      }
    }

    // F19: refresca /config (pilot_unlocked + rol) tras iniciar sesión, para que
    // un pilot/helper/artist/superadmin abra la app sin código de piloto.
    async function refreshConfigNow() {
      if (!isOnline()) return;
      try {
        const data = await apiRequest('GET', '/config');
        state.config = mergeConfig(data);
        try { localStorage.setItem(CONFIG_KEY, JSON.stringify(state.config)); } catch {}
      } catch (error) { /* sin red: se conserva la config cacheada */ }
    }

    function accountStatusLabel() {
      if (state.account.syncStatus === 'syncing') return 'Synkroniserer …';
      if (state.account.syncStatus === 'synced') return 'Synkronisert';
      if (state.account.syncStatus === 'error') return 'Synkronisering mislyktes';
      return 'Klar for synkronisering';
    }

    function syncAccountStatusDom() {
      const el = document.getElementById('account-sync-status');
      if (el) el.textContent = accountStatusLabel();
    }

    // ---------- F5 · Hitos sobrios (offline-first) ----------
    // Catálogo de respaldo para funcionar sin red la primera vez; cuando hay
    // sesión y API se sustituye por el catálogo y las fechas reales.
    const LOCAL_ACHIEVEMENTS = [
      { code: 'first-find', title: 'Første hode', description: 'Du fant ditt første jernhode.', rule: { type: 'found', count: 1 } },
      { code: 'explorer-10', title: 'Utforsker', description: 'Ti jernhoder funnet.', rule: { type: 'found', count: 10 } },
      { code: 'region-flekkefjord', title: 'Flekkefjord komplett', description: 'Alle jernhodene i Flekkefjord funnet.', rule: { type: 'region', region: 'flekkefjord' } },
      { code: 'region-knaben', title: 'Knaben komplett', description: 'Alle jernhodene på Knaben funnet.', rule: { type: 'region', region: 'knaben' } },
      { code: 'region-aseral', title: 'Åseral komplett', description: 'Alle jernhodene i Åseral funnet.', rule: { type: 'region', region: 'aseral' } },
      { code: 'region-rodloper', title: 'Rødløper komplett', description: 'Alle jernhodene på Rødløper funnet.', rule: { type: 'region', region: 'rodloper' } },
      { code: 'found-50', title: 'Femti hoder', description: 'Femti jernhoder funnet.', rule: { type: 'found', count: 50 } }
    ];
    const LOCAL_REGIONS = [['flekkefjord', 'Flekkefjord'], ['knaben', 'Knaben'], ['aseral', 'Åseral'], ['rodloper', 'Rødløper']];

    function localAchievementMetrics() {
      const found = new Set(Array.isArray(state.foundHeadIds) ? state.foundHeadIds : []);
      const regions = {};
      verifiedHeads.forEach(head => {
        if (headCollection(head) === 'hidden_head' || !head.region) return;
        if (!regions[head.region]) regions[head.region] = { slug: head.region, name: head.regionName || head.region, found: 0, total: 0 };
        regions[head.region].total += 1;
        if (found.has(head.id)) regions[head.region].found += 1;
      });
      return { foundCount: Math.max(Number(state.foundCount) || 0, found.size), regions };
    }

    async function fetchAchievements() {
      if (!isOnline()) return;
      try {
        const data = await apiRequest('GET', '/achievements');
        if (!data || !Array.isArray(data.achievements)) return;
        const unlocked = {};
        data.achievements.forEach(item => { if (item.unlocked_at) unlocked[item.code] = item.unlocked_at; });
        state.achievements = {
          catalog: data.achievements.map(item => ({ code: item.code, title: item.title, description: item.description, rule: item.rule })),
          unlocked,
          regions: Array.isArray(data.regions) ? data.regions : []
        };
        AppStorage.save();
        refreshAchievementsDom();
      } catch { /* sin red o sin API: se mantiene el progreso local */ }
    }

    function refreshAchievementsDom() {
      if (state.screen === 'profil' || state.screen === 'samling') render();
    }

    function achievementView() {
      const stored = state.achievements && Array.isArray(state.achievements.catalog) && state.achievements.catalog.length
        ? state.achievements
        : { catalog: LOCAL_ACHIEVEMENTS, unlocked: {}, regions: [] };
      const local = localAchievementMetrics();
      const serverRegions = {};
      (stored.regions || []).forEach(region => { if (region && region.slug) serverRegions[region.slug] = region; });
      const items = stored.catalog.map(ach => {
        const rule = ach.rule || {};
        let current = 0;
        let target = 0;
        if (rule.type === 'found') {
          current = local.foundCount;
          target = Number(rule.count) || 0;
        } else if (rule.type === 'region') {
          const region = local.regions[String(rule.region || '')] || serverRegions[String(rule.region || '')];
          if (region) { current = Number(region.found) || 0; target = Number(region.total) || 0; }
        }
        return {
          code: ach.code, title: ach.title, description: ach.description,
          current, target, completed: target > 0 && current >= target,
          unlockedAt: (stored.unlocked && stored.unlocked[ach.code]) || null
        };
      });
      const regions = LOCAL_REGIONS.map(([slug, name]) => {
        const localRegion = local.regions[slug] || serverRegions[slug] || {};
        return { slug, name, found: Number(localRegion.found) || 0, total: Number(localRegion.total) || 0 };
      });
      return { items, regions, unlockedCount: items.filter(item => item.completed || item.unlockedAt).length };
    }

    function achLabel(code, fallback) {
      const key = 'ach.' + code;
      const value = t(key);
      return value === key ? fallback : value;
    }
    function achDesc(code, fallback) {
      const key = 'ach.desc.' + code;
      const value = t(key);
      return value === key ? fallback : value;
    }

    function achievementsCardHtml() {
      if (!featureEnabled('achievements')) return '';
      const view = achievementView();
      return `<div class="card mt-3">
        <div class="row between">
          <b class="small">${t('ach.milestones')}</b>
          <span class="pill-badge tabular">${view.unlockedCount} / ${view.items.length}</span>
        </div>
        <p class="xs muted mt-2">${t('ach.lead')}</p>
        <div class="achievement-list mt-2">
          ${view.items.map(item => `
            <div class="achievement-row${item.completed ? ' is-done' : ''}">
              <span class="achievement-dot" aria-hidden="true"></span>
              <div style="flex:1;min-width:0">
                <b class="xs">${escapeHtml(achLabel(item.code, item.title))}</b>
                <span class="xs muted">${escapeHtml(achDesc(item.code, item.description))}</span>
                ${item.completed
                  ? `<span class="xs muted">${item.unlockedAt ? formatFoundDate(item.unlockedAt) : t('ach.done')}</span>`
                  : (item.target > 0 ? `<div class="review-bar"><span style="width:${Math.round((item.current / item.target) * 100)}%"></span></div><span class="xs muted tabular">${item.current} / ${item.target}</span>` : '')}
              </div>
            </div>`).join('')}
        </div>
      </div>`;
    }

    function regionProgressCardHtml() {
      if (!featureEnabled('achievements')) return '';
      const view = achievementView();
      return `<div class="card mt-3">
        <div class="row between">
          <b class="small">${t('ach.progressByArea')}</b>
          <span class="pill-badge tabular">${state.foundCount} / ${state.totalHeads}</span>
        </div>
        ${view.regions.map(region => `
          <div class="head-review-axis">
            <div class="row between">
              <span class="xs muted">${escapeHtml(region.name)}</span>
              <b class="tabular">${region.total ? `${region.found} / ${region.total}` : '–'}</b>
            </div>
            <div class="review-bar"><span style="width:${region.total ? Math.round((region.found / region.total) * 100) : 0}%"></span></div>
          </div>`).join('')}
      </div>`;
    }

    // ---------- F6 · Eventos anónimos en segundo plano (sin PII) ----------
    const EVENT_QUEUE = [];
    let eventFlushTimer = null;
    function trackEvent(event, head) {
      if (!featureEnabled('stats')) return;
      try {
        EVENT_QUEUE.push({ event, head_slug: head ? String(head.id) : null });
        if (EVENT_QUEUE.length >= 5) flushEvents();
        else if (!eventFlushTimer) eventFlushTimer = setTimeout(flushEvents, 8000);
      } catch {}
    }
    function flushEvents() {
      if (eventFlushTimer) { clearTimeout(eventFlushTimer); eventFlushTimer = null; }
      if (!EVENT_QUEUE.length) return;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      const batch = EVENT_QUEUE.splice(0, 20);
      const payload = JSON.stringify({ events: batch });
      try {
        if (typeof navigator !== 'undefined' && navigator.sendBeacon
          && navigator.sendBeacon(apiBase() + '/events', new Blob([payload], { type: 'application/json' }))) return;
      } catch {}
      try {
        fetch(apiBase() + '/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
          credentials: 'include'
        }).catch(() => {});
      } catch {}
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushEvents(); });
    }
    if (typeof window !== 'undefined') window.addEventListener('pagehide', flushEvents);

    // ---------- F19 · Telemetría ligera App vs HTML (heartbeat 45 s) ----------
    // device_id UUID anónimo + modo standalone/navegador + segundos activos
    // (0-300 por pulso) + instalación. Solo mientras la pestaña está visible;
    // envío final con sendBeacon al ocultar/cerrar. Silencioso offline/file://.
    const TELEMETRY_DEVICE_KEY = 'jernhoder_device_id';
    const TELEMETRY_INSTALLED_KEY = 'jernhoder_app_installed';
    const TELEMETRY_HEARTBEAT_MS = 45000;
    const TELEMETRY_ACTIVE_MAX = 300;
    let telemetryTimer = null;
    let telemetryLastSendAt = 0;
    let telemetryBooted = false;

    function telemetryStandalone() {
      try {
        if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
        if (navigator.standalone === true) return true;
      } catch {}
      return false;
    }

    function telemetryInstalled() {
      let stored = false;
      try { stored = localStorage.getItem(TELEMETRY_INSTALLED_KEY) === '1'; } catch {}
      if (telemetryStandalone() || stored) {
        if (!stored) {
          try { localStorage.setItem(TELEMETRY_INSTALLED_KEY, '1'); } catch {}
        }
        return true;
      }
      return false;
    }

    function telemetryUuid() {
      try {
        if (window.crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
      } catch {}
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : ((r & 0x3) | 0x8)).toString(16);
      });
    }

    function telemetryDeviceId() {
      let id = '';
      try { id = localStorage.getItem(TELEMETRY_DEVICE_KEY) || ''; } catch {}
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)) {
        id = telemetryUuid();
        try { localStorage.setItem(TELEMETRY_DEVICE_KEY, id); } catch {}
      }
      return id;
    }

    function telemetrySend(final) {
      try {
        if (location.protocol === 'file:') return false;
        if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
        const now = Date.now();
        const active = telemetryLastSendAt > 0
          ? Math.max(0, Math.min(TELEMETRY_ACTIVE_MAX, Math.round((now - telemetryLastSendAt) / 1000)))
          : 0;
        telemetryLastSendAt = now;
        const payload = {
          device_id: telemetryDeviceId(),
          mode: telemetryStandalone() ? 'app' : 'html',
          active_seconds: active,
          installed: telemetryInstalled()
        };
        const body = JSON.stringify(payload);
        if (final && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
          try {
            if (navigator.sendBeacon(apiBase() + '/telemetry', new Blob([body], { type: 'application/json' }))) return true;
          } catch {}
        }
        fetch(apiBase() + '/telemetry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          credentials: 'same-origin',
          keepalive: Boolean(final)
        }).catch(() => {});
        return true;
      } catch { return false; }
    }

    function telemetryTick() {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      telemetrySend(false);
    }

    function telemetryStartTimer() {
      if (telemetryTimer) clearInterval(telemetryTimer);
      telemetryTimer = setInterval(telemetryTick, TELEMETRY_HEARTBEAT_MS);
    }

    function telemetryStopTimer() {
      if (telemetryTimer) { clearInterval(telemetryTimer); telemetryTimer = null; }
    }

    function telemetryBoot() {
      if (telemetryBooted) return;
      telemetryBooted = true;
      telemetryDeviceId();
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      telemetryLastSendAt = Date.now();
      telemetrySend(false);
      telemetryStartTimer();
    }

    function telemetryOnVisibility() {
      if (!telemetryBooted) return;
      if (document.visibilityState === 'hidden') {
        telemetrySend(true);
        telemetryStopTimer();
        telemetryLastSendAt = 0;
      } else {
        telemetryLastSendAt = Date.now();
        telemetrySend(false);
        telemetryStartTimer();
      }
    }

    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', telemetryOnVisibility);
    if (typeof window !== 'undefined') {
      window.addEventListener('pagehide', () => { if (telemetryLastSendAt > 0) telemetrySend(true); });
      window.addEventListener('appinstalled', () => {
        try { localStorage.setItem(TELEMETRY_INSTALLED_KEY, '1'); } catch {}
        telemetrySend(false);
      });
      // Solo para pruebas/diagnóstico local; no contiene datos sensibles.
      window.__jernhoderTelemetry = {
        deviceId: telemetryDeviceId,
        send: final => telemetrySend(Boolean(final)),
        installed: telemetryInstalled,
        standalone: telemetryStandalone
      };
    }


    function accountInitials() {
      const name = state.account.displayName || t('account.defaultName');
      return name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'JF';
    }

    // F20: el rol de invitado se muestra en el idioma activo (no congela el NO
    // del arranque); con sesión se muestra el rol real de la cuenta.
    function profileRoleLabel() {
      if (state.account && state.account.loggedIn && state.account.role) return state.account.role;
      return t('profile.defaultRole');
    }

    // F19: accesos de rol en la PWA. Modo Campo para superadmin/artist/helper;
    // Admin completo solo para superadmin. El resto no ve ningún acceso.
    function accountRoleAccessHtml() {
      const role = state.account.role || '';
      const field = ['superadmin', 'artist', 'helper'].indexOf(role) !== -1;
      const admin = role === 'superadmin';
      if (!field && !admin) return '';
      return `
        <div class="account-role-block" id="account-role-access" data-role="${escapeHtml(role)}">
          <span class="xs muted">${t('access.tools')}</span>
          <div class="account-actions" style="margin-top:6px">
            ${field ? `<a class="btn btn-secondary" id="account-field-mode" data-access="field-mode" href="./admin.html?field=1">${t('access.fieldMode')}</a>` : ''}
            ${admin ? `<a class="btn btn-secondary" id="account-admin" data-access="admin" href="./admin.html">${t('access.admin')}</a>` : ''}
          </div>
        </div>`;
    }

    function accountSectionHtml() {
      if (accountForm === 'login' || accountForm === 'register') {
        const reg = accountForm === 'register';
        return `
          <div class="card mt-3" id="account-card">
            <div class="row between"><b class="small">${reg ? t('account.signUp') : t('account.signIn')}</b><span class="pill-badge">${t('account.optional')}</span></div>
            <p class="xs muted mt-2">${reg ? t('account.syncSub') : t('account.syncSubGuest')}</p>
            <form id="account-form" autocomplete="on" novalidate>
              ${reg ? `<label class="field-label" for="account-name">${t('account.name')}</label><input class="text-input" id="account-name" type="text" autocomplete="name" maxlength="80">` : ''}
              <label class="field-label" for="account-email">${t('account.email')}</label><input class="text-input" id="account-email" type="email" autocomplete="email" required>
              <label class="field-label" for="account-password">${t('account.password')}</label><input class="text-input" id="account-password" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" minlength="8" required>
              <p class="xs" id="account-form-error" role="alert" style="display:none;color:var(--accent)"></p>
              <div class="account-actions">
                <button class="btn btn-primary" id="account-form-submit" type="submit">${reg ? t('account.signUp') : t('account.signIn')}</button>
                <button class="btn btn-secondary" id="account-form-cancel" type="button">${t('account.cancel')}</button>
              </div>
            </form>
          </div>`;
      }
      if (state.account.loggedIn) {
        return `
          <div class="card mt-3" id="account-card">
            <div class="row between"><b class="small">${t('account.syncCard')}</b><span class="pill-badge pill-forest" id="account-sync-status">${accountStatusLabel()}</span></div>
            <div class="row mt-3" style="gap:10px">
              <div class="avatar-circle">${accountInitials()}</div>
              <div style="flex:1;min-width:0"><b class="small">${escapeHtml(state.account.displayName || t('account.defaultName'))}</b><p class="xs muted">${escapeHtml(state.account.email)}</p></div>
            </div>
            <div class="account-actions">
              <button class="btn btn-secondary" id="account-sync-now">${t('account.syncNow')}</button>
              <button class="btn btn-secondary" id="account-logout">${t('account.logout')}</button>
            </div>
          </div>`;
      }
      const transfer = transferNotice
        ? (transferNotice.kind === 'code'
          ? `<div class="transfer-result mt-3" id="transfer-result"><span class="xs muted">${t('account.transferCodeTitle')}</span><b class="transfer-code tabular">${escapeHtml(transferNotice.display)}</b><p class="xs muted">${t('account.transferValid')}</p><button class="btn btn-secondary" style="margin-top:8px" id="transfer-copy">${t('account.transferCopy')}</button></div>`
          : `<p class="xs mt-3" id="transfer-result" style="color:var(--accent)">${escapeHtml(transferNotice.message)}</p>`)
        : `<div id="transfer-result"></div>`;
      return `
        <div class="card mt-3" id="account-card">
          <div class="row between"><b class="small">${t('account.syncCard')}</b><span class="pill-badge">${t('account.optional')}</span></div>
          <p class="xs muted mt-2">${t('account.syncText')}</p>
          <div class="account-actions">
            <button class="btn btn-secondary" id="account-login-open">${t('account.signIn')}</button>
            <button class="btn btn-primary" id="account-register-open">${t('account.signUp')}</button>
          </div>
          <div class="account-divider">
            <b class="xs">${t('account.transferTitle')}</b>
            <p class="xs muted mt-2">${t('account.transferText')}</p>
            <div class="account-actions" style="margin-top:8px">
              <button class="btn btn-secondary" id="transfer-create">${t('account.transferCreate')}</button>
              <button class="btn btn-secondary" id="transfer-claim">${t('account.transferClaim')}</button>
            </div>
            ${transfer}
          </div>
        </div>`;
    }

    // Merge del traspaso anónimo en el dispositivo destino (sin pérdida).
    function applyTransferPayload(transfer) {
      if (!transfer) return;
      mergeVisits(transfer.visits);
      if (Array.isArray(transfer.bucketlist)) {
        const list = Array.isArray(state.bucketlist) ? state.bucketlist : [];
        let n = 0;
        transfer.bucketlist.forEach(item => {
          if (!item || !item.title) return;
          let id = String(item.id || '');
          if (!id || list.some(b => String(b.id) === id)) id = 'b_' + Date.now() + '_' + (++n);
          list.push({ id, trailId: item.trail_id || null, title: item.title, meta: item.meta || '', done: !!item.done });
        });
        state.bucketlist = list;
      }
      AppStorage.save();
    }

    function handleAccountSubmit() {
      const email = (document.getElementById('account-email') || {}).value || '';
      const password = (document.getElementById('account-password') || {}).value || '';
      const name = (document.getElementById('account-name') || {}).value || '';
      const errorEl = document.getElementById('account-form-error');
      const showError = msg => { if (errorEl) { errorEl.textContent = msg; errorEl.style.display = 'block'; } };
      const reg = accountForm === 'register';
      if (!email.trim()) return showError('Skriv inn e-postadressen din.');
      if (password.length < 8) return showError(t('account.passwordShort'));
      (async () => {
        try {
          const data = await apiRequest('POST', reg ? '/auth/register' : '/auth/login',
            reg ? { email: email.trim(), password, display_name: name.trim() || undefined } : { email: email.trim(), password });
          if (data && data.user) {
            state.account.loggedIn = true;
            state.account.email = data.user.email || email.trim();
            state.account.displayName = data.user.display_name || name.trim() || t('account.defaultName');
            state.account.role = data.user.role || data.role || '';
            state.account.capabilities = data.capabilities || data.user.capabilities || null;
            state.account.syncStatus = 'idle';
            accountForm = null;
            transferNotice = null;
            AppStorage.save();
            refreshFromScreen('#account-card');
            showToast(reg ? 'Konto opprettet' : 'Logget inn');
            silentSync();
            // F19: con rol pilot+ la puerta de piloto se abre sola al iniciar sesión.
            refreshConfigNow().then(() => {
              if (state.config.pilot_gate_enabled && state.config.pilot_unlocked) render('fade');
            }).catch(() => {});
          }
        } catch (error) {
          showError(error.message || t('account.genericError'));
        }
      })();
    }

    // ---------- F19-b · Autoservicio GDPR (exportar / cerrar cuenta) ----------
    function downloadBlobFile(blob, filename) {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 1200);
    }

    function localExportPayload() {
      return {
        exported_at: new Date().toISOString(),
        format: 'jernhoder-local-v1',
        user: {
          name: state.user.name,
          role: state.user.role,
          logged_in: Boolean(state.account.loggedIn),
          email: state.account.loggedIn ? state.account.email : null
        },
        found_head_ids: Array.isArray(state.foundHeadIds) ? state.foundHeadIds : [],
        found_head_dates: state.foundHeadDates || {},
        bucketlist: Array.isArray(state.bucketlist) ? state.bucketlist : [],
        settings: {
          auto_hints: state.user.autoHints,
          high_contrast: state.user.highContrast,
          new_head_alerts: state.user.newHeadAlerts
        }
      };
    }

    async function exportMyData() {
      const date = new Date().toISOString().slice(0, 10);
      if (state.account.loggedIn && isOnline()) {
        try {
          const response = await fetch(apiBase() + '/account/export', { credentials: 'same-origin', cache: 'no-store' });
          if (!response.ok) throw new Error('export_failed');
          const blob = await response.blob();
          const disposition = response.headers.get('content-disposition') || '';
          const match = /filename="([^"]+)"/.exec(disposition);
          downloadBlobFile(blob, match ? match[1] : `jernhoder-data-${date}.json`);
          showToast(t('gdpr.exported'));
          return;
        } catch (error) { /* sin red o error: se ofrece la copia local */ }
      }
      try {
        downloadBlobFile(
          new Blob([JSON.stringify(localExportPayload(), null, 2)], { type: 'application/json' }),
          `jernhoder-local-data-${date}.json`
        );
        showToast(t('gdpr.localExported'));
      } catch (error) {
        showToast(t('gdpr.exportError'));
      }
    }

    function openAccountDeleteModal() {
      if (!state.account.loggedIn) return;
      let modal = document.getElementById('gdpr-delete-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'gdpr-delete-modal';
        modal.className = 'gdpr-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'gdpr-delete-title');
        modal.innerHTML = `<div class="gdpr-modal-card">
          <button class="gdpr-modal-close" type="button" id="gdpr-delete-close" aria-label="${escapeHtml(t('gdpr.deleteCancel'))}">✕</button>
          <h2 id="gdpr-delete-title"></h2>
          <p id="gdpr-delete-body"></p>
          <label class="field-label" for="gdpr-delete-password" id="gdpr-delete-password-label"></label>
          <input class="text-input" id="gdpr-delete-password" type="password" autocomplete="current-password">
          <p class="xs" id="gdpr-delete-error" role="alert" style="color:var(--accent)" hidden></p>
          <div class="account-actions" style="margin-top:14px">
            <button class="btn btn-secondary" type="button" id="gdpr-delete-cancel"></button>
            <button class="btn btn-primary" type="button" id="gdpr-delete-confirm" style="background:var(--accent);border-color:var(--accent)"></button>
          </div>
        </div>`;
        document.body.appendChild(modal);
      }
      modal.querySelector('#gdpr-delete-title').textContent = t('gdpr.deleteTitle');
      modal.querySelector('#gdpr-delete-body').textContent = t('gdpr.deleteBody');
      modal.querySelector('#gdpr-delete-password-label').textContent = t('gdpr.deletePassword');
      modal.querySelector('#gdpr-delete-cancel').textContent = t('gdpr.deleteCancel');
      modal.querySelector('#gdpr-delete-confirm').textContent = t('gdpr.deleteConfirm');
      modal.querySelector('#gdpr-delete-close').setAttribute('aria-label', t('gdpr.deleteCancel'));
      const err = modal.querySelector('#gdpr-delete-error');
      err.hidden = true;
      const input = modal.querySelector('#gdpr-delete-password');
      input.value = '';
      modal.hidden = false;
      setTimeout(() => { try { input.focus(); } catch {} }, 40);
    }

    function closeAccountDeleteModal() {
      const modal = document.getElementById('gdpr-delete-modal');
      if (!modal) return;
      modal.hidden = true;
      const err = modal.querySelector('#gdpr-delete-error');
      if (err) err.hidden = true;
    }

    async function confirmAccountDelete() {
      const modal = document.getElementById('gdpr-delete-modal');
      if (!modal) return;
      const input = modal.querySelector('#gdpr-delete-password');
      const err = modal.querySelector('#gdpr-delete-error');
      const btn = modal.querySelector('#gdpr-delete-confirm');
      const password = input ? input.value : '';
      err.hidden = true;
      if (!password) {
        err.textContent = t('gdpr.deleteWrongPassword');
        err.hidden = false;
        if (input) input.focus();
        return;
      }
      if (btn) btn.disabled = true;
      try {
        const data = await apiRequest('POST', '/account/delete', { password });
        if (data && data.deleted) {
          closeAccountDeleteModal();
          try { localStorage.clear(); } catch {}
          location.reload();
          return;
        }
        err.textContent = t('gdpr.deleteError');
        err.hidden = false;
      } catch (error) {
        if (error.code === 'last_superadmin') err.textContent = t('gdpr.deleteLastSuperadmin');
        else if (error.code === 'invalid_confirmation') err.textContent = t('gdpr.deleteWrongPassword');
        else err.textContent = t('gdpr.deleteError');
        err.hidden = false;
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    function readChapterProgress(chapterId) {
      if (chapterId === CHAPTER_CONFIG.id) {
        return {
          found: state.foundCount,
          total: state.totalHeads,
          done: state.foundCount >= state.totalHeads
        };
      }
      try {
        const saved = JSON.parse(localStorage.getItem('hiddenheads_progress_v1.' + chapterId));
        if (saved && typeof saved.foundCount === 'number' && typeof saved.total === 'number') {
          return { found: saved.foundCount, total: saved.total, done: saved.foundCount >= saved.total };
        }
      } catch {}
      return null;
    }

    function chapterStatusLabel(chapter) {
      const progress = readChapterProgress(chapter.id);
      if (progress && progress.done) return t('pass.complete');
      if (progress) return t('pass.progress', { found: progress.found, total: progress.total });
      return chapter.current ? t('pass.progress', { found: 0, total: CHAPTER_CONFIG.total }) : t('pass.explore');
    }

    function hiddenHeadsPassportHtml() {
      return `
        <h2 class="section-label">${t('pass.title')}</h2>
        <div class="card mt-3">
          <div class="row between">
            <b class="small">${t('pass.cardTitle')}</b>
            <span class="pill-badge tabular" style="background:var(--accent-hidden-soft);color:var(--accent-hidden)">${t('pass.chapters', { count: HIDDENHEADS_CHAPTERS.length })}</span>
          </div>
          <p class="xs muted mt-2">${t('pass.intro')}</p>
          <div class="mt-3" style="display:grid;gap:8px">
            ${HIDDENHEADS_CHAPTERS.map(chapter => {
              const status = chapterStatusLabel(chapter);
              const done = status === t('pass.complete');
              const inner = `
                <div class="row between" style="gap:10px">
                  <div style="min-width:0">
                    <b class="small" style="display:inline-flex;align-items:center;gap:6px">${chapter.current ? icons.jernhoder : icons.hiddenHead}${escapeHtml(chapter.name)}</b>
                    <p class="xs muted">${escapeHtml(t(chapter.subtitle))}</p>
                  </div>
                  <span class="pill-badge ${done ? 'pill-forest' : ''}">${escapeHtml(status)}</span>
                </div>`;
              return chapter.current
                ? `<div class="card" style="padding:12px 14px">${inner}</div>`
                : `<a class="card card-interactive" href="${chapter.url}" target="_blank" rel="noopener noreferrer" style="display:block;padding:12px 14px;color:inherit;text-decoration:none">${inner}</a>`;
            }).join('')}
          </div>
        </div>`;
    }

    // ---------- Vær (MET/Yr), enkel og cachet ----------
    const WEATHER_CACHE_KEY = 'jernhoder_weather_v1';
    const WEATHER_TTL = 30 * 60 * 1000;
    const WEATHER_URL_BASE = 'https://api.met.no/weatherapi/locationforecast/2.0/compact';
    // La píldora superior muestra el tiempo de la ubicación actual (o del centro
    // de Flekkefjord si aún no hay fix). La vista «Mer info» de una pieza pide el
    // tiempo de SUS coordenadas; eso vive en memoria durante la sesión.
    function weatherUrl(lat, lng) {
      return `${WEATHER_URL_BASE}?lat=${Number(lat).toFixed(4)}&lon=${Number(lng).toFixed(4)}`;
    }
    const WEATHER_CENTER = { lat: 58.2975, lng: 6.6625 };
    const WEATHER_URL = weatherUrl(WEATHER_CENTER.lat, WEATHER_CENTER.lng);
    const headWeatherPromises = new Map();
    const headWeatherResults = new Map();
    let weatherCoords = { ...WEATHER_CENTER };
    let weatherRefreshTimer = null;
    let weatherCache = null;

    function weatherPointFromJson(json) {
      const timeseries = (json && json.properties && json.properties.timeseries) || [];
      if (!timeseries.length) return null;
      const entry = timeseries[0];
      const details = (entry.data && entry.data.instant && entry.data.instant.details) || {};
      const symbol = (entry.data && entry.data.next_1_hours && entry.data.next_1_hours.summary && entry.data.next_1_hours.summary.symbol_code)
        || (entry.data && entry.data.next_6_hours && entry.data.next_6_hours.summary && entry.data.next_6_hours.summary.symbol_code)
        || '';
      return {
        temp: Math.round(details.air_temperature ?? 0),
        wind: Math.round((details.wind_speed ?? 0) * 10) / 10,
        symbol
      };
    }

    function readWeatherCache() {
      try {
        const raw = JSON.parse(localStorage.getItem(WEATHER_CACHE_KEY));
        if (raw && Array.isArray(raw.series) && raw.series.length) return raw;
      } catch {}
      return null;
    }

    function weatherIcon(symbol) {
      const s = String(symbol || '');
      if (/thunder/.test(s)) return '⛈️';
      if (/sleet/.test(s)) return '🌨️';
      if (/snow/.test(s)) return '❄️';
      if (/rain/.test(s)) return '🌧️';
      if (/fog/.test(s)) return '🌫️';
      if (/partlycloudy/.test(s)) return '⛅';
      if (/cloudy/.test(s)) return '☁️';
      return '☀️';
    }

    function weatherPoint(series, targetMs) {
      let best = series[0];
      for (const point of series) {
        if (Math.abs(new Date(point.time).getTime() - targetMs) < Math.abs(new Date(best.time).getTime() - targetMs)) {
          best = point;
        }
      }
      return best;
    }

    function weatherText(point) {
      return weatherIcon(point.symbol) + ' ' + Math.round(point.temp) + '°C · ' + Math.round(point.wind) + ' m/s';
    }

    function updateWeatherUI() {
      const data = weatherCache;
      const pillIds = ['weather-utforsk', 'weather-kart'];
      const alertIds = ['weather-alert-utforsk', 'weather-alert-kart'];
      const strip = document.getElementById('weather-trip-strip');
      const card = document.getElementById('weather-trip-card');

      if (!data || !data.series.length) {
        pillIds.forEach(id => { const el = document.getElementById(id); if (el) el.hidden = true; });
        alertIds.forEach(id => { const el = document.getElementById(id); if (el) { el.hidden = true; el.textContent = ''; } });
        if (strip) strip.innerHTML = '';
        if (card) card.hidden = true;
        return;
      }

      const now = Date.now();
      const current = weatherPoint(data.series, now);
      const severe = current.wind > 12 || /snow|sleet|thunder/.test(current.symbol);
      const text = weatherText(current);
      pillIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) { el.textContent = text; el.hidden = false; }
      });

      const alertText = severe
        ? t('weather.severe', { wind: Math.round(current.wind) })
        : '';
      alertIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) { el.textContent = alertText; el.hidden = !severe; }
      });

      if (strip && card) {
        const columns = [
          { label: t('weather.now'), at: now },
          { label: t('weather.plus3'), at: now + 3 * 3600 * 1000 },
          { label: t('weather.tomorrow'), at: now + 24 * 3600 * 1000 },
          { label: t('weather.dayAfter'), at: now + 48 * 3600 * 1000 }
        ];
        strip.innerHTML = columns.map(column => {
          const point = weatherPoint(data.series, column.at);
          return '<div class="weather-col"><span class="xs muted">' + column.label + '</span>'
            + '<b>' + weatherIcon(point.symbol) + ' ' + Math.round(point.temp) + '°C</b>'
            + '<span class="xs muted tabular">' + Math.round(point.wind) + ' m/s</span></div>';
        }).join('');
        card.hidden = false;
      }
    }

    async function refreshWeather() {
      const coords = mapGpsActive && mapGpsLastFix
        ? { lat: mapGpsLastFix.lat, lng: mapGpsLastFix.lng }
        : { ...WEATHER_CENTER };
      weatherCoords = coords;
      const cached = readWeatherCache();
      const samePlace = cached && Math.abs(cached.lat - coords.lat) < 0.001 && Math.abs(cached.lng - coords.lng) < 0.001;
      if (cached && samePlace && Date.now() - cached.at < WEATHER_TTL) {
        weatherCache = cached;
        updateWeatherUI();
        return;
      }
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 6000);
        const response = await fetch(weatherUrl(coords.lat, coords.lng), { signal: controller.signal });
        clearTimeout(timer);
        if (!response.ok) throw new Error('weather ' + response.status);
        const json = await response.json();
        const timeseries = (json && json.properties && json.properties.timeseries) || [];
        const series = timeseries.slice(0, 48).map(entry => {
          const details = (entry.data && entry.data.instant && entry.data.instant.details) || {};
          const next = (entry.data && entry.data.next_1_hours && entry.data.next_1_hours.summary && entry.data.next_1_hours.summary.symbol_code)
            || (entry.data && entry.data.next_6_hours && entry.data.next_6_hours.summary && entry.data.next_6_hours.summary.symbol_code)
            || '';
          return {
            time: entry.time,
            temp: Math.round(details.air_temperature ?? 0),
            wind: Math.round((details.wind_speed ?? 0) * 10) / 10,
            symbol: next
          };
        }).filter(point => point.time);
        if (!series.length) throw new Error('no weather');
        weatherCache = { at: Date.now(), lat: coords.lat, lng: coords.lng, series };
        try { localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(weatherCache)); } catch {}
      } catch {
        // Fallback limpio: sin red se usa la caché anterior o no se muestra nada.
        weatherCache = cached && samePlace ? cached : null;
      }
      updateWeatherUI();
    }

    // El primer fix GPS reubica la píldora del tiempo en la posición real; se
    // agrupa con un pequeño debounce para no pedir la API en cada fix.
    function refreshWeatherSoon() {
      clearTimeout(weatherRefreshTimer);
      weatherRefreshTimer = setTimeout(() => { refreshWeather(); }, 1500);
    }

    // Tiempo por coordenadas para la vista «Mer info»: una sola petición por
    // pieza y sesión; si falla, se recuerda el fallo y la línea queda oculta.
    function fetchHeadWeather(head) {
      const key = String(head.id);
      if (headWeatherResults.has(key)) return Promise.resolve(headWeatherResults.get(key));
      if (headWeatherPromises.has(key)) return headWeatherPromises.get(key);
      const promise = (async () => {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 6000);
          const response = await fetch(weatherUrl(head.latitude, head.longitude), { signal: controller.signal });
          clearTimeout(timer);
          if (!response.ok) throw new Error('weather ' + response.status);
          const json = await response.json();
          const point = weatherPointFromJson(json);
          if (!point) throw new Error('no weather');
          const result = { ok: true, text: weatherText(point) };
          headWeatherResults.set(key, result);
          return result;
        } catch {
          const result = { ok: false };
          headWeatherResults.set(key, result);
          return result;
        } finally {
          headWeatherPromises.delete(key);
        }
      })();
      headWeatherPromises.set(key, promise);
      return promise;
    }

    // ---------- Nombres reales de los jernhoder ----------
    function headNumber(head) {
      const index = Array.isArray(verifiedHeads) ? verifiedHeads.findIndex(item => item.id === head.id) : -1;
      if (index >= 0) return String(index + 1).padStart(3, '0');
      const match = String(head && head.id ? head.id : '').match(/(\d+)/);
      return match ? match[1].padStart(3, '0') : '000';
    }

    function headLabel(head) {
      return head ? '#' + headNumber(head) + ' · ' + head.name : '';
    }

    function currentHead() {
      if (state.selectedHead) return state.selectedHead;
      if (!Array.isArray(verifiedHeads) || !verifiedHeads.length) return null;
      const trail = getSelectedTrail();
      if (!trail || trail.lat == null) return null;
      let best = null;
      verifiedHeads.forEach(head => {
        if (typeof head.latitude !== 'number' || typeof head.longitude !== 'number') return;
        const meters = haversineMeters(trail.lat, trail.lng, head.latitude, head.longitude);
        if (!best || meters < best.meters) best = { head, meters };
      });
      return best ? best.head : null;
    }

    function formatFoundDate(iso) {
      if (!iso) return '';
      const date = new Date(iso);
      if (isNaN(date.getTime())) return '';
      try {
        return new Intl.DateTimeFormat('nb-NO', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
      } catch {
        return date.toLocaleDateString('nb-NO');
      }
    }

    function projectStoryHtml() {
      return `
        <div class="card mt-3">
          <b class="small">${t('profile.aboutTitle')}</b>
          <p class="xs muted mt-2">${t('profile.about')}</p>
        </div>`;
    }

    const screenMeta = [
      { id: 'velkommen', num: '01', name: 'nav.velkommen', tab: null, darkStatus: true, hideBar: true },
      { id: 'utforsk', num: '02', name: 'nav.utforsk', tab: 'utforsk' },
      { id: 'kart', num: '03', name: 'nav.kart', tab: 'kart' },
      { id: 'filtre', num: '04', name: 'nav.filtre', tab: 'utforsk', hideBar: true },
      { id: 'detaljer', num: '05', name: 'nav.detaljer', tab: 'utforsk', hideBar: true },
      { id: 'profil_rute', num: '06', name: 'nav.profil_rute', tab: 'utforsk', hideBar: true },
      { id: 'underveis', num: '07', name: 'nav.underveis', tab: 'kart', hideBar: true },
      { id: 'funnet', num: '08', name: 'nav.funnet', tab: 'samling', hideBar: true },
      { id: 'samling', num: '09', name: 'nav.samling', tab: 'samling' },
      // F20: el cuarto tab es «Mer»; las 4 secciones viven como subvistas con volver.
      { id: 'mer', num: '10', name: 'nav.mer', tab: 'mer' },
      { id: 'profil', num: '11', name: 'nav.profil', tab: 'mer', hideBar: true },
      { id: 'planlegging', num: '12', name: 'nav.planlegging', tab: 'mer', hideBar: true },
      { id: 'om', num: '13', name: 'nav.om', tab: 'mer', hideBar: true },
      { id: 'innstillinger', num: '14', name: 'nav.innstillinger', tab: 'mer', hideBar: true }
    ];

    function computeConsensus(trail) {
      const list = trail.reviews;
      const total = list.length;
      if (!total) {
        return {
          total: 0,
          dryPct: 100,
          kidPct: 100,
          matchDiffPct: 100,
          summaryLine: t('review.noResponses')
        };
      }
      const dryCount = list.filter(r => r.surface === 'Tørt og fint').length;
      const kidCount = list.filter(r => r.kidFriendly).length;
      const diffCount = list.filter(r => r.perceivedDiff === trail.difficulty).length;

      const dryPct = Math.round((dryCount / total) * 100);
      const kidPct = Math.round((kidCount / total) * 100);
      const matchDiffPct = Math.round((diffCount / total) * 100);

      const surfaceVerdict = dryPct >= 65 ? t('review.dryVerdict') : t('review.wetVerdict');
      const familyVerdict = kidPct >= 75 ? t('review.familyYes') : t('review.familyOlder');
      const summaryLine = t('review.summary', { total, surface: surfaceVerdict, dryPct, family: familyVerdict, kidPct });

      return { total, dryPct, kidPct, matchDiffPct, summaryLine };
    }

    function getSelectedTrail() {
      return state.trails.find(t => t.id === state.selectedTrailId) || state.trails[0];
    }

    function buildElevationSvg(points) {
      const maxVal = Math.max(...points, 10);
      const coords = points.map((val, idx) => {
        const x = 8 + (idx / (points.length - 1)) * 224;
        const y = 74 - (val / maxVal) * 58;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      });
      const linePath = `M ${coords.join(' L ')}`;
      const areaPath = `${linePath} L 232,78 L 8,78 Z`;
      return `
        <svg viewBox="0 0 240 86" style="width:100%;height:92px;display:block;margin-top:10px" role="img" aria-label="${t('route.elevation')}">
          <line x1="8" y1="16" x2="232" y2="16" stroke="#e3e6de" stroke-dasharray="3 3"/>
          <line x1="8" y1="46" x2="232" y2="46" stroke="#e3e6de" stroke-dasharray="3 3"/>
          <line x1="8" y1="76" x2="232" y2="76" stroke="#d9dcd3"/>
          <path d="${areaPath}" fill="var(--accent-soft)"/>
          <path d="${linePath}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;
    }

    function showToast(msg) {
      const el = document.getElementById('toast-pill');
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(el._timer);
      el._timer = setTimeout(() => el.classList.remove('show'), 2300);
    }

    // F3 · Varsler reales con Web Push (VAPID). Si el navegador no soporta Push,
    // se degrada limpio: el interruptor vuelve a off y se avisa, sin romper nada.
    function setAlertsPreference(enabled) {
      state.user.newHeadAlerts = enabled;
      AppStorage.save();
      const sw = document.getElementById('toggle-alerts');
      if (sw) {
        sw.classList.toggle('on', enabled);
        sw.setAttribute('aria-checked', String(enabled));
      }
      showToast(t(enabled ? 'alerts.on' : 'alerts.off'));
    }

    function pushSupported() {
      return typeof navigator !== 'undefined'
        && 'serviceWorker' in navigator
        && 'PushManager' in window
        && 'Notification' in window;
    }

    function urlBase64ToUint8Array(base64String) {
      const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
      const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
      const raw = atob(base64);
      const output = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i += 1) output[i] = raw.charCodeAt(i);
      return output;
    }

    async function enableAlerts() {
      if (!pushSupported()) {
        setAlertsPreference(false);
        showToast('Este navegador no admite notificaciones push.');
        return;
      }
      try {
        const permission = Notification.permission === 'granted'
          ? 'granted'
          : await Notification.requestPermission();
        if (permission !== 'granted') {
          showToast(t('alerts.revoked'));
          return;
        }
        const keyResponse = await apiRequest('GET', '/push/vapid-public-key');
        const publicKey = keyResponse && keyResponse.publicKey ? String(keyResponse.publicKey) : '';
        if (!publicKey) {
          showToast('Push no está configurado en el servidor.');
          return;
        }
        const registration = await navigator.serviceWorker.ready;
        let subscription = await registration.pushManager.getSubscription();
        if (!subscription) {
          subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(publicKey)
          });
        }
        const json = subscription.toJSON ? subscription.toJSON() : {};
        const keys = json.keys || {};
        await apiRequest('POST', '/push/subscribe', {
          endpoint: subscription.endpoint,
          keys: { p256dh: keys.p256dh || '', auth: keys.auth || '' }
        });
        setAlertsPreference(true);
      } catch (error) {
        setAlertsPreference(false);
        showToast('No se pudo activar las notificaciones push.');
      }
    }

    async function disableAlerts() {
      try {
        if (pushSupported()) {
          const registration = await navigator.serviceWorker.getRegistration();
          const subscription = registration ? await registration.pushManager.getSubscription() : null;
          if (subscription) {
            try { await apiRequest('DELETE', '/push/subscribe', { endpoint: subscription.endpoint }); } catch {}
            try { await subscription.unsubscribe(); } catch {}
          }
        }
      } catch {}
      setAlertsPreference(false);
    }

    function triggerPushWarning(dist) {
      const banner = document.getElementById('push-warning');
      const badge = document.getElementById('push-dist-badge');
      const title = document.getElementById('push-title');
      const text = document.getElementById('push-warning-text');
      if (!banner) return;

      const unlocked = dist <= 5;
      banner.dataset.state = unlocked ? 'unlocked' : 'near';
      if (title) title.textContent = unlocked ? t('push.unlockedTitle') : t('push.nearTitle');
      badge.textContent = `${dist} m`;
      text.textContent = unlocked ? t('push.unlockedBody') : t('push.nearBody');

      banner.classList.add('visible');
      clearTimeout(banner._timer);
      banner._timer = setTimeout(() => banner.classList.remove('visible'), 5200);
    }

    // ---------- Feedback al acercarse: haptics + notificación local ----------
    // Umbrales con histéresis: la alerta se re-arma al alejarse de verdad, no al
    // oscilar en el borde (30 m -> se re-arma a 40 m; 5 m -> a 10 m).
    const PROXIMITY = { near: 30, unlock: 5, nearReset: 40, unlockReset: 10 };

    // Pulso seco y seguro (12 ms) para los gestos propios de la app. Sólo
    // vibra si navigator.vibrate existe (en iOS es un no-op silencioso), si el
    // usuario no pidió menos movimiento y siempre desde un handler directo.
    const REDUCED_MOTION_QUERY = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

    function prefersReducedMotion() {
      return !!(REDUCED_MOTION_QUERY && REDUCED_MOTION_QUERY.matches);
    }

    function triggerHaptic(pattern = 12) {
      if (prefersReducedMotion()) return false;
      try {
        if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return false;
        return navigator.vibrate(pattern);
      } catch {
        return false;
      }
    }

    function nativePlugin(name) {
      const cap = typeof window !== 'undefined' ? window.Capacitor : null;
      if (!cap || typeof cap.isNativePlatform !== 'function' || !cap.isNativePlatform()) return null;
      return (cap.Plugins && cap.Plugins[name]) || null;
    }

    async function hapticFeedback(kind) {
      const Haptics = nativePlugin('Haptics');
      try {
        if (Haptics) {
          if (kind === 'unlock') await Haptics.notification({ type: 'SUCCESS' });
          else await Haptics.impact({ style: 'LIGHT' });
          return;
        }
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(kind === 'unlock' ? [28, 60, 28] : 24);
        }
      } catch {}
    }

    async function localNotification(kind, meters) {
      const title = kind === 'unlock' ? t('push.unlockedTitle') : t('push.nearTitle');
      const body = kind === 'unlock'
        ? t('push.notifUnlockedBody', { meters })
        : t('push.notifNearBody', { meters });
      try {
        const LocalNotifications = nativePlugin('LocalNotifications');
        if (LocalNotifications) {
          let permission = await LocalNotifications.checkPermissions();
          if (permission.display !== 'granted') permission = await LocalNotifications.requestPermissions();
          if (permission.display !== 'granted') return;
          await LocalNotifications.schedule({
            notifications: [{
              id: kind === 'unlock' ? 1002 : 1001,
              title,
              body,
              channelId: 'jernhoder-proximity',
              schedule: { at: new Date(Date.now() + 400) }
            }]
          });
          return;
        }
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          const notice = new Notification(title, { body, tag: `jernhoder-${kind}` });
          setTimeout(() => { try { notice.close(); } catch {} }, 8000);
        }
      } catch {}
    }

    // Pide permiso al encender el GPS (dentro del gesto del usuario) y prepara el canal Android.
    async function primeAlertPermissions() {
      const LocalNotifications = nativePlugin('LocalNotifications');
      try {
        if (LocalNotifications) {
          let permission = await LocalNotifications.checkPermissions();
          if (permission.display !== 'granted') await LocalNotifications.requestPermissions();
          await LocalNotifications.createChannel({
            id: 'jernhoder-proximity',
            name: t('push.channelName'),
            description: t('push.channelDesc'),
            importance: 4,
            visibility: 1,
            vibration: true
          });
          return;
        }
        if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
          await Notification.requestPermission();
        }
      } catch {}
    }

    function fireProximityAlert(kind, meters) {
      if (!state.gpsActive) return; // simulador y demo no alertan
      void hapticFeedback(kind);
      void localNotification(kind, meters);
    }

    function updateProximity(meters) {
      const prev = state.distanceMeters;
      state.distanceMeters = meters;
      state.unlockedPulse = meters <= PROXIMITY.unlock && prev > PROXIMITY.unlock;

      // Re-armar solo al alejarse de verdad del umbral.
      if (meters > PROXIMITY.nearReset) state.pushTriggered30m = false;
      if (meters > PROXIMITY.unlockReset) state.unlockedAlerted = false;

      const unlockNow = meters <= PROXIMITY.unlock && !state.unlockedAlerted;
      const nearNow = meters <= PROXIMITY.near && !state.pushTriggered30m;

      if (meters > PROXIMITY.near) {
        setIsland('Flekkefjord · 107', false);
      } else if (nearNow) {
        state.pushTriggered30m = true;
        setIsland(t('island.near', { meters }), true);
        triggerPushWarning(meters);
        if (!unlockNow) fireProximityAlert('near', meters);
      } else {
        setIsland(meters <= PROXIMITY.unlock ? t('island.ready', { meters }) : t('island.near', { meters }), true);
      }

      if (unlockNow) {
        state.unlockedAlerted = true;
        setIsland(`Klar til funn · ${meters} m`, true);
        triggerPushWarning(meters);
        fireProximityAlert('unlock', meters);
      }
    }

    // ---------- Compartir: hoja nativa (@capacitor/share) + web ----------
    // En la app usa la hoja del sistema; en el navegador, navigator.share y, si no
    // existe o falla, copia al portapapeles con aviso.
    const SHARE_URL = 'https://christiansunde.no/finnhodet';

    function sharePlugin() {
      const cap = typeof window !== 'undefined' ? window.Capacitor : null;
      if (!cap || typeof cap.isNativePlatform !== 'function' || !cap.isNativePlatform()) return null;
      return (cap.Plugins && cap.Plugins.Share) || null;
    }

    async function copyToClipboard(text) {
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch {}
      try {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(temp);
        return copied;
      } catch {
        return false;
      }
    }

    async function shareContent(payload) {
      const Share = sharePlugin();
      const canWebShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
      if (Share || canWebShare) {
        try {
          if (Share) {
            await Share.share({ title: payload.title, text: payload.text, url: payload.url, dialogTitle: payload.title });
          } else {
            await navigator.share({ title: payload.title, text: payload.text, url: payload.url });
          }
          return 'shared';
        } catch (error) {
          const aborted = error && (error.name === 'AbortError' || /abort|cancel/i.test(String(error.message || '')));
          if (aborted) return 'cancelled';
          // Si la hoja falla, seguimos al portapapeles.
        }
      }
      const copied = await copyToClipboard(`${payload.text} ${payload.url}`);
      return copied ? 'copied' : 'failed';
    }

    async function shareAndToast(payload) {
      const result = await shareContent(payload);
      if (result === 'shared') showToast('Delt');
      else if (result === 'copied') showToast('Delingstekst kopiert (#finnhodet #hiddenheads)');
      else if (result === 'failed') showToast('Kunne ikke dele. Kopier teksten manuelt.');
    }

    function setIsland(text, expanded = false) {
      const island = document.getElementById('dynamic-island');
      const label = document.getElementById('island-label');
      if (!island || !label) return;
      label.textContent = text;
      island.classList.toggle('expanded', expanded);
    }

    function navigate(targetId, direction = 'push') {
      if (state.screen !== targetId && direction === 'push') {
        state.history.push(state.screen);
      }
      // Salir de Kart cierra el modo búsqueda: el panel de proximidad sólo vive
      // allí donde el usuario lo abrió.
      if (targetId !== 'kart' && mapSearchActive) {
        mapSearchActive = false;
        setSearchChrome(false);
        hideMapNearBanner();
      }
      // GPS er globalt: sporingen fortsetter på tvers av skjermer, så en aktiv
      // økt overlever navigering mellom Utforsk, Kart, Detaljer, Underveis og
      // Min samling. Den stopper bare når brukeren slår den av selv.
      state.screen = targetId;
      // F17: la barra/aviso del buscador son efímeros de la pantalla de mapa.
      mapSearchOpen = false;
      hideMapSearchNotice();
      hideMapSearchPill();
      if (targetId === 'underveis') {
        state.showHintInHike = mapHintRequested ? true : state.user.autoHints;
        mapHintRequested = false;
        // Med GPS på beholder vi siste målte avstand; simulatoren starter på 42 m.
        if (!state.gpsActive) state.distanceMeters = 42;
        state.pushTriggered30m = false;
        state.unlockedAlerted = false;
      }
      AppStorage.save();
      render(direction);
    }

    function goBack() {
      const prev = state.history.pop() || 'utforsk';
      state.screen = prev;
      AppStorage.save();
      render('pop');
    }

    function registerNewHead() {
      if (state.distanceMeters > 5) {
        showToast(t('hike.tooFar', { meters: state.distanceMeters }));
        return;
      }
      const trail = getSelectedTrail();
      if (!trail.found) {
        trail.found = true;
        if (state.foundCount < state.totalHeads) state.foundCount += 1;
      } else if (state.foundCount < state.totalHeads) {
        state.foundCount += 1;
      }
      // El cabeza verificada elegida en el mapa pasa a «funnet» y se repinta al instante.
      if (state.selectedHead && !isHeadFound(state.selectedHead)) {
        state.foundHeadIds.push(state.selectedHead.id);
        state.foundHeadDates[state.selectedHead.id] = new Date().toISOString();
        if (leafletMap) drawVerifiedHeads(false);
      }
      trackEvent('found_head', state.selectedHead);
      // Un solo pulso seco: el hallazgo se confirma con el mismo gesto que lo registra.
      triggerHaptic(12);
      setIsland(`Funnet · ${state.foundCount}/${state.totalHeads}`, true);
      syncVerifiedCount();
      silentSync();
      navigate('funnet', 'push');
    }

    function downloadOfflineMap(mapKey, label) {
      if (state.offlineMaps[mapKey] || state.downloadingMapId === mapKey) return;
      state.downloadingMapId = mapKey;
      setIsland('Laster ned kartutsnitt …', true);
      syncDownloadButton();
      setTimeout(() => {
        state.downloadingMapId = null;
        state.offlineMaps[mapKey] = true;
        AppStorage.save();
        setIsland('Kart klart uten nett', true);
        showToast(`${label} lagret uten dekning`);
        syncDownloadButton();
      }, 950);
    }

    function refreshFromScreen(selector) {
      const live = document.querySelector(selector);
      if (!live) return;
      const tpl = document.createElement('template');
      tpl.innerHTML = renderScreenHTML(state.screen);
      const fresh = tpl.content.querySelector(selector);
      if (fresh) live.innerHTML = fresh.innerHTML;
    }

    function syncChips(key, value) {
      document.querySelectorAll(`[data-${key}]`).forEach(btn => {
        btn.classList.toggle('active', btn.dataset[key] === value);
      });
    }

    // Los filtros de foco alimentan las tarjetas de Utforsk: un único repintado.
    function applyFilterVisibility() {
      applyHeadVisibility();
    }

    function applyCollectionVisibility() {
      document.querySelectorAll('#collection-grid [data-trail]').forEach(item => {
        const t = state.trails.find(x => x.id === item.dataset.trail);
        if (!t) return;
        item.hidden = !(state.collectionTab === 'Alle' || (state.collectionTab === 'Funnet' ? t.found : !t.found));
      });
    }

    function syncProximityUI() {
      const dist = state.distanceMeters;
      const canRegister = dist <= 5;
      const nearZone = dist <= 30;
      const pill = document.getElementById('distance-pill');
      if (pill) {
        pill.textContent = `${dist} m unna`;
        pill.style.background = canRegister ? 'var(--accent)' : 'var(--forest)';
      }
      const status = document.getElementById('proximity-status');
      if (status) {
        status.textContent = canRegister
          ? t('hike.atSpot')
          : nearZone ? t('hike.nearHead') : t('hike.followTerrain');
        status.style.color = canRegister ? 'var(--accent)' : 'var(--forest)';
      }
      const radar = document.getElementById('radar-overlay');
      if (radar) radar.style.setProperty('--radar-speed', canRegister ? '1.1s' : nearZone ? '1.6s' : '2.4s');
      const btn = document.getElementById('quick-checkin-btn');
      if (btn) {
        btn.disabled = !canRegister;
        btn.innerHTML = `${icons.check} ${canRegister ? t('hike.checkIn') : t('hike.locked', { dist })}`;
        btn.classList.toggle('unlocked', state.unlockedPulse);
        if (state.unlockedPulse) state.unlockedPulse = false;
      }
      const gpsVal = document.getElementById('gps-tester-val');
      if (gpsVal) gpsVal.textContent = `${dist} m`;
    }

    // ---------- GPS real: adaptador web + nativo (@capacitor/geolocation) ----------
    // I nettleseren brukes navigator.geolocation; i appen (Capacitor) plugin-en, slik at
    // systemtillatelser og posisjon håndteres riktig på iOS/Android.
    const GPS_OPTIONS = { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 };
    const GPS_WEAK_ACCURACY = 25; // over denne regnes posisjonen som usikker

    const NativeGeolocation = (() => {
      const cap = typeof window !== 'undefined' ? window.Capacitor : null;
      const native = cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform();
      return native && cap.Plugins && cap.Plugins.Geolocation ? cap.Plugins.Geolocation : null;
    })();

    const GeoAdapter = {
      isNative: Boolean(NativeGeolocation),
      async request() {
        if (!NativeGeolocation) return true;
        const status = await NativeGeolocation.requestPermissions();
        return status.location === 'granted' || status.coarseLocation === 'granted';
      },
      async watch(onFix, onError) {
        if (NativeGeolocation) {
          const id = await NativeGeolocation.watchPosition(GPS_OPTIONS, (pos, err) => {
            if (err) onError(err);
            else if (pos) onFix(pos);
          });
          return { native: true, id };
        }
        const id = navigator.geolocation.watchPosition(onFix, onError, GPS_OPTIONS);
        return { native: false, id };
      },
      async clear(handle) {
        if (!handle) return;
        if (handle.native) await NativeGeolocation.clearWatch({ id: handle.id });
        else navigator.geolocation.clearWatch(handle.id);
      }
    };

    function haversineMeters(lat1, lon1, lat2, lon2) {
      const R = 6371000;
      const toRad = (deg) => (deg * Math.PI) / 180;
      const dLat = toRad(lat2 - lat1);
      const dLon = toRad(lon2 - lon1);
      const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
      return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    // Lett medianfiltrering: GPS-hopp på noen meter skal ikke få avstanden til å blinke.
    let gpsRecent = [];
    function smoothGpsDistance(meters) {
      gpsRecent.push(meters);
      if (gpsRecent.length > 3) gpsRecent.shift();
      const sorted = [...gpsRecent].sort((a, b) => a - b);
      return sorted[Math.floor(sorted.length / 2)];
    }

    function syncGpsButton() {
      const btn = document.getElementById('gps-toggle');
      if (btn) {
        btn.textContent = state.gpsActive ? t('map.gpsOn') : t('map.useGps');
        btn.setAttribute('aria-pressed', String(state.gpsActive));
        btn.style.background = state.gpsActive ? 'var(--accent)' : 'var(--forest)';
      }
      const line = document.getElementById('gps-status');
      if (line) {
        if (!state.gpsActive) {
          line.hidden = true;
          line.textContent = '';
        } else {
          line.hidden = false;
          if (state.gpsAccuracy == null) {
            line.textContent = t('map.gpsLocating');
          } else if (state.gpsAccuracy > GPS_WEAK_ACCURACY) {
            line.textContent = t('map.gpsWeak', { accuracy: state.gpsAccuracy });
          } else {
            line.textContent = t('map.gpsUpdating', { accuracy: state.gpsAccuracy });
          }
        }
      }
      // Simulatoren er bare demo: den forsvinner når GPS overtar, og kommer tilbake
      // synkronisert med siste kjente avstand når GPS slås av.
      const tester = document.getElementById('gps-tester');
      if (tester) {
        tester.hidden = state.screen !== 'underveis' || state.gpsActive;
        if (!tester.hidden) {
          const slider = document.getElementById('distance-sim-slider');
          if (slider) slider.value = state.distanceMeters;
        }
      }
    }

    function stopGpsWatch(silent, options) {
      const handle = state.gpsWatch;
      state.gpsWatch = null;
      state.gpsActive = false;
      // Ved automatisk gjenopptak beholder vi siste nøyaktighet, slik at UI-et
      // viser en verdi med en gang i stedet for «Henter GPS-posisjon …».
      if (!options || options.keepAccuracy !== true) {
        state.gpsAccuracy = null;
        gpsRecent = [];
      }
      if (handle) GeoAdapter.clear(handle).catch(() => {});
      syncGpsButton();
      if (!silent) showToast(t('map.gpsOffTitle'));
    }

    function gpsError(error) {
      stopGpsWatch(true);
      const code = error && error.code;
      const message = String((error && error.message) || '');
      const denied = code === 1 || code === '1' || /denied|permission|avslag/i.test(message);
      const timedOut = code === 3 || code === '3' || /timeout|timed out|tidsavbrudd/i.test(message);
      showToast(denied
        ? t('map.gpsDenied')
        : timedOut
          ? t('map.gpsNoFix')
          : t('map.gpsFailed'));
    }

    function onGpsFix(position) {
      if (!state.gpsActive) return; // fiks som kommer etter at GPS ble slått av
      const hadFix = Boolean(mapGpsLastFix);
      const trail = getSelectedTrail();
      const target = state.selectedHead || (trail && trail.lat != null ? trail : { lat: 58.302, lng: 6.652 });
      const meters = haversineMeters(
        position.coords.latitude,
        position.coords.longitude,
        target.lat,
        target.lng
      );
      state.gpsAccuracy = Math.round(position.coords.accuracy || 0);
      // Kartet deler siste posisjon, slik at punktet kan tegnes umiddelbart når
      // man åpner 03 Kart med GPS som allerede er slått på.
      mapGpsLastFix = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: state.gpsAccuracy
      };
      updateProximity(Math.max(0, Math.round(smoothGpsDistance(meters))));
      syncProximityUI();
      syncGpsButton();
      onFirstSpotlightFix(hadFix);
    }

    let gpsStarting = false;
    async function startGpsWatch(options) {
      const opts = options || {};
      if (gpsStarting) return;
      if (!GeoAdapter.isNative && !('geolocation' in navigator)) {
        showToast(t('map.gpsUnsupported'));
        return;
      }
      gpsStarting = true;
      // Gjenopptak etter bakgrunn beholder målestatusen, slik at skjermen ikke
      // blinker tilbake til «Henter GPS-posisjon …».
      stopGpsWatch(true, { keepAccuracy: opts.silent === true });
      state.gpsActive = true;
      if (opts.silent !== true) {
        state.gpsAccuracy = null;
        gpsRecent = [];
      }
      syncGpsButton();
      if (opts.silent !== true) showToast(t('map.gpsTurningOn'));
      try {
        const granted = await GeoAdapter.request();
        if (!granted) {
          stopGpsWatch(true);
          showToast(t('map.gpsDeniedShort'));
          return;
        }
        if (!state.gpsActive) return; // slått av mens tillatelsen ble hentet
        void primeAlertPermissions();
        const handle = await GeoAdapter.watch(onGpsFix, gpsError);
        if (!state.gpsActive) {
          await GeoAdapter.clear(handle);
          return;
        }
        state.gpsWatch = handle;
      } catch (error) {
        gpsError(error);
      } finally {
        gpsStarting = false;
      }
    }

    function toggleGps() {
      // Én GPS-økt for hele appen: å slå av her slår også av kartets sporing.
      if (state.gpsActive) {
        stopGpsWatch();
        if (mapGpsActive) stopMapGps(true);
      } else {
        startGpsWatch();
      }
    }

    // ---------- GPS på kartet (03 Kart) ----------
    const MAP_GPS_OPTIONS = { enableHighAccuracy: true, maximumAge: 3000, timeout: 20000 };
    const MAP_GPS_ALERT = { near: 35, unlock: 10, nearReset: 45, unlockReset: 20 };
    let mapGpsWatch = null;
    let mapGpsActive = false;
    let mapGpsFirstFix = false;
    let mapGpsMarker = null;
    let mapGpsHalo = null;
    let mapGpsLastFix = null;
    // Arranque del mapa: el centro en el usuario puede llegar después del primer
    // pintado, así que sólo se aplica si el usuario no ha movido el mapa aún.
    let mapUserMoved = false;
    let mapProgrammaticMove = false;
    let mapPendingUserCenter = false;
    // Un arranque silencioso (permiso ya concedido) no debe saltar a zoom 16.
    let mapSilentStart = false;
    let mapGpsNearest = null;
    let mapGpsNearArmed = true;
    let mapGpsUnlockArmed = true;
    let mapFoundArmed = true;
    let mapHintRequested = false;
    // v17c: el panel de proximidad sólo existe en modo búsqueda activa, es decir,
    // después de «Let her». Sin búsqueda, el mapa no invita a validar nada.
    let mapSearchActive = false;
    // v17e: si el usuario descarta el aviso de una cabeza, no vuelve a aparecer
    // mientras siga dentro de su radio; se reactiva al salir y volver a entrar.
    const nearDismissed = new Map();
    // Con una ficha abierta el aviso de baja jerarquía no debe reaparecer.
    let mapFichaOpen = false;

    // F21: un solo botón GPS. «Apagado» enciende; «activo y centrado» apaga; si
    // el mapa se movió a mano, el primer toque recentra y el siguiente apaga.
    function mapGpsIsActiveCentered() {
      if (!mapGpsActive || !mapGpsLastFix || !leafletMap) return false;
      if (mapUserMoved) return false;
      try {
        const center = leafletMap.getCenter();
        return haversineMeters(center.lat, center.lng, mapGpsLastFix.lat, mapGpsLastFix.lng) <= 40;
      } catch { return false; }
    }

    function refreshMapGpsButtonAria() {
      const controls = document.querySelector('.map-gps-controls');
      const btn = document.getElementById('map-gps-btn');
      if (!controls || !btn) return;
      const stateKind = controls.dataset.state || 'off';
      const centered = stateKind === 'active' && mapGpsIsActiveCentered();
      let aria = t('map.gpsAriaOff');
      if (stateKind === 'searching') aria = t('map.gpsAriaSearching');
      else if (stateKind === 'active') aria = centered ? t('map.gpsAriaTurnOff') : t('map.gpsAriaActive');
      btn.setAttribute('aria-label', aria);
      btn.title = aria;
      controls.dataset.centered = String(centered);
    }

    function setMapGpsStatus(text, kind, detail) {
      const pill = document.getElementById('map-gps-status');
      if (!pill) return;
      pill.hidden = false;
      pill.textContent = text;
      const stateKind = kind || 'active';
      pill.setAttribute('data-state', stateKind);
      // La precisión ± vive en title/aria-label: el estado sólo dice lo que
      // cambia la decisión del usuario (GPS encendido/apagado y precisión).
      const label = detail ? `${text} · ${detail}` : text;
      pill.title = label;
      pill.setAttribute('aria-label', label);
      const controls = document.querySelector('.map-gps-controls');
      if (controls) controls.setAttribute('data-state', stateKind);
      const btn = document.getElementById('map-gps-btn');
      if (btn) btn.setAttribute('aria-pressed', String(mapGpsActive));
      refreshMapGpsButtonAria();
    }

    // GPS av no es un hueco: la píldora dice el estado con la misma calma.
    function hideMapGpsStatus() {
      setMapGpsStatus(t('map.gpsOff'), 'off', t('map.gpsOffTitle'));
      const btn = document.getElementById('map-gps-btn');
      if (btn) btn.setAttribute('aria-pressed', 'false');
    }

    // Distancia de la píldora: metros redondeados en corto y kilómetros con coma
    // a partir de 1 km (la misma regla que la ficha y el catálogo).
    // v17d: una sola fuente de verdad para la cabeza más cercana (mapGpsNearest y
    // la línea «Nærmeste:» de la hoja). La píldora ya no repite distancias.

    function nearestVerifiedHead(lat, lng, list) {
      const pool = Array.isArray(list) ? list : verifiedHeads;
      if (!Array.isArray(pool) || !pool.length) return null;
      let best = null;
      // El radar y el aviso de proximidad son sólo de Jernhoder: las piezas
      // Hidden heads no abren registro ni tocan los contadores.
      pool.filter(head => headCollection(head) !== 'hidden_head').forEach((head) => {
        if (typeof head.latitude !== 'number' || typeof head.longitude !== 'number') return;
        const meters = haversineMeters(lat, lng, head.latitude, head.longitude);
        if (!best || meters < best.meters) best = { head, meters };
      });
      return best;
    }

    // Cabeza más cercana de cada tipo: primero interesa una NUEVA (sin encontrar)
    // y solo si no hay ninguna se cae a una YA ENCONTRADA.
    function nearestHeadsByState(lat, lng) {
      const result = { unfound: null, found: null };
      if (!Array.isArray(verifiedHeads)) return result;
      verifiedHeads.filter(head => headCollection(head) !== 'hidden_head').forEach((head) => {
        if (typeof head.latitude !== 'number' || typeof head.longitude !== 'number') return;
        const meters = haversineMeters(lat, lng, head.latitude, head.longitude);
        const bucket = isHeadFound(head) ? 'found' : 'unfound';
        if (!result[bucket] || meters < result[bucket].meters) result[bucket] = { head, meters };
      });
      return result;
    }

    function ensureMapGpsLayer() {
      if (!leafletMap || !window.L) return false;
      if (!mapGpsHalo) {
        mapGpsHalo = L.circle([0, 0], {
          radius: 0,
          color: '#1d4ed8',
          weight: 1,
          opacity: 0.55,
          fillColor: '#3b82f6',
          fillOpacity: 0.14,
          className: 'gps-user-halo',
          interactive: false
        }).addTo(leafletMap);
      }
      if (!mapGpsMarker) {
        mapGpsMarker = L.circleMarker([0, 0], {
          radius: 8,
          color: '#ffffff',
          weight: 3,
          fillColor: '#1d4ed8',
          fillOpacity: 1,
          className: 'gps-user-dot'
        }).addTo(leafletMap);
      }
      return true;
    }

    function renderMapGpsFix(lat, lng, accuracy, recenter) {
      // Posisjonen huskes alltid, så kartet kan tegne den med en gang man kommer
      // tilbake. Lagene tegnes bare når kartskjermen faktisk er montert.
      mapGpsLastFix = { lat, lng, accuracy };
      if (state.screen !== 'kart') return;
      if (!ensureMapGpsLayer()) return;
      const latlng = [lat, lng];
      mapGpsMarker.setLatLng(latlng);
      mapGpsHalo.setLatLng(latlng);
      mapGpsHalo.setRadius(Math.max(3, accuracy || 0));
      if (recenter) {
        // F21: el recentrado del GPS es programático; no debe marcar el mapa
        // como «movido a mano» ni impedir el siguiente toque de apagado.
        mapUserMoved = false;
        mapProgrammaticMove = true;
        leafletMap.setView(latlng, 16, { animate: true });
      }
    }

    // v17: radio de hallazgo a 20 m. La barra aparece al entrar en los 20 m del
    // punto no encontrado más cercano y se queda hasta alejarse de verdad
    // (> 28 m): sin parpadeo en el borde. La distancia que se enseña es una media
    // móvil de los últimos 5 fixes, redondeada a 5 m.
    const MAP_NEAR_SHOW = 20;
    const MAP_NEAR_KEEP = 28;
    // F18: radio de check-in del objetivo explícito de «Let her».
    const NEAR_CHECKIN_METERS = 5;
    // «Jeg fant hodet!» admite el margen del GPS (±4 m) sobre esos 20 m.
    const FOUND_VALIDATION_METERS = 22;
    const MAP_SMOOTH_WINDOW = 5;
    let mapDistanceRecent = [];
    let mapDistanceKey = '';

    function smoothMapDistance(meters, key) {
      const label = key == null ? '' : String(key);
      if (label !== mapDistanceKey) {
        mapDistanceRecent = [];
        mapDistanceKey = label;
      }
      mapDistanceRecent.push(meters);
      if (mapDistanceRecent.length > MAP_SMOOTH_WINDOW) mapDistanceRecent.shift();
      return mapDistanceRecent.reduce((sum, value) => sum + value, 0) / mapDistanceRecent.length;
    }

    function roundedMapDistance(meters) {
      if (!isFinite(meters)) return 0;
      if (meters <= 100) return Math.round(meters / 5) * 5;
      if (meters <= 1000) return Math.round(meters / 10) * 10;
      return Math.round(meters / 50) * 50;
    }

    function hideMapNearBanner() {
      const banner = document.getElementById('map-near-banner');
      if (banner) banner.hidden = true;
      const screen = document.querySelector('.map-screen');
      if (screen) screen.classList.remove('has-near-banner');
    }

    // Descarte manual (× o swipe): se recuerda por cabeza hasta salir del radio.
    function dismissNearBanner() {
      const banner = document.getElementById('map-near-banner');
      if (!banner || banner.hidden) return;
      const id = banner.dataset.headId || '';
      if (id) nearDismissed.set(id, true);
      // F18: cerrar la tarjeta de «Let her» limpia el objetivo activo; sin él,
      // ninguna cabeza puede seguir anclando la barra inferior.
      if (mapSearchActive) {
        mapSearchActive = false;
        state.selectedHead = null;
        setSearchChrome(false);
        mapGpsNearest = null;
        syncSheetNearest();
      }
      hideMapNearBanner();
      triggerHaptic(8);
    }

    // Al alejarse de verdad de una cabeza descartada se rearma su aviso: si el
    // usuario vuelve a entrar en el radio, volverá a verlo.
    function releaseNearDismissals(lat, lng) {
      if (!nearDismissed.size || !Array.isArray(verifiedHeads)) return;
      nearDismissed.forEach((_, id) => {
        const head = verifiedHeads.find(item => String(item.id) === id);
        if (!head) { nearDismissed.delete(id); return; }
        const meters = haversineMeters(lat, lng, head.latitude, head.longitude);
        if (meters > MAP_NEAR_KEEP + 20) nearDismissed.delete(id);
      });
    }

    // v17e: dos jerarquías en el mismo componente.
    //   - Cabeza NUEVA: banner destacado con la acción principal («Jeg fant hodet!»).
    //   - Cabeza YA encontrada: aviso compacto de baja jerarquía (etiqueta + nombre
    //     en dos líneas limpias y enlace «Vis i samlingen»), sin robar protagonismo.
    function showProximityBar(kind, meters, head, opts) {
      if (!mapSearchActive || mapFichaOpen) return;
      const pinned = Boolean(opts && opts.pinned);
      const banner = document.getElementById('map-near-banner');
      const text = document.getElementById('map-near-text');
      const open = document.getElementById('map-near-open');
      if (!banner || !text) return;
      const headId = head ? String(head.id) : '';
      if (!pinned && headId && nearDismissed.has(headId)) {
        hideMapNearBanner();
        return;
      }
      if (meters != null) mapGpsNearest = head ? { head, meters } : mapGpsNearest;
      banner.dataset.headId = headId;
      banner.dataset.pinned = String(pinned);
      const distance = formatDistanceMeters(meters);
      if (kind === 'found') {
        // F18: la etiqueta queda en una sola línea y la distancia viaja dentro de
        // la línea del nombre (con elipsis), para conservar la altura compacta.
        text.innerHTML = `<span class="near-found-tag">${escapeHtml(t('nearBarFoundTag'))}</span> <b class="near-found-name">${escapeHtml(head ? head.name : '')}${pinned && distance ? ` <span class="near-found-distance tabular">${escapeHtml(distance)}</span>` : ''}</b>`;
        if (open) {
          open.hidden = false;
          open.disabled = false;
          open.textContent = t('foundCtaFound');
          open.dataset.action = 'collection';
        }
      } else if (pinned && head) {
        // Objetivo explícito de «Let her»: nombre, distancia y estado de check-in.
        const unlocked = meters != null && meters <= NEAR_CHECKIN_METERS;
        text.innerHTML = `<b class="near-target-name">${escapeHtml(head.name)}</b> <span class="near-target-meta tabular">${escapeHtml(distance)}`
          + `${unlocked ? ' · ' + escapeHtml(t('nearTargetReady')) : ' · ' + escapeHtml(t('nearTargetLocked'))}</span>`;
        if (open) {
          open.hidden = false;
          open.textContent = t('foundCta');
          open.dataset.action = 'unlock';
          // Fuera del radio de 5 m el check-in está bloqueado (salvo modo campo).
          open.disabled = !unlocked && !fieldModeEnabled();
          open.setAttribute('aria-disabled', String(open.disabled));
        }
      } else {
        text.textContent = t('nearBarTitle');
        if (open) {
          open.hidden = false;
          open.disabled = false;
          open.removeAttribute('aria-disabled');
          open.textContent = t('foundCta');
          open.dataset.action = 'unlock';
        }
      }
      banner.dataset.state = kind;
      banner.hidden = false;
      const screen = document.querySelector('.map-screen');
      if (screen) screen.classList.add('has-near-banner');
      clearTimeout(banner._timer);
    }

    // Gesto de descarte: deslizar hacia abajo o hacia un lado. No interfiere con
    // los botones (× y acción principal).
    function attachNearBannerGesture() {
      const banner = document.getElementById('map-near-banner');
      if (!banner || banner._swipeBound) return;
      banner._swipeBound = true;
      let startX = 0;
      let startY = 0;
      let tracking = false;
      banner.addEventListener('pointerdown', e => {
        if (e.target.closest('button')) return;
        tracking = true;
        startX = e.clientX;
        startY = e.clientY;
        try { banner.setPointerCapture(e.pointerId); } catch {}
      });
      const end = e => {
        if (!tracking) return;
        tracking = false;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (dy > 36 || Math.abs(dx) > 48) dismissNearBanner();
      };
      banner.addEventListener('pointerup', end);
      banner.addEventListener('pointercancel', () => { tracking = false; });
    }

    function mapVibrate() {
      try {
        if (typeof navigator.vibrate === 'function') navigator.vibrate([120, 60, 120]);
      } catch {}
    }

    function mapNotify(kind, meters, head) {
      const title = kind === 'unlock' ? t('map.foundIt') : t('map.searchZone');
      const body = kind === 'unlock'
        ? 'Registrer funnet i appen.'
        : t('map.searchZoneBody', { meters });
      const send = () => {
        try {
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, { body, tag: 'jernhoder-proximity' });
          }
        } catch {}
      };
      try {
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.getRegistration()
            .then((registration) => registration ? registration.showNotification(title, { body, tag: 'jernhoder-proximity' }) : send())
            .catch(send);
          return;
        }
      } catch {}
      send();
    }

    // F18: objetivo explícito de la búsqueda abierta con «Let her». Mientras
    // exista, la barra inferior sólo habla de esa pieza y ninguna otra cabeza
    // (encontrada o no) puede sobrescribirla por proximidad del GPS.
    function activeSearchTargetHead() {
      if (!mapSearchActive || !state.selectedHead) return null;
      const id = String(state.selectedHead.id);
      return (Array.isArray(verifiedHeads) ? verifiedHeads : []).find(head => String(head.id) === id) || null;
    }

    function updateMapGpsProximity(meters, head, alreadyFound, pinned) {
      // Sin búsqueda activa no hay panel, ni aviso, ni pulso: la proximidad es
      // una respuesta al gesto «Let her», no una alarma permanente del mapa.
      if (!mapSearchActive) {
        hideMapNearBanner();
        return;
      }
      const activeTarget = activeSearchTargetHead();
      // F18: con objetivo explícito, cualquier aviso de OTRA cabeza se ignora.
      if (activeTarget && (!pinned || !head || String(head.id) !== String(activeTarget.id))) return;
      if (pinned) {
        const target = head || activeTarget;
        if (!target) return;
        showProximityBar(isHeadFound(target) ? 'found' : 'near', meters, target, { pinned: true });
        return;
      }
      // Fuera del radio (con margen) se reactiva el aviso descartado de esa cabeza.
      if (head) {
        const headId = String(head.id);
        if (nearDismissed.has(headId) && meters > MAP_NEAR_KEEP + 20) nearDismissed.delete(headId);
      }
      if (alreadyFound) {
        // Una pieza que ya está en la colección no dispara «nuevo hallazgo»: la
        // barra sólo sirve para enseñarla a alguien.
        if (meters <= MAP_NEAR_SHOW) showProximityBar('found', meters, head);
        else if (meters > MAP_NEAR_KEEP) hideMapNearBanner();
        if (meters > MAP_NEAR_KEEP) mapFoundArmed = true;
        return;
      }
      // Barra con histéresis: entra a 20 m y no se va hasta pasar de 28 m.
      if (meters <= MAP_NEAR_SHOW) showProximityBar('near', meters, head);
      else if (meters > MAP_NEAR_KEEP) hideMapNearBanner();

      // Avisos discretos con los umbrales de siempre (30 m / 5 m) y re-armado
      // sólo al alejarse de verdad del umbral.
      if (meters > MAP_GPS_ALERT.nearReset) mapGpsNearArmed = true;
      if (meters > MAP_GPS_ALERT.unlockReset) mapGpsUnlockArmed = true;
      const inUnlock = meters <= MAP_GPS_ALERT.unlock;
      const inNear = meters <= MAP_GPS_ALERT.near;
      if (inUnlock && mapGpsUnlockArmed) {
        mapGpsUnlockArmed = false;
        mapGpsNearArmed = false;
        mapNotify('unlock', meters, head);
        mapVibrate();
      } else if (inNear && mapGpsNearArmed) {
        mapGpsNearArmed = false;
        mapNotify('near', meters, head);
        mapVibrate();
      }
    }

    // v17e: una sola fuente de verdad para la cabeza de proximidad. Prioriza la
    // NUEVA más cercana y, si una YA encontrada está dentro del radio y es la más
    // próxima, manda la encontrada (aviso de baja jerarquía). La usan el watch
    // del mapa y el pintado inmediato al entrar en búsqueda, así no se contradicen.
    function mapProximityTarget(lat, lng) {
      const near = nearestHeadsByState(lat, lng);
      let target = near.unfound || near.found || null;
      if (near.found && near.found.meters <= MAP_NEAR_SHOW
        && (!near.unfound || near.unfound.meters > near.found.meters)) {
        target = near.found;
      }
      return target;
    }

    // v17c: al entrar en búsqueda con un fix ya disponible, el panel se pinta de
    // inmediato; después manda el watch, que lo actualiza con la media móvil.
    function showSearchProximity() {
      if (!mapSearchActive || !mapGpsLastFix) return;
      const pinned = activeSearchTargetHead();
      if (pinned) {
        const meters = haversineMeters(mapGpsLastFix.lat, mapGpsLastFix.lng, pinned.latitude, pinned.longitude);
        const smoothed = smoothMapDistance(meters, pinned.id);
        mapGpsNearest = { head: pinned, meters: roundedMapDistance(smoothed) };
        updateMapGpsProximity(roundedMapDistance(smoothed), pinned, isHeadFound(pinned), true);
        return;
      }
      const target = mapProximityTarget(mapGpsLastFix.lat, mapGpsLastFix.lng);
      if (!target) return;
      mapGpsNearest = target;
      const smoothed = smoothMapDistance(target.meters, target.head.id);
      updateMapGpsProximity(roundedMapDistance(smoothed), target.head, isHeadFound(target.head));
    }

    function onMapGpsFix(position) {
      if (!mapGpsActive) return;
      const hadFix = Boolean(mapGpsLastFix);
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      const accuracy = Math.round(position.coords.accuracy || 0);
      // Un arranque silencioso no roba el encuadre 13,5 ni salta a zoom 16: si
      // el usuario pidió la posición, el primer fix sí recentra (comportamiento
      // de «Min posisjon»).
      renderMapGpsFix(lat, lng, accuracy, !mapGpsFirstFix && !mapSilentStart);
      centerMapOnUserFix(lat, lng);
      mapGpsFirstFix = true;
      mapSilentStart = false;
      // Prioridad: una cabeza NUEVA más cercana; si no hay, una ya encontrada.
      // Si la ya encontrada está más cerca que la nueva, manda la barra «Funnet».
      // F18: si hay un objetivo explícito de «Let her», ese manda por encima del GPS.
      const pinned = mapSearchActive ? activeSearchTargetHead() : null;
      const target = pinned
        ? { head: pinned, meters: haversineMeters(lat, lng, pinned.latitude, pinned.longitude) }
        : mapProximityTarget(lat, lng);
      mapGpsNearest = target || nearestVerifiedHead(lat, lng);
      releaseNearDismissals(lat, lng);
      setMapGpsStatus(t('map.gpsOn'), 'active', t('map.gpsAccuracy', { accuracy }));
      onFirstSpotlightFix(hadFix);
      refreshWeatherSoon();
      syncSheetNearest();
      if (target) {
        // Distancia suavizada y redondeada: la barra no parpadea en metros.
        const smoothed = smoothMapDistance(target.meters, target.head.id);
        updateMapGpsProximity(roundedMapDistance(smoothed), target.head, isHeadFound(target.head), Boolean(pinned));
      } else {
        hideMapNearBanner();
      }
    }

    function onMapGpsError(error) {
      const code = error && error.code;
      stopMapGps(true);
      if (code === 1 || code === '1') {
        setMapGpsStatus(t('map.gpsDenied'), 'denied');
        showToast(t('map.gpsDeniedShort'));
      } else if (code === 3 || code === '3') {
        setMapGpsStatus(t('map.searchingGps'), 'searching');
        showToast(t('map.gpsNoFixYet'));
      } else {
        setMapGpsStatus('GPS utilgjengelig', 'denied');
      }
    }

    function stopMapGps(silent) {
      if (mapGpsWatch != null) {
        try { navigator.geolocation.clearWatch(mapGpsWatch); } catch {}
        mapGpsWatch = null;
      }
      mapGpsActive = false;
      mapGpsFirstFix = false;
      mapSilentStart = false;
      mapGpsLastFix = null;
      mapGpsNearArmed = true;
      mapGpsUnlockArmed = true;
      mapFoundArmed = true;
      mapSearchActive = false;
      setSearchChrome(false);
      hideMapNearBanner();
      hideMapGpsStatus();
      syncSheetNearest();
      const btn = document.getElementById('map-gps-btn');
      if (btn) {
        btn.disabled = false;
        btn.setAttribute('aria-pressed', 'false');
      }
      if (!silent) showToast(t('map.gpsOffTitle'));
    }

    function requestMapNotificationPermission() {
      try {
        if ('Notification' in window && Notification.permission === 'default') {
          const pending = Notification.requestPermission();
          if (pending && typeof pending.catch === 'function') pending.catch(() => {});
        }
      } catch {}
    }

    function startMapGps(options = {}) {
      if (mapGpsActive) return;
      if (!('geolocation' in navigator)) {
        setMapGpsStatus(t('map.gpsUnsupported'), 'denied');
        return;
      }
      if (window.isSecureContext === false) {
        setMapGpsStatus('GPS krever HTTPS', 'denied');
        return;
      }
      mapGpsActive = true;
      mapGpsFirstFix = false;
      mapSilentStart = options.silent === true;
      mapGpsNearArmed = true;
      mapGpsUnlockArmed = true;
      mapFoundArmed = true;
      setMapGpsStatus(t('map.gpsSearching'), 'searching');
      syncSheetNearest();
      if (!options.silent) requestMapNotificationPermission();
      try {
        mapGpsWatch = navigator.geolocation.watchPosition(onMapGpsFix, onMapGpsError, MAP_GPS_OPTIONS);
      } catch (error) {
        onMapGpsError(error);
      }
    }

    // «Min posisjon» significa «ta meg dit jeg er» (como UT.no / Google Maps):
    // centra el mapa en la última posición conocida. En el mapa el mismo botón
    // apaga el GPS cuando ya está centrado (ver handleMapGpsButtonClick).
    function centerMapOnUser() {
      // Pulsar «Min posisjon» manda sobre el re-centrado diferido del arranque.
      mapPendingUserCenter = false;
      const last = mapGpsLastFix;
      if (last) {
        mapUserMoved = false;
        renderMapGpsFix(last.lat, last.lng, last.accuracy, true);
        syncMapGpsFromLastFix();
        showToast(t('map.centered'));
        return;
      }
      if (mapGpsActive || state.gpsActive) {
        // Økten er allerede på, men første fiks har ikke kommet ennå.
        if (!mapGpsActive) startMapGps({ silent: true });
        showToast(t('map.gpsWaiting'));
        return;
      }
      // GPS av: start den globale økten; kartet sentreres ved første fiks.
      startMapGps();
      if (!state.gpsActive) startGpsWatch({ silent: true });
      showToast(t('map.gpsTurningOn'));
    }

    // F21 · Un solo botón: apagado → enciende+centra; activo y centrado → apaga;
    // activo con el mapa movido → recentra (el siguiente toque apaga).
    function handleMapGpsButtonClick() {
      if (mapGpsActive && mapGpsLastFix && mapGpsIsActiveCentered()) {
        turnOffGpsFromMap();
        hideMapGpsStatus();
        return;
      }
      if (mapGpsActive && mapGpsLastFix) {
        mapUserMoved = false;
        centerMapOnUser();
        return;
      }
      centerMapOnUser();
    }

    // Diskret manuell avslåing på kartet. Hovedveien er fortsatt bryteren i
    // 07 Underveis, som er stedet GPS-en hører hjemme.
    function turnOffGpsFromMap() {
      if (mapGpsActive) stopMapGps();
      if (state.gpsActive) stopGpsWatch(true);
    }

    function autoStartMapGps() {
      if (mapGpsActive || !('geolocation' in navigator)) return;
      if (!navigator.permissions || typeof navigator.permissions.query !== 'function') return;
      try {
        navigator.permissions.query({ name: 'geolocation' }).then((status) => {
          if (status.state === 'granted' && !mapGpsActive) startMapGps({ silent: true });
        }).catch(() => {});
      } catch {}
    }

    // Estado y distancia más cercana desde el último fix conocido, sin esperar
    // al siguiente. La distancia sólo vive en la línea «Nærmeste:» de la hoja.
    function syncMapGpsFromLastFix() {
      if (!mapGpsActive || !mapGpsLastFix) return;
      const nearest = mapGpsNearest || nearestVerifiedHead(mapGpsLastFix.lat, mapGpsLastFix.lng);
      mapGpsNearest = nearest;
      setMapGpsStatus(t('map.gpsOn'), 'active', t('map.gpsAccuracy', { accuracy: mapGpsLastFix.accuracy || 0 }));
    }

    // GPS er globalt: når fanen blir synlig igjen (eller appen får fokus etter å
    // ha vært i bakgrunnen) gjenopptas sporingen som var aktiv, uten at brukeren
    // må trykke på nytt. Zoom-nivået brukeren har valgt på kartet beholdes.
    function resumeGpsIfNeeded() {
      if (document.visibilityState !== 'visible') return;
      if (!state.gpsActive && !mapGpsActive) return;
      if (!state.gpsWatch && !gpsStarting) startGpsWatch({ silent: true });
      if (mapGpsWatch == null) {
        const hadFix = mapGpsFirstFix;
        mapGpsActive = false;
        startMapGps({ silent: true });
        mapGpsFirstFix = hadFix;
      }
    }
    document.addEventListener('visibilitychange', resumeGpsIfNeeded);
    window.addEventListener('focus', resumeGpsIfNeeded);

    // v16: el aviso del mapa ya no lleva a 07 Underveis. «Jeg fant hodet!» pasa
    // por la validación de distancia y abre la revelación; no hay ruta activa a
    // la antigua pantalla de radar.
    function openNearestHeadFromMap() {
      if (!mapGpsNearest) return;
      confirmFoundFromMap();
    }

    // «Vis i samling»: abre la colección en la cabeza que el usuario acaba de
    // encontrar, resaltada, para poder enseñársela a alguien.
    function showNearestHeadInCollection() {
      const head = mapGpsNearest && mapGpsNearest.head;
      if (!head) return;
      state.selectedHead = {
        id: head.id,
        name: head.name,
        zone: head.zone,
        lat: head.latitude,
        lng: head.longitude
      };
      state.collectionTab = 'Funnet';
      hideMapNearBanner();
      navigate('samling', 'push');
      requestAnimationFrame(() => {
        const row = document.getElementById('col-head-' + head.id);
        if (!row) return;
        if (typeof row.scrollIntoView === 'function') row.scrollIntoView({ block: 'center', behavior: 'smooth' });
      });
    }

    // ---------- v16: del aviso al hallazgo ----------
    // Registrar es el mismo gesto que valida: una entrada en foundHeadIds, una
    // fecha, un contador y un guardado. Nada se marca dos veces, ni al cerrar.
    function registerFoundHead(head) {
      if (!head) return false;
      if (isHeadFound(head)) return false;
      const id = String(head.id);
      if (!Array.isArray(state.foundHeadIds)) state.foundHeadIds = [];
      state.foundHeadIds.push(id);
      if (!state.foundHeadDates || typeof state.foundHeadDates !== 'object') state.foundHeadDates = {};
      state.foundHeadDates[id] = new Date().toISOString();
      state.foundCount = Math.min(state.totalHeads, state.foundCount + 1);
      state.selectedHead = {
        id: head.id,
        name: head.name,
        zone: head.zone,
        lat: head.latitude,
        lng: head.longitude
      };
      AppStorage.save();
      trackEvent('found_head', head);
      if (leafletMap) drawVerifiedHeads(false);
      syncVerifiedCount();
      const badge = document.getElementById('nav-badge');
      if (badge) badge.textContent = String(state.foundCount);
      // F1: con sesión activa y red, el nuevo hallazgo se sincroniza en silencio.
      silentSync();
      return true;
    }

    // «Jeg fant hodet!» valida a 20 m con el margen del GPS (22 m): no puede
    // rechazar a quien está de verdad junto a la pieza. En ?field=1 valida
    // directo, sin restricción de radio (trabajo de campo).
    function confirmFoundFromMap() {
      const pinned = activeSearchTargetHead();
      let entry = pinned
        ? (mapGpsLastFix
          ? { head: pinned, meters: haversineMeters(mapGpsLastFix.lat, mapGpsLastFix.lng, pinned.latitude, pinned.longitude) }
          : null)
        : mapGpsNearest;
      if (!entry && fieldModeEnabled()) {
        const ref = distanceReference();
        entry = nearestHeadsByState(ref.lat, ref.lng).unfound;
      }
      const head = entry && entry.head;
      if (!head) {
        showToast(t('allNearbyFound'));
        return;
      }
      if (isHeadFound(head)) {
        showNearestHeadInCollection();
        return;
      }
      const limit = pinned ? NEAR_CHECKIN_METERS : FOUND_VALIDATION_METERS;
      if (!fieldModeEnabled() && entry.meters > limit) {
        showToast(t('foundTooFar', {
          meters: roundedMapDistance(entry.meters),
          limit
        }));
        return;
      }
      hideMapNearBanner();
      // Hallazgo confirmado: la búsqueda termina y la hoja vuelve al mapa
      // cuando se cierre la revelación.
      mapSearchActive = false;
      setSearchChrome(false);
      const isNew = registerFoundHead(head);
      openReveal(head, isNew);
    }

    // ---------- Revelación a pantalla completa ----------
    let revealHead = null;
    let revealPreviousFocus = null;

    function revealOverlay() {
      let overlay = document.getElementById('head-reveal');
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'head-reveal';
        overlay.className = 'reveal-overlay';
        overlay.hidden = true;
        document.body.appendChild(overlay);
      }
      return overlay;
    }

    // Fotografía real siempre: la de la ficha si existe y, si aún no la tiene,
    // una pieza real del catálogo (v17: fuera el emblema lineal). El sistema de
    // placeholders de las fichas no se toca: esto es material de celebración.
    function revealMediaHtml(head) {
      const source = headHasRealPhoto(head) ? head.image : ASSET_BASE + SHARE_FALLBACK_PHOTO;
      return `<img class="reveal-photo" src="${escapeHtml(source)}" alt="${escapeHtml(head.name)}" onerror="this.onerror=null;this.src='${escapeHtml(ASSET_BASE + SHARE_FALLBACK_PHOTO)}'">`;
    }

    // Denominador del hallazgo: el progreso oficial cuenta sólo las piezas
    // publicadas de Jernhoder (103), aunque el catálogo visible sume los 7
    // testpoints de Hidden heads. Con ?field=1 (trabajo de campo) el catálogo
    // activo completo manda (110). El objetivo de marca (x / 107) sigue intacto
    // en los contadores globales.
    function activeHeadsTotal() {
      if (fieldModeEnabled()) {
        return Array.isArray(verifiedHeads) && verifiedHeads.length ? verifiedHeads.length : state.totalHeads;
      }
      const published = state.verifiedMeta && Number(state.verifiedMeta.published);
      if (published > 0) return published;
      if (Array.isArray(verifiedHeads) && verifiedHeads.length) {
        return verifiedHeads.filter(head => headCollection(head) !== 'hidden_head').length;
      }
      return state.totalHeads;
    }

    function todayLabel() {
      const locale = I18N.no.locale || 'nb-NO';
      try {
        return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
      } catch {
        return new Date().toLocaleDateString(locale);
      }
    }

    function onRevealKeydown(event) {
      if (event.key !== 'Escape' && event.key !== 'Esc') return;
      // La hoja de compartir, si está abierta encima, se cierra primero.
      const share = document.getElementById('share-card');
      if (share && !share.hidden) return;
      event.preventDefault();
      closeRevealToCollection();
    }

    // Contador gamificado: el número sube de 24 → 25 y el arco del anillo barre
    // hasta su proporción real ~300 ms después de abrir (foto ya asentada).
    // Con reduced-motion se pinta el valor final sin animación ni pulso.
    function animateRevealCount(overlay, target, total) {
      const el = overlay.querySelector('#reveal-count');
      const ring = overlay.querySelector('#reveal-ring');
      if (!el) return;
      const start = Math.max(0, target - 1);
      const arcTarget = total > 0 ? (target / total) * 360 : 0;
      el.textContent = String(start);
      if (ring) ring.style.setProperty('--reveal-deg', '0deg');
      if (prefersReducedMotion()) {
        el.textContent = String(target);
        if (ring) ring.style.setProperty('--reveal-deg', arcTarget.toFixed(1) + 'deg');
        return;
      }
      const delay = 300;
      const duration = 620;
      window.setTimeout(() => {
        const begin = performance.now();
        const tick = now => {
          const k = Math.min(1, (now - begin) / duration);
          const eased = 1 - Math.pow(1 - k, 3);
          el.textContent = String(Math.round(start + (target - start) * eased));
          if (ring) ring.style.setProperty('--reveal-deg', (arcTarget * eased).toFixed(1) + 'deg');
          if (k < 1) { requestAnimationFrame(tick); return; }
          el.textContent = String(target);
          if (ring) ring.style.setProperty('--reveal-deg', arcTarget.toFixed(1) + 'deg');
          el.classList.add('is-bumped');
          window.setTimeout(() => el.classList.remove('is-bumped'), 700);
        };
        requestAnimationFrame(tick);
      }, delay);
    }

    function openReveal(head, registered) {
      if (!head) return false;
      revealPreviousFocus = document.activeElement;
      revealHead = head;
      const overlay = revealOverlay();
      const number = '#' + headNumber(head);
      overlay.innerHTML = `<div class="reveal-card" role="dialog" aria-modal="true" aria-labelledby="reveal-title" aria-describedby="reveal-number" tabindex="-1" data-head-id="${escapeHtml(head.id)}">
        <button class="reveal-close" type="button" id="reveal-close" aria-label="${t('revealClose')}">×</button>
        <p class="reveal-kicker">${t('revealKicker')}</p>
        <h2 class="reveal-title" id="reveal-title">${escapeHtml(head.name)}</h2>
        <p class="reveal-number tabular" id="reveal-number">${number}</p>
        <div class="reveal-media">${revealMediaHtml(head)}</div>
        <div class="reveal-ring" id="reveal-ring" role="img" aria-label="${t('revealFoundNote')}">
          <div class="reveal-ring-inner">
            <b class="tabular" id="reveal-count">${Math.max(0, state.foundCount - 1)}</b>
            <span class="reveal-ring-total tabular">/ ${activeHeadsTotal()}</span>
          </div>
        </div>
        <div class="reveal-meta"><span>${escapeHtml(head.zone)}</span><span class="tabular">${todayLabel()}</span></div>
        <p class="reveal-note">${t('revealFoundNote')}</p>
        <div class="reveal-actions">
          <button class="btn btn-primary" type="button" id="reveal-share">${icons.share}<span>${t('revealShare')}</span></button>
          <button class="btn btn-secondary" type="button" id="reveal-save">${t('revealSave')}</button>
        </div>
      </div>`;
      overlay.hidden = false;
      document.body.classList.add('reveal-open');
      // Un solo pulso seco (35 ms): respeta reduced-motion.
      triggerHaptic(35);
      const dialog = overlay.querySelector('[role="dialog"]');
      if (dialog) {
        try { dialog.focus({ preventScroll: true }); } catch {}
      }
      document.addEventListener('keydown', onRevealKeydown);
      animateRevealCount(overlay, state.foundCount, activeHeadsTotal());
      void registered;
      return true;
    }

    // Cerrar = «Legg i samlingen»: nunca vuelve a marcar el hallazgo.
    function closeReveal(options = {}) {
      const overlay = document.getElementById('head-reveal');
      const head = revealHead;
      revealHead = null;
      document.removeEventListener('keydown', onRevealKeydown);
      document.body.classList.remove('reveal-open');
      if (overlay) {
        overlay.hidden = true;
        overlay.innerHTML = '';
      }
      const previous = revealPreviousFocus;
      revealPreviousFocus = null;
      if (previous && typeof previous.focus === 'function' && document.contains(previous)) {
        try { previous.focus({ preventScroll: true }); } catch {}
      }
      if (head && options.next !== false) showNextHeadLine(head);
      return head;
    }

    function closeRevealToCollection() {
      closeReveal();
    }

    // Una sola línea discreta: la siguiente pieza más cercana, en minutos a pie
    // (75 m/min es un paso tranquilo de sendero).
    function showNextHeadLine(head) {
      if (!head) return;
      const reference = mapGpsLastFix && isFiniteNumber(mapGpsLastFix.lat) && isFiniteNumber(mapGpsLastFix.lng)
        ? mapGpsLastFix
        : { lat: head.latitude, lng: head.longitude };
      let best = null;
      verifiedHeads.forEach(other => {
        if (!other || String(other.id) === String(head.id)) return;
        if (headCollection(other) === 'hidden_head') return;
        if (isHeadFound(other)) return;
        if (!isFiniteNumber(other.latitude) || !isFiniteNumber(other.longitude)) return;
        const meters = haversineMeters(reference.lat, reference.lng, other.latitude, other.longitude);
        if (!best || meters < best.meters) best = { head: other, meters };
      });
      if (!best) {
        showToast(t('allNearbyFound'));
        return;
      }
      const minutes = Math.max(1, Math.round(best.meters / 75));
      showToast(t('nextHead', { minutes }));
    }

    // ---------- Tarjeta compartible: Canvas 1080×1920, 100 % local ----------
    // Postal de campo, no ficha oficial: papel cálido, tinta, un margen ancho.
    // Nada sale del dispositivo: la imagen se comparte o se descarga en local.
    const SHARE_CARD_WIDTH = 1080;
    const SHARE_CARD_HEIGHT = 1920;
    const SHARE_PAPER = '#F5F3ED';
    const SHARE_PAPER_DARK = '#EAE7DE';
    const SHARE_INK = '#202C28';
    const SHARE_MUTED = '#58625C';
    const SHARE_ACCENT = '#A44C2D';
    const SHARE_MOSS = '#5C7A67';
    // v17: la postal enseña siempre una fotografía real. Si la ficha todavía no
    // tiene la suya se usa una pieza real del catálogo; nunca un emblema.
    const SHARE_FALLBACK_PHOTO = 'assets/22.webp';
    // Una imagen que no carga no puede dejar la postal colgada: pasado este
    // tiempo se pinta el panel de papel y la postal sigue siendo exportable.
    const SHARE_IMAGE_TIMEOUT = 8000;
    let shareCardHead = null;
    let shareUserPhoto = null;
    let sharePreviousFocus = null;

    function shareFont(weight, size) {
      return `${weight} ${size}px Inter, "Helvetica Neue", Arial, sans-serif`;
    }

    // Texto ajustado al ancho disponible (nombres largos sin desbordar).
    function fitCanvasText(ctx, text, maxWidth, startSize, weight) {
      let size = startSize;
      do {
        ctx.font = shareFont(weight, size);
        if (ctx.measureText(text).width <= maxWidth || size <= 34) break;
        size -= 2;
      } while (size > 34);
      return text;
    }

    function roundRectPath(ctx, x, y, w, h, radius) {
      const r = Math.min(radius, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    // Panel de espera sobre papel: el hueco de la foto, sin dibujo ni emblema.
    function paintSharePhotoPanel(ctx, x, y, w, h) {
      ctx.fillStyle = SHARE_PAPER_DARK;
      roundRectPath(ctx, x, y, w, h, 28);
      ctx.fill();
      ctx.save();
      ctx.strokeStyle = 'rgba(164, 76, 45, 0.32)';
      ctx.lineWidth = 2;
      roundRectPath(ctx, x + 1, y + 1, w - 2, h - 2, 27);
      ctx.stroke();
      ctx.restore();
    }

    function paintShareImage(ctx, image, x, y, w, h) {
      ctx.save();
      roundRectPath(ctx, x, y, w, h, 28);
      ctx.clip();
      const scale = Math.max(w / image.width, h / image.height);
      const dw = image.width * scale;
      const dh = image.height * scale;
      ctx.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
      ctx.restore();
    }

    function canvasInitials(name) {
      return String(name || '')
        .split(/\s+/)
        .map(word => word[0] || '')
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'JH';
    }

    function paintShareCard(canvas, head, image) {
      const ctx = canvas.getContext('2d');
      if (!ctx || !head) return canvas;
      const W = SHARE_CARD_WIDTH;
      const H = SHARE_CARD_HEIGHT;
      const margin = 112;
      const number = '#' + headNumber(head);

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = SHARE_PAPER;
      ctx.fillRect(0, 0, W, H);

      // Marco fino de postal.
      ctx.strokeStyle = 'rgba(32, 44, 40, 0.18)';
      ctx.lineWidth = 2;
      ctx.strokeRect(56, 56, W - 112, H - 112);

      // Cabecera editorial.
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = SHARE_MOSS;
      ctx.font = shareFont(700, 30);
      ctx.fillText(t('shareStamp').toUpperCase(), margin, 196);

      // El lugar es el protagonista de la postal; número y zona son dato secundario.
      ctx.fillStyle = SHARE_INK;
      ctx.font = shareFont(900, 96);
      ctx.fillText(fitCanvasText(ctx, head.name, W - margin * 2, 96, 900), margin, 336);
      ctx.fillStyle = SHARE_ACCENT;
      ctx.font = shareFont(700, 38);
      ctx.fillText(fitCanvasText(ctx, t('shareSecondary', { number, zone: head.zone || '' }), W - margin * 2, 38, 700), margin, 400);

      // Imagen de la pieza: foto elegida > foto de la ficha > foto real del
      // catálogo. Mientras la imagen carga se pinta el panel de papel.
      const px = margin;
      const py = 512;
      const pw = W - margin * 2;
      const ph = 760;
      if (image) paintShareImage(ctx, image, px, py, pw, ph);
      else paintSharePhotoPanel(ctx, px, py, pw, ph);

      // Fecha del hallazgo + progreso real del catálogo activo.
      const foundDate = formatFoundDate((state.foundHeadDates && state.foundHeadDates[head.id]) || new Date().toISOString());
      ctx.fillStyle = SHARE_INK;
      ctx.font = shareFont(500, 36);
      ctx.fillText(foundDate, margin, 1376);
      ctx.fillStyle = SHARE_INK;
      ctx.font = shareFont(900, 68);
      ctx.fillText(t('shareProgress', { found: state.foundCount, total: activeHeadsTotal() }), margin, 1472);

      // Sello del perfil actual.
      const stampX = W - margin - 96;
      const stampY = 1420;
      ctx.save();
      ctx.strokeStyle = 'rgba(164, 76, 45, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(stampX, stampY, 80, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = SHARE_ACCENT;
      ctx.font = shareFont(800, 34);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(canvasInitials(state.user && state.user.name), stampX, stampY - 12);
      ctx.fillStyle = SHARE_MUTED;
      ctx.font = shareFont(700, 16);
      ctx.fillText('JERNHODER', stampX, stampY + 36);
      ctx.restore();

      // Pie de imprenta mínimo.
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = SHARE_MUTED;
      ctx.font = shareFont(500, 28);
      ctx.fillText(t('shareFooter'), margin, H - 128);
      return canvas;
    }

    function shareOverlay() {
      let overlay = document.getElementById('share-card');
      if (overlay) return overlay;
      overlay = document.createElement('div');
      overlay.id = 'share-card';
      overlay.className = 'share-overlay';
      overlay.hidden = true;
      overlay.innerHTML = `<div class="share-sheet" role="dialog" aria-modal="true" aria-labelledby="share-card-title">
        <div class="share-preview"><canvas id="share-card-canvas" width="${SHARE_CARD_WIDTH}" height="${SHARE_CARD_HEIGHT}" role="img" aria-label="${t('shareCanvasAlt')}"></canvas></div>
        <h2 class="share-card-title" id="share-card-title">${t('revealShare')}</h2>
        <div class="share-controls">
          <label class="btn btn-secondary share-photo-btn" for="share-photo-input">${t('sharePhoto')}</label>
          <input type="file" id="share-photo-input" accept="image/*" capture="environment" hidden>
          <button class="btn btn-primary" type="button" id="share-card-send">${t('shareAction')}</button>
          <button class="btn btn-secondary" type="button" id="share-card-download">${t('shareDownload')}</button>
          <button class="xs muted share-close" type="button" id="share-card-close">${t('shareClose')}</button>
        </div>
      </div>`;
      document.body.appendChild(overlay);
      return overlay;
    }

    // La imagen de la pieza sólo entra en el canvas si no lo «mancha»: data URLs
    // (foto del usuario u oficial embebida) siempre; rutas relativas en web real
    // (mismo origen) también. En file:// una ruta local tinta el canvas y rompe
    // toDataURL, así que ahí se queda el panel de papel. Nada se sube a ningún
    // servidor. Nunca hay emblema: o foto real, o panel de papel.
    function shareImageSource(head) {
      const photo = headHasRealPhoto(head) ? head.image : ASSET_BASE + SHARE_FALLBACK_PHOTO;
      if (/^(data:|blob:)/.test(photo)) return photo;
      if (typeof location !== 'undefined' && location.protocol === 'file:') return null;
      return photo;
    }

    // Carga la foto antes de pintarla: la postal sale con imagen, no con el
    // hueco. Resuelve con la imagen, o con null si falla o tarda demasiado.
    function loadShareImage(source) {
      if (!source) return Promise.resolve(null);
      return new Promise(resolve => {
        const image = new Image();
        let timer = null;
        let settled = false;
        const finish = value => {
          if (settled) return;
          settled = true;
          if (timer) clearTimeout(timer);
          resolve(value);
        };
        timer = setTimeout(() => finish(null), SHARE_IMAGE_TIMEOUT);
        image.onload = () => finish(image);
        image.onerror = () => finish(null);
        try { image.src = source; } catch { finish(null); }
      });
    }

    // La postal se pinta en dos pasadas: marco y textos ya, foto cuando carga.
    // Devuelve una promesa que resuelve cuando el canvas está listo para exportar.
    let shareRenderToken = 0;
    let shareRenderPending = Promise.resolve(null);

    function renderShareCard() {
      const canvas = document.getElementById('share-card-canvas');
      const head = shareCardHead;
      if (!canvas || !head) return Promise.resolve(null);
      const token = ++shareRenderToken;
      canvas.width = SHARE_CARD_WIDTH;
      canvas.height = SHARE_CARD_HEIGHT;
      canvas.dataset.photo = 'pending';
      canvas.dataset.photoSrc = '';
      paintShareCard(canvas, head, null);
      const source = shareUserPhoto || shareImageSource(head);
      shareRenderPending = loadShareImage(source).then(image => {
        // Otra pieza (u otra foto) tomó el relevo: no se pinta encima.
        if (token !== shareRenderToken || !shareCardHead) return image;
        paintShareCard(canvas, shareCardHead, image);
        canvas.dataset.photo = image ? 'ready' : 'failed';
        canvas.dataset.photoSrc = image ? (/^data:/.test(String(source)) ? 'custom' : String(source)) : '';
        return image;
      });
      return shareRenderPending;
    }

    function onShareKeydown(event) {
      if (event.key !== 'Escape' && event.key !== 'Esc') return;
      event.preventDefault();
      closeShareCard();
    }

    function openShareCard(head) {
      if (!head) return false;
      shareCardHead = head;
      trackEvent('share_card', head);
      const overlay = shareOverlay();
      overlay.hidden = false;
      sharePreviousFocus = document.activeElement;
      document.body.classList.add('share-open');
      renderShareCard();
      const dialog = overlay.querySelector('[role="dialog"]');
      if (dialog) {
        try { dialog.focus({ preventScroll: true }); } catch {}
      }
      document.addEventListener('keydown', onShareKeydown);
      return true;
    }

    function closeShareCard() {
      const overlay = document.getElementById('share-card');
      document.removeEventListener('keydown', onShareKeydown);
      document.body.classList.remove('share-open');
      if (overlay) overlay.hidden = true;
      shareCardHead = null;
      const previous = sharePreviousFocus;
      sharePreviousFocus = null;
      if (previous && typeof previous.focus === 'function' && document.contains(previous)) {
        try { previous.focus({ preventScroll: true }); } catch {}
      }
    }

    function shareFileName(head) {
      return 'jernhoder-' + headNumber(head) + '.png';
    }

    // ---------- «Mer info»: detalle de una pieza sin perder el estado del mapa ----------
    // Overlay de consulta (foto, zona, distancia real, coordenadas de campo y el
    // tiempo de ESE punto). No navega: el zoom/centro del mapa quedan intactos.
    let headInfoHead = null;
    let headInfoPreviousFocus = null;
    let headReviewRatings = { area: 3, difficulty: 3, accessibility: 3, distance: 3 };
    // Mismos ejes y etiquetas que la pantalla «Filtrer turer».
    const HEAD_REVIEW_AXES = [['area', t('axis.area')], ['difficulty', t('axis.difficulty')], ['accessibility', t('axis.accessibility')], ['distance', t('axis.distance')]];

    function headInfoOverlay() {
      let overlay = document.getElementById('head-info');
      if (overlay) return overlay;
      overlay = document.createElement('div');
      overlay.id = 'head-info';
      overlay.className = 'head-info-overlay';
      overlay.hidden = true;
      const axisRows = HEAD_REVIEW_AXES.map(([key]) => {
        const label = t('axis.' + key);
        return '<div class="head-review-axis"><div class="row between"><span class="xs muted">' + label
          + '</span><b class="tabular" data-axis-value="' + key + '">3</b></div>'
          + '<input type="range" class="review-slider" data-axis-slider="' + key + '" min="1" max="5" step="1" value="3" aria-label="' + label + '"></div>';
      }).join('');
      overlay.innerHTML = `<div class="head-info-card" role="dialog" aria-modal="true" aria-labelledby="head-info-title" tabindex="-1">
        <button class="head-info-close" type="button" id="head-info-close" aria-label="${t('infoClose')}">×</button>
        <p class="head-info-kicker">${t('infoTitle')}</p>
        <h2 class="head-info-title" id="head-info-title"></h2>
        <p class="head-info-meta tabular" id="head-info-meta"></p>
        <div class="head-info-photo" id="head-info-photo"></div>
        <div class="head-info-weather" id="head-info-weather" hidden>
          <span class="head-info-weather-label">${t('infoWeather')}</span>
          <b class="tabular" id="head-info-weather-text"></b>
        </div>
        <div class="head-info-reviews" id="head-info-reviews" hidden>
          <div class="row between">
            <b class="small">${t('ficha.ratings')}</b>
            <span class="pill-badge tabular" id="head-reviews-summary">–</span>
          </div>
          <div id="head-reviews-list"></div>
          <div class="head-review-form" id="head-review-form" hidden>
            ${axisRows}
            <button class="btn btn-primary" id="head-review-send" type="button">${t('ficha.send')}</button>
          </div>
          <p class="xs muted" id="head-review-locked" hidden></p>
        </div>
        <div class="head-info-actions">
          <button class="btn btn-secondary" type="button" id="head-info-close-btn">${t('infoClose')}</button>
        </div>
      </div>`;
      document.body.appendChild(overlay);
      overlay.addEventListener('click', e => {
        if (e.target === overlay) { closeHeadInfo(); return; }
        if (e.target.closest('#head-review-send')) submitHeadReview();
      });
      overlay.addEventListener('input', e => {
        const slider = e.target.closest('[data-axis-slider]');
        if (!slider) return;
        const axis = slider.dataset.axisSlider;
        headReviewRatings[axis] = Number(slider.value) || 3;
        updateHeadReviewSliders();
      });
      overlay.querySelector('#head-info-close').addEventListener('click', closeHeadInfo);
      overlay.querySelector('#head-info-close-btn').addEventListener('click', closeHeadInfo);
      return overlay;
    }

    // F4 · Reseñas reales: GET /api/heads/{slug}/reviews + caché offline limpia.
    const HEAD_REVIEWS_CACHE_KEY = 'jernhoder_head_reviews_v1';

    function readHeadReviewsCache(slug) {
      try {
        const raw = localStorage.getItem(HEAD_REVIEWS_CACHE_KEY + '.' + slug);
        if (!raw) return null;
        return JSON.parse(raw).data || null;
      } catch {
        return null;
      }
    }

    // Distingue sin red real (navigator.onLine === false) de un backend ausente
    // (404 en hosting estático): la UI no debe decir «Offline» si hay internet.
    async function fetchHeadReviews(slug) {
      const cached = readHeadReviewsCache(slug);
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        return { data: cached, error: 'offline' };
      }
      try {
        const response = await fetch(apiBase() + '/heads/' + encodeURIComponent(slug) + '/reviews', { cache: 'no-store' });
        if (!response.ok) return { data: cached, error: 'unavailable' };
        const data = await response.json();
        if (!data || !Array.isArray(data.reviews)) return { data: cached, error: 'unavailable' };
        try { localStorage.setItem(HEAD_REVIEWS_CACHE_KEY + '.' + slug, JSON.stringify({ data, at: Date.now() })); } catch {}
        return { data, error: null };
      } catch {
        const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
        return { data: cached, error: offline ? 'offline' : 'unavailable' };
      }
    }

    function renderHeadReviews(result, head) {
      const list = document.getElementById('head-reviews-list');
      const summary = document.getElementById('head-reviews-summary');
      const form = document.getElementById('head-review-form');
      const locked = document.getElementById('head-review-locked');
      if (!list || !summary) return;

      const loading = Boolean(result && result.loading);
      const data = result && result.data ? result.data : null;
      const error = result ? (result.error || null) : null;
      const target = head || headInfoHead;
      const found = target ? isHeadFound(target) : false;

      if (loading) {
        summary.textContent = '…';
        list.innerHTML = '<p class="xs muted">' + escapeHtml(t('ficha.loading')) + '</p>';
        if (form) form.hidden = true;
        if (locked) locked.hidden = true;
        return;
      }

      if (data) {
        const count = Number(data.count) || 0;
        summary.textContent = count === 1 ? t('ficha.countOne') : t('ficha.count', { count });
        const axes = data.axes && typeof data.axes === 'object' ? data.axes : {};
        const order = HEAD_REVIEW_AXES.map(entry => entry[0]);
        list.innerHTML = order.map(axis => {
          const entry = axes[axis] || {};
          const label = t('axis.' + axis);
          const value = Number(entry.value) || 0;
          const pct = Math.max(0, Math.min(100, Math.round((value / 5) * 100)));
          return '<div class="head-review-axis">'
            + '<div class="row between"><span class="xs muted">' + escapeHtml(label) + '</span>'
            + '<b class="tabular">' + (count ? value.toFixed(1) : '–') + '</b></div>'
            + '<div class="review-bar"><span style="width:' + (count ? pct : 0) + '%"></span></div>'
            + '</div>';
        }).join('');
      } else if (error === 'offline') {
        summary.textContent = t('ficha.offlineShort');
        list.innerHTML = '<p class="xs muted">' + escapeHtml(t('ficha.listOffline')) + '</p>';
      } else {
        summary.textContent = t('ficha.unavailable');
        list.innerHTML = '<p class="xs muted">' + escapeHtml(t('ficha.listServer')) + '</p>';
      }

      // Formulario: solo con la cabeza ya encontrada y API disponible.
      const canRate = found && !error;
      if (form) form.hidden = !canRate;
      if (locked) {
        locked.hidden = canRate;
        if (!canRate) {
          locked.textContent = !found
            ? t('ficha.findFirst')
            : (error === 'offline' ? t('ficha.offline') : t('ficha.server'));
        }
      }
    }

    function updateHeadReviewSliders() {
      Object.keys(headReviewRatings).forEach(axis => {
        const slider = document.querySelector('[data-axis-slider="' + axis + '"]');
        if (slider) slider.value = String(headReviewRatings[axis]);
        const value = document.querySelector('[data-axis-value="' + axis + '"]');
        if (value) value.textContent = String(headReviewRatings[axis]);
      });
    }

    // Sin texto libre (sin moderador): sliders por eje, publicados al instante.
    async function submitHeadReview() {
      const head = headInfoHead;
      if (!head) return;
      const ratings = {};
      let valid = true;
      Object.keys(headReviewRatings).forEach(axis => {
        const value = Number(headReviewRatings[axis]);
        if (!(value >= 1 && value <= 5)) valid = false;
        ratings[axis] = value;
      });
      if (!valid) {
        showToast(t('ficha.pick'));
        return;
      }
      const btn = document.getElementById('head-review-send');
      if (btn) btn.disabled = true;
      try {
        await apiRequest('POST', '/reviews', { head_slug: head.id, ratings });
        showToast(t('ficha.saved'));
        fetchHeadReviews(head.id).then(result => {
          if (!headInfoHead || headInfoHead.id !== head.id) return;
          renderHeadReviews(result, head);
        });
      } catch (error) {
        const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
        showToast(offline ? t('ficha.listOffline') : (error.message || t('ficha.server')));
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    function headInfoMeta(head) {
      const last = mapGpsLastFix;
      const meters = last && (mapGpsActive || state.gpsActive)
        ? haversineMeters(last.lat, last.lng, head.latitude, head.longitude)
        : null;
      const parts = [head.zone, formatDistanceMeters(meters)].filter(Boolean);
      const coords = headCoordinates(head);
      if (coords) parts.push(coords);
      return parts.join(' · ');
    }

    function openHeadInfo(head) {
      if (!head) return false;
      headInfoHead = head;
      trackEvent('view_head', head);
      const overlay = headInfoOverlay();
      headInfoPreviousFocus = document.activeElement;
      overlay.querySelector('#head-info-title').textContent = head.name;
      overlay.querySelector('#head-info-meta').textContent = headInfoMeta(head);
      overlay.querySelector('#head-info-photo').innerHTML = headPhotoHtml(head, 168);
      const weather = overlay.querySelector('#head-info-weather');
      const weatherText = overlay.querySelector('#head-info-weather-text');
      weather.hidden = true;
      weatherText.textContent = '';
      fetchHeadWeather(head).then(result => {
        if (!headInfoHead || headInfoHead.id !== head.id) return;
        if (result.ok) {
          weatherText.textContent = result.text;
          weather.hidden = false;
        } else {
          weather.hidden = true;
        }
      });
      // F4 · vurderinger reales; el formulario solo aparece si ya encontró el hode.
      headReviewRatings = { area: 3, difficulty: 3, accessibility: 3, distance: 3 };
      updateHeadReviewSliders();
      const reviewsBox = overlay.querySelector('#head-info-reviews');
      if (reviewsBox) reviewsBox.hidden = !featureEnabled('reviews');
      if (featureEnabled('reviews')) {
        renderHeadReviews({ loading: true }, head);
        fetchHeadReviews(head.id).then(result => {
          if (!headInfoHead || headInfoHead.id !== head.id) return;
          renderHeadReviews(result, head);
        });
      }
      overlay.hidden = false;
      document.body.classList.add('head-info-open');
      document.addEventListener('keydown', onHeadInfoKeydown);
      const dialog = overlay.querySelector('[role="dialog"]');
      if (dialog) { try { dialog.focus({ preventScroll: true }); } catch {} }
      return true;
    }

    function closeHeadInfo() {
      const overlay = document.getElementById('head-info');
      document.removeEventListener('keydown', onHeadInfoKeydown);
      document.body.classList.remove('head-info-open');
      if (overlay) overlay.hidden = true;
      headInfoHead = null;
      const previous = headInfoPreviousFocus;
      headInfoPreviousFocus = null;
      if (previous && typeof previous.focus === 'function' && document.contains(previous)) {
        try { previous.focus({ preventScroll: true }); } catch {}
      }
    }

    function onHeadInfoKeydown(event) {
      if (event.key !== 'Escape' && event.key !== 'Esc') return;
      event.preventDefault();
      closeHeadInfo();
    }

    function downloadShareCard(canvas, fileName, blob) {
      try {
        const link = document.createElement('a');
        link.href = blob && typeof URL !== 'undefined' && URL.createObjectURL
          ? URL.createObjectURL(blob)
          : canvas.toDataURL('image/png');
        link.download = fileName || 'jernhoder.png';
        link.rel = 'noopener';
        document.body.appendChild(link);
        link.click();
        link.remove();
        if (blob && typeof URL !== 'undefined' && URL.revokeObjectURL) {
          const href = link.href;
          setTimeout(() => { try { URL.revokeObjectURL(href); } catch {} }, 4000);
        }
        showToast(t('shareDownloaded'));
        return true;
      } catch {
        showToast(t('shareFailed'));
        return false;
      }
    }

    async function shareCardImage() {
      const canvas = document.getElementById('share-card-canvas');
      const head = shareCardHead;
      if (!canvas || !head) return 'failed';
      // La foto entra en el canvas de forma asíncrona: hay que esperar a que
      // renderShareCard() la haya pintado (o haya fallado) antes de rasterizar,
      // o la postal se comparte sin imagen.
      try { await shareRenderPending; } catch {}
      const fileName = shareFileName(head);
      const text = t('shareCaption', { number: '#' + headNumber(head), name: head.name });
      let blob = null;
      try {
        blob = await new Promise(resolve => {
          try { canvas.toBlob(resolve, 'image/png'); } catch { resolve(null); }
        });
      } catch { blob = null; }
      if (blob && typeof navigator !== 'undefined' && typeof navigator.share === 'function' && typeof File === 'function') {
        const file = new File([blob], fileName, { type: 'image/png' });
        let canShareFiles = true;
        try {
          if (typeof navigator.canShare === 'function') canShareFiles = navigator.canShare({ files: [file] });
        } catch { canShareFiles = false; }
        if (canShareFiles) {
          try {
            await navigator.share({
              files: [file],
              title: t('shareTitle', { number: '#' + headNumber(head), name: head.name }),
              text
            });
            showToast(t('shareShared'));
            return 'shared';
          } catch (error) {
            const aborted = error && (error.name === 'AbortError' || /abort|cancel/i.test(String(error.message || '')));
            if (aborted) return 'cancelled';
            // Si la hoja falla, se cae a la descarga local.
          }
        }
      }
      downloadShareCard(canvas, fileName, blob);
      return 'downloaded';
    }

    function syncDownloadButton() {
      const btn = document.querySelector('[data-download-map]');
      if (!btn) return;
      const key = btn.dataset.downloadMap;
      const saved = state.offlineMaps[key];
      const busy = state.downloadingMapId === key;
      if (key === 'flekkefjord-area') {
        // Sin MB ni párrafos técnicos: el tamaño no ayuda a decidir aquí.
        btn.innerHTML = saved ? `${icons.check} ${t('map.saved')}` : busy ? t('map.saving') : `${icons.download} ${t('map.saveOffline')}`;
      } else {
        const size = '4,2 MB';
        btn.innerHTML = saved ? `${icons.check} ${t('route.mapSavedSize', { size })}` : busy ? t('route.mapSaving') : `${icons.download} ${t('route.mapSaveTrail', { size })}`;
      }
    }

    // ---------- F21 · Ønskeliste inteligente: catálogo real + Undo ----------
    let wishUndo = null;
    let wishUndoTimer = null;

    function wishHeadById(id) {
      return (Array.isArray(verifiedHeads) ? verifiedHeads : []).find(head => String(head.id) === String(id)) || null;
    }

    function wishZonesList() {
      const zones = [];
      (Array.isArray(verifiedHeads) ? verifiedHeads : []).forEach(head => {
        const zone = head && head.zone ? String(head.zone).trim() : '';
        if (zone && zones.indexOf(zone) === -1) zones.push(zone);
      });
      return zones;
    }

    function wishCollectionsList() {
      return mapCollectionKeys().map(key => ({
        key,
        label: collectionLabel(key),
        count: verifiedHeads.filter(head => headCollection(head) === key).length
      }));
    }

    // Vista derivada de un elemento: una escultura se marca sola al encontrarla;
    // una zona/colección enseña su progreso real (X av Y hoder).
    function wishItemView(item) {
      if (!item) return { kind: 'custom', title: '', meta: '', done: false };
      if (item.kind === 'head' && item.headId) {
        const head = wishHeadById(item.headId);
        if (head) {
          const found = isHeadFound(head);
          return {
            kind: 'head',
            title: head.name,
            meta: `${head.zone || ''} · ${t(found ? 'wish.found' : 'wish.pending')}`,
            done: found,
            head
          };
        }
      }
      if (item.kind === 'zone' && item.zoneName) {
        const heads = (Array.isArray(verifiedHeads) ? verifiedHeads : []).filter(head => head.zone === item.zoneName);
        const found = heads.filter(isHeadFound).length;
        return {
          kind: 'zone',
          title: item.zoneName,
          meta: t('wish.zoneProgress', { found, total: heads.length }),
          done: heads.length > 0 && found === heads.length,
          found,
          total: heads.length
        };
      }
      if (item.kind === 'collection' && item.collectionKey) {
        const heads = (Array.isArray(verifiedHeads) ? verifiedHeads : []).filter(head => headCollection(head) === item.collectionKey);
        const found = heads.filter(isHeadFound).length;
        return {
          kind: 'collection',
          title: collectionLabel(item.collectionKey),
          meta: t('wish.zoneProgress', { found, total: heads.length }),
          done: heads.length > 0 && found === heads.length,
          found,
          total: heads.length
        };
      }
      return {
        kind: 'custom',
        title: item.titleKey ? t(item.titleKey) : (item.title || ''),
        meta: item.metaKey ? t(item.metaKey) : (item.meta || ''),
        done: !!item.done,
        trailId: item.trailId || null
      };
    }

    function wishListHtml() {
      return (Array.isArray(state.bucketlist) ? state.bucketlist : []).map(item => {
        const view = wishItemView(item);
        const id = escapeHtml(String(item.id));
        const pct = (view.kind === 'zone' || view.kind === 'collection') && view.total
          ? Math.round((view.found / view.total) * 100)
          : 0;
        const groupAttr = view.kind === 'head'
          ? `data-wish-head="${escapeHtml(String(item.headId))}"`
          : view.kind === 'zone'
            ? `data-wish-zone="${escapeHtml(item.zoneName)}"`
            : view.kind === 'collection'
              ? `data-wish-collection="${escapeHtml(item.collectionKey)}"`
              : (view.trailId ? `data-trail="${escapeHtml(view.trailId)}"` : '');
        const openLink = view.kind === 'head' || view.kind === 'zone' || view.kind === 'collection'
          ? `<button class="wish-link" type="button" ${groupAttr}>${escapeHtml(t('wish.openOnMap'))} →</button>`
          : `<button class="wish-link" type="button" data-wish-search="${escapeHtml(view.title)}">${escapeHtml(t('wish.searchMap', { query: view.title }))} →</button>`;
        return `
          <div class="bucket-item ${view.done ? 'done' : ''}" data-wish-item="${id}" data-wish-kind="${view.kind}">
            <button class="bucket-check" data-toggle-bucket="${id}" aria-label="${escapeHtml(t('bucket.markDone'))}">
              ${view.done ? icons.check : ''}
            </button>
            <div class="wish-main" style="flex:1;min-width:0;cursor:pointer" ${groupAttr}>
              <b class="small" style="${view.done ? 'text-decoration:line-through' : ''}">${escapeHtml(view.title)}</b>
              <p class="xs muted">${escapeHtml(view.meta)}</p>
              ${view.kind === 'zone' || view.kind === 'collection' ? `<div class="wish-progress" aria-hidden="true"><i style="width:${pct}%"></i></div>` : ''}
              ${openLink}
            </div>
            <button class="xs muted" data-del-bucket="${id}" style="border:0;background:none;cursor:pointer;padding:4px" aria-label="${escapeHtml(t('bucket.remove'))}">✕</button>
          </div>`;
      }).join('');
    }

    // Sugerencias reales: zonas, colecciones y esculturas del catálogo + búsqueda.
    function wishSuggestions(query) {
      const raw = String(query || '').trim();
      if (!raw) return [];
      const norm = normalizeHeadQuery(raw);
      const out = [];
      wishZonesList().forEach(zone => {
        if (normalizeHeadQuery(zone).indexOf(norm) !== -1) {
          out.push({ type: 'zone', title: zone, count: verifiedHeads.filter(head => head.zone === zone).length });
        }
      });
      wishCollectionsList().forEach(collection => {
        if (normalizeHeadQuery(collection.label).indexOf(norm) !== -1) {
          out.push({ type: 'collection', title: collection.label, key: collection.key, count: collection.count });
        }
      });
      const heads = Array.isArray(verifiedHeads) ? verifiedHeads : [];
      const named = heads.filter(head => normalizeHeadQuery(head.name).indexOf(norm) !== -1);
      const inZone = heads.filter(head => named.indexOf(head) === -1 && normalizeHeadQuery(head.zone || '').indexOf(norm) !== -1);
      named.concat(inZone).slice(0, 6).forEach(head => {
        out.push({ type: 'head', id: String(head.id), title: head.name, zone: head.zone || '', found: isHeadFound(head) });
      });
      out.push({ type: 'search', title: raw });
      return out;
    }

    function wishCloseSuggestions() {
      const box = document.getElementById('wish-suggestions');
      if (box) { box.hidden = true; box.innerHTML = ''; }
    }

    function renderWishSuggestions() {
      const box = document.getElementById('wish-suggestions');
      const input = document.getElementById('new-bucket-input');
      if (!box || !input) return;
      const query = input.value.trim();
      if (!query) { wishCloseSuggestions(); return; }
      const list = wishSuggestions(query);
      box.hidden = false;
      box.innerHTML = list.map(suggestion => {
        if (suggestion.type === 'head') {
          return `<button class="wish-suggestion" type="button" role="option" data-wish-suggest="head" data-wish-id="${escapeHtml(suggestion.id)}"><span><b>${escapeHtml(suggestion.title)}</b><span>${escapeHtml(suggestion.zone)} · ${escapeHtml(t(suggestion.found ? 'wish.found' : 'wish.pending'))}</span></span>${icons.right}</button>`;
        }
        if (suggestion.type === 'zone') {
          return `<button class="wish-suggestion" type="button" role="option" data-wish-suggest="zone" data-wish-zone="${escapeHtml(suggestion.title)}"><span><b>${escapeHtml(suggestion.title)}</b><span>${escapeHtml(t('wish.zoneCount', { count: suggestion.count }))}</span></span>${icons.right}</button>`;
        }
        if (suggestion.type === 'collection') {
          return `<button class="wish-suggestion" type="button" role="option" data-wish-suggest="collection" data-wish-collection="${escapeHtml(suggestion.key)}"><span><b>${escapeHtml(suggestion.title)}</b><span>${escapeHtml(t('wish.zoneCount', { count: suggestion.count }))}</span></span>${icons.right}</button>`;
        }
        return `<button class="wish-suggestion" type="button" role="option" data-wish-suggest="search" data-wish-query="${escapeHtml(suggestion.title)}"><span><b>${escapeHtml(t('wish.searchMap', { query: suggestion.title }))}</b></span>${icons.search}</button>`;
      }).join('');
    }

    function afterWishAdd(message) {
      const input = document.getElementById('new-bucket-input');
      if (input) input.value = '';
      wishCloseSuggestions();
      AppStorage.save();
      syncBucketUI();
      silentSync();
      showToast(message);
    }

    function wishAddHead(id) {
      const head = wishHeadById(id);
      if (!head) return false;
      if (state.bucketlist.some(item => item.kind === 'head' && String(item.headId) === String(head.id))) {
        showToast(t('bucket.already'));
        return false;
      }
      state.bucketlist.unshift({
        id: 'b_' + Date.now(),
        kind: 'head',
        headId: String(head.id),
        title: head.name,
        meta: head.zone || '',
        done: isHeadFound(head)
      });
      afterWishAdd(t('bucket.added'));
      return true;
    }

    function wishAddZone(zone) {
      if (!zone) return false;
      if (state.bucketlist.some(item => item.kind === 'zone' && item.zoneName === zone)) {
        showToast(t('bucket.already'));
        return false;
      }
      state.bucketlist.unshift({ id: 'b_' + Date.now(), kind: 'zone', zoneName: zone, title: zone, meta: '', done: false });
      afterWishAdd(t('bucket.added'));
      return true;
    }

    function wishAddCollection(key) {
      if (!key) return false;
      if (state.bucketlist.some(item => item.kind === 'collection' && item.collectionKey === key)) {
        showToast(t('bucket.already'));
        return false;
      }
      state.bucketlist.unshift({ id: 'b_' + Date.now(), kind: 'collection', collectionKey: key, title: collectionLabel(key), meta: '', done: false });
      afterWishAdd(t('bucket.added'));
      return true;
    }

    function wishAddCustom(title) {
      const value = String(title || '').trim();
      if (!value) return false;
      state.bucketlist.unshift({
        id: 'b_' + Date.now(),
        kind: 'custom',
        trailId: null,
        title: value,
        meta: t('wish.personalNote'),
        done: false
      });
      afterWishAdd(t('bucket.addedGoal'));
      return true;
    }

    // Pulsar «+»: enlaza a escultura/zona/colección si coincide; si no, nota.
    function wishAddFromInput() {
      const input = document.getElementById('new-bucket-input');
      const value = input ? input.value.trim() : '';
      if (!value) return false;
      const norm = normalizeHeadQuery(value);
      const exactHead = (Array.isArray(verifiedHeads) ? verifiedHeads : []).find(head => normalizeHeadQuery(head.name) === norm);
      if (exactHead) return wishAddHead(exactHead.id);
      const exactZone = wishZonesList().find(zone => normalizeHeadQuery(zone) === norm);
      if (exactZone) return wishAddZone(exactZone);
      const exactCollection = wishCollectionsList().find(collection => normalizeHeadQuery(collection.label) === norm);
      if (exactCollection) return wishAddCollection(exactCollection.key);
      // Coincidencia parcial: la primera zona/colección o escultura sugerida.
      const suggestions = wishSuggestions(value).filter(item => item.type !== 'search');
      if (suggestions.length) {
        const best = suggestions.find(item => item.type === 'zone' || item.type === 'collection') || suggestions[0];
        if (best.type === 'zone') return wishAddZone(best.title);
        if (best.type === 'collection') return wishAddCollection(best.key);
        if (best.type === 'head') return wishAddHead(best.id);
      }
      return wishAddCustom(value);
    }

    function hideWishUndo() {
      if (wishUndoTimer) { clearTimeout(wishUndoTimer); wishUndoTimer = null; }
      wishUndo = null;
      const bar = document.getElementById('wish-undo-bar');
      if (bar) bar.hidden = true;
    }

    function showWishUndo(item, index) {
      if (!item) return;
      wishUndo = { item: JSON.parse(JSON.stringify(item)), index: Math.max(0, Number(index) || 0) };
      let bar = document.getElementById('wish-undo-bar');
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'wish-undo-bar';
        bar.className = 'wish-undo-bar';
        bar.setAttribute('role', 'status');
        bar.innerHTML = '<span id="wish-undo-text"></span><button type="button" id="wish-undo-btn"></button>';
        document.body.appendChild(bar);
      }
      const text = bar.querySelector('#wish-undo-text');
      const button = bar.querySelector('#wish-undo-btn');
      if (text) text.textContent = t('wish.removed');
      if (button) { button.textContent = t('wish.undo'); button.setAttribute('aria-label', t('wish.undo')); }
      bar.hidden = false;
      if (wishUndoTimer) clearTimeout(wishUndoTimer);
      wishUndoTimer = setTimeout(() => { wishUndoTimer = null; hideWishUndo(); }, 6000);
    }

    function undoWishDelete() {
      if (!wishUndo) return false;
      const item = wishUndo.item;
      const index = wishUndo.index;
      if (!state.bucketlist.some(existing => existing.id === item.id)) {
        const at = Math.max(0, Math.min(state.bucketlist.length, index));
        state.bucketlist.splice(at, 0, item);
      }
      hideWishUndo();
      AppStorage.save();
      syncBucketUI();
      silentSync();
      showToast(t('wish.restored'));
      return true;
    }

    function openWishGroupOnMap(kind, key) {
      if (!key) return;
      const heads = kind === 'zone'
        ? verifiedHeads.filter(head => head.zone === key)
        : verifiedHeads.filter(head => headCollection(head) === key);
      state.mapCollection = kind === 'zone' ? 'Alle' : key;
      state.mapZone = kind === 'zone' ? key : 'Alle';
      state.statusFilter = 'Alle';
      state.accessFilter = 'Alle';
      state.maxKm = null;
      state.nearMe = false;
      wishCloseSuggestions();
      navigate('kart', 'push');
      setTimeout(() => {
        if (state.screen !== 'kart') return;
        applyChipStates();
        if (heads.length) {
          focusHeadsOnMap(heads, { fromTab: true, exact: true });
          showMapSearchPill(kind === 'zone' ? key : collectionLabel(key), collectionsLabelFor(heads));
        }
      }, 240);
    }

    function wishSearchOnMap(query) {
      const value = String(query || '').trim();
      if (!value) return;
      wishCloseSuggestions();
      navigate('kart', 'push');
      setTimeout(() => {
        if (state.screen !== 'kart') return;
        openMapSearchBar();
        const input = document.getElementById('map-search-input');
        if (input) input.value = value;
        void submitMapSearch(value);
      }, 240);
    }

    function syncBucketUI() {
      const list = document.getElementById('bucket-list');
      if (list) list.innerHTML = wishListHtml();
      const done = state.bucketlist.filter(item => wishItemView(item).done).length;
      const total = state.bucketlist.length;
      const pill = document.getElementById('bucket-pill');
      if (pill) pill.textContent = t('bucket.count', { done, total });
      const fill = document.getElementById('bucket-fill');
      if (fill) fill.style.width = `${total ? Math.round((done / total) * 100) : 0}%`;
    }

    function renderScreenHTML(id) {
      const pct = Math.round((state.foundCount / state.totalHeads) * 100);
      const trail = getSelectedTrail();
      const consensus = computeConsensus(trail);

      switch (id) {
        case 'velkommen':
          return `
            <div class="welcome-screen">
              <div class="welcome-art">${sculptureArtwork(5, 560)}</div>
              <div class="welcome-top">
                <div class="welcome-wordmark">Jernhoder <span class="welcome-x">· HiddenHeads</span></div>
                ${featureEnabled('i18n') ? `<div class="lang-switch welcome-lang" role="group" aria-label="${t('profile.language')}">
                  <button type="button" class="lang-btn${ACTIVE_LANG === 'no' ? ' active' : ''}" data-set-lang="no">NO</button>
                  <button type="button" class="lang-btn${ACTIVE_LANG === 'en' ? ' active' : ''}" data-set-lang="en">EN</button>
                </div>` : ''}
              </div>
              <div class="welcome-bottom">
                <p class="welcome-kicker">${t('welcome.kicker')}</p>
                <h1 class="welcome-title">${t('welcome.title')}</h1>
                <p class="welcome-sub">${t('welcome.sub')}</p>
                <ol class="welcome-steps">
                  <li class="welcome-step"><span class="welcome-step-num">1</span><div><b>${t('welcome.step1Title')}</b><span>${t('welcome.step1Text')}</span></div></li>
                  <li class="welcome-step"><span class="welcome-step-num">2</span><div><b>${t('welcome.step2Title')}</b><span>${t('welcome.step2Text')}</span></div></li>
                  <li class="welcome-step"><span class="welcome-step-num">3</span><div><b>${t('welcome.step3Title')}</b><span>${t('welcome.step3Text')}</span></div></li>
                </ol>
                <button class="btn welcome-btn" id="welcome-start" data-nav="utforsk">${t('welcome.start')}</button>
                <button class="guest-link" data-nav="utforsk">${t('welcome.guest')}</button>
                ${!state.account.loggedIn ? `<button class="welcome-account" id="welcome-account" type="button">
                  <b>${t('welcome.accountCta')}</b>
                  <span>${t('welcome.accountBenefit')}</span>
                </button>` : ''}
                ${installCtaHtml('welcome')}
              </div>
            </div>`;

        case 'utforsk': {
          // Catálogo real de piezas: mismas Hidden heads que el mapa, no ejemplos.
          // Las tarjetas se pintan todas y los filtros sólo ocultan, para poder
          // repintar sin reconstruir la pantalla ni perder el scroll.
          const heads = matchedHeads();
          const matchedIds = new Set(heads.map(head => String(head.id)));
          const catalog = heads.concat(
            verifiedHeads.filter(head => !matchedIds.has(String(head.id))).sort(headSort)
          );
          // v16: una pieza protagonista manda en la pantalla; el catálogo queda
          // debajo como referencia, con menos peso visual.
          const spotlight = spotlightHead();
          return `
            <div class="pad">
              <div class="row between">
                <div>
                  <p class="xs muted" style="font-weight:700;letter-spacing:.08em">FLEKKEFJORD</p>
                  <h1 class="screen-title">${t('utforsk.title')}</h1>
                </div>
                <button class="icon-btn" data-nav="filtre" aria-label="${t('filter.title')}">${icons.sliders}</button>
              </div>
              <p class="small muted mt-2">${t('utforsk.sub')}</p>
              <div class="row wrap mt-2" style="gap:6px">
                <span class="weather-pill" id="weather-utforsk" hidden></span>
              </div>
              <p class="weather-alert" id="weather-alert-utforsk" hidden></p>

              <div class="search-box">
                ${icons.search}
                <input type="search" id="search-input" value="${escapeHtml(state.searchQuery)}" placeholder="${t('utforsk.search')}" aria-label="${t('utforsk.search')}">
                <button class="icon-btn" id="search-map-btn" type="button" aria-label="${t('utforsk.showMap')}" title="${t('utforsk.showMap')}" style="width:30px;height:30px;background:var(--forest);color:#fff">${icons.pin}</button>
                <button class="xs muted" id="clear-search" style="border:0;background:none;cursor:pointer;font-weight:700" ${state.searchQuery ? '' : 'hidden'}>✕</button>
              </div>

              <div class="row wrap mt-3" role="group" aria-label="${t('filter.ironHeads')}">
                ${[['Alle', t('filter.all')], ['jernhode', t('filter.ironHeads')]]
                  .concat(previewModeEnabled() ? [['hidden_head', t('filter.hiddenHeads')]] : [])
                  .map(([value, label]) =>
                    `<button class="chip ${state.mapCollection === value ? 'active' : ''}" type="button" data-map-collection="${value}" aria-pressed="${state.mapCollection === value}">${label}</button>`
                  ).join('')}
              </div>

              <div class="card card-interactive mt-4" data-nav="samling">
                <div class="row between">
                  <b class="tabular" style="font-size:14px">${t('utforsk.found', { found: state.foundCount, total: state.totalHeads })}</b>
                  <span class="xs tabular" style="color:var(--accent);font-weight:800">${pct} %</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                <p class="xs muted mt-2">Personlig fremdrift · ingen poengtavle</p>
              </div>

              <div id="spotlight-slot" data-spotlight-fix="${hasSpotlightFix() ? '1' : '0'}">${spotlightCardHtml(spotlight)}</div>

              <div class="row between mt-4">
                <h2 class="section-label tabular" id="head-count" style="margin:0">${t('utforsk.matching', { count: heads.length })}</h2>
                <button class="xs" data-nav="filtre" style="border:0;background:none;color:var(--accent);font-weight:700;cursor:pointer">${t('utforsk.allFilters')}</button>
              </div>

              <div class="card mt-3" id="head-empty" style="text-align:center" ${heads.length === 0 ? '' : 'hidden'}>
                <p class="small muted">${t('utforsk.empty')}</p>
                <button class="btn btn-secondary mt-3" id="reset-head-filters">${t('utforsk.showAll')}</button>
              </div>

              <div class="trail-grid hidden-head-grid head-catalog mt-3" id="head-grid">
                ${catalog.map(head => headCardHtml(head, !matchedIds.has(String(head.id)))).join('')}
              </div>

              <div class="card card-interactive mt-4" data-nav="om">
                <div class="row between">
                  <div>
                    <b style="font-size:14px;display:inline-flex;align-items:center;gap:6px">${icons.hiddenHead}Hodejakt i regionen</b>
                    <p class="xs muted mt-2">${t('region.exploreLine')}</p>
                  </div>
                  ${icons.right}
                </div>
              </div>
            </div>`;
        }

        case 'kart':
          return `
            <div class="map-screen">
              <div class="map-floating-top">
                <span class="map-pill" id="verified-count">${icons.jernhoder}<span class="tabular" id="verified-count-value">${state.foundCount} / ${state.totalHeads}</span></span>
                <span class="map-pill weather-pill" id="weather-kart" hidden></span>
                <button class="map-pill map-layer-btn map-search-btn" id="map-search-toggle" type="button" aria-label="${t('map.searchPlaceOrHead')}" title="${t('map.searchPlaceOrHead')}">
                  ${icons.search}
                </button>
                <button class="map-pill map-layer-btn" id="toggle-map-layer" type="button" aria-label="Bytt kartlag · ${mapStyleLabel()}" title="Bytt kartlag · ${mapStyleLabel()}">
                  ${icons.layers}
                </button>
              </div>
              <div class="map-search-bar" id="map-search-bar" hidden>
                <div class="map-search-field">
                  ${icons.search}
                  <input type="search" id="map-search-input" placeholder="${t('map.searchPlaceOrHead')}" aria-label="${t('map.searchPlaceOrHead')}" autocomplete="off" enterkeyhint="search">
                  <button class="map-search-clear" id="map-search-clear" type="button" aria-label="${t('map.searchClose')}" title="${t('map.searchClose')}">✕</button>
                </div>
                <button class="map-search-submit" id="map-search-submit" type="button" aria-label="${t('map.searchSubmit')}" title="${t('map.searchSubmit')}">${icons.search}</button>
              </div>
              <div class="map-search-pill" id="map-search-pill" hidden>
                <span id="map-search-pill-text"></span>
                <button type="button" id="map-search-pill-close" aria-label="${t('map.searchClose')}" title="${t('map.searchClose')}">✕</button>
              </div>
              <div class="map-search-notice" id="map-search-notice" role="status" hidden>
                <div class="map-search-notice-head">
                  <b id="map-search-notice-title"></b>
                  <button type="button" id="map-search-notice-close" aria-label="${t('map.searchClose')}" title="${t('map.searchClose')}">✕</button>
                </div>
                <p id="map-search-notice-body">${t('map.noHeadsHereMessage')}</p>
                <button class="btn btn-primary btn-sm" type="button" id="map-search-nearest">${t('map.showNearestHeads')}</button>
              </div>
              <div class="map-focus-pill" id="map-focus-pill" hidden>
                <span class="map-focus-text" id="map-focus-text"></span>
                <button class="map-focus-clear" type="button" id="map-focus-clear" aria-label="${t('focus.clear')}" title="${t('focus.clear')}">✕</button>
              </div>
              <div class="map-stage">
                <div id="app-leaflet-map" class="map-canvas"></div>
                <div class="map-near-banner" id="map-near-banner" role="status" aria-live="polite" hidden>
                  <p id="map-near-text">${t('nearBarTitle')}</p>
                  <button class="map-near-open" type="button" id="map-near-open">${t('foundCta')}</button>
                  <button class="map-near-close" type="button" id="map-near-close" aria-label="${t('nearBarClose')}" title="${t('nearBarClose')}">×</button>
                </div>
                <div class="map-gps-controls" id="map-gps-controls" data-state="off" data-centered="false">
                  <span class="map-gps-state" id="map-gps-status" role="status" aria-live="polite" data-state="off" title="${t('map.gpsOff')}" aria-label="${t('map.gpsOff')}">${t('map.gpsOff')}</span>
                  <button class="map-gps-btn" type="button" id="map-gps-btn" aria-pressed="false" aria-label="${t('map.gpsAriaOff')}" title="${t('map.gpsAriaOff')}">${icons.locateOutline}${icons.locateFilled}</button>
                </div>
              </div>
              <div class="bottom-sheet ${sheetModeClass(state.sheetMode)}" id="draggable-sheet" data-sheet-mode="${state.sheetMode}">
                <div class="sheet-grabber" id="sheet-handle" title="${t('common.sheetHandle')}" aria-hidden="true"></div>
                <div class="row between" style="gap:8px">
                  <div class="sheet-collections" role="group" aria-label="${t('filter.title')}">
                    ${mapCollectionChipsHtml()}
                  </div>
                  <button class="sheet-toggle" id="sheet-toggle" type="button" aria-controls="sheet-body" aria-expanded="${state.sheetMode !== 'compact'}" aria-label="${state.sheetMode === 'compact' ? t('map.sheetExpand') : t('map.sheetCollapse')}" title="${state.sheetMode === 'compact' ? t('map.sheetExpand') : t('map.sheetCollapse')}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>
                  </button>
                </div>
                <div class="sheet-nearest" id="sheet-nearest">${sheetNearestHtml()}</div>
                ${sheetLegendHtml()}
                <div class="sheet-body" id="sheet-body">
                  <p class="weather-alert" id="weather-alert-kart" hidden></p>
                  <div class="zone-chips" id="map-zone-chips" role="group" aria-label="${t('filter.area')}" ${activeZoneList().length >= 2 ? '' : 'hidden'}>
                    ${mapZoneChipsHtml()}
                  </div>
                  <div class="zone-chips" role="group" aria-label="${t('filter.status')}">
                    ${[['Alle', 'filter.all'], ['Ikke funnet', 'filter.notFound'], ['Funnet', 'filter.found']].map(([value, key]) =>
                      `<button class="chip ${state.statusFilter === value ? 'active' : ''}" data-status="${value}">${t(key)}</button>`
                    ).join('')}
                  </div>
                  <div class="zone-chips" role="group" aria-label="${t('filter.access')}">
                    ${[['Alle', 'filter.all'], ['Lett', 'access.easy'], ['Sti og terreng', 'access.terrain'], ['Krevende', 'access.demanding']].map(([value, key]) =>
                      `<button class="chip ${state.accessFilter === value ? 'active' : ''}" data-access="${value}">${t(key)}</button>`
                    ).join('')}
                  </div>
                  <div class="row wrap mt-2">
                    <button class="chip ${state.nearMe ? 'active' : ''}" type="button" id="toggle-near-me" aria-pressed="${state.nearMe}">${t('filter.nearMe')}</button>
                  </div>
                  <button class="btn btn-secondary mt-3" data-download-map="flekkefjord-area">
                    ${state.offlineMaps['flekkefjord-area']
                      ? `${icons.check} ${t('map.saved')}`
                      : state.downloadingMapId === 'flekkefjord-area'
                        ? t('map.saving')
                        : `${icons.download} ${t('map.saveOffline')}`}
                  </button>
                </div>
              </div>
            </div>`;

        case 'filtre': {
          const matchCount = focusHeads().length;
          const zones = activeZoneList();
          return `
            <div class="nav-top">
              <button class="icon-btn" data-back aria-label="${t('common.back')}">${icons.back}</button>
              <span>${t('filter.title')}</span>
              <button class="xs" id="reset-filters" style="border:0;background:none;color:var(--accent);font-weight:700;cursor:pointer">${t('filter.all')}</button>
            </div>
            <div class="pad">
              ${zones.length >= 2 ? `<h2 class="section-label" style="margin-top:4px">${t('filter.area')}</h2>
              <div class="row wrap" id="filter-zone-chips">
                ${mapZoneChipsHtml()}
              </div>` : ''}

              <h2 class="section-label">${t('filter.status')}</h2>
              <div class="row wrap">
                ${[['Alle', 'filter.all'], ['Ikke funnet', 'filter.notFound'], ['Funnet', 'filter.found']].map(([value, key]) =>
                  `<button class="chip ${state.statusFilter === value ? 'active' : ''}" data-status="${value}">${t(key)}</button>`
                ).join('')}
              </div>

              <h2 class="section-label">${t('filter.access')}</h2>
              <div class="row wrap">
                ${[['Alle', 'filter.all'], ['Lett', 'access.easy'], ['Sti og terreng', 'access.terrain'], ['Krevende', 'access.demanding']].map(([value, key]) =>
                  `<button class="chip ${state.accessFilter === value ? 'active' : ''}" data-access="${value}">${t(key)}</button>`
                ).join('')}
              </div>

              <h2 class="section-label">${t('filter.nearMe')}</h2>
              <div class="row wrap">
                <button class="chip ${state.nearMe ? 'active' : ''}" type="button" id="filter-near-me" aria-pressed="${state.nearMe}">${t('filter.nearMe')}</button>
              </div>
              <p class="xs muted mt-2">${t('filter.nearMeHint')}</p>

              <button class="btn btn-primary mt-5 tabular" id="filter-count-btn" data-nav="kart">${t('filter.showHeads', { count: matchCount })}</button>
            </div>`;
        }

        case 'detaljer': {
          const detailHead = currentHead();
          let tabPanel = '';
          if (state.detailTab === 'Om') {
            tabPanel = `
              <div class="card">
                <b class="xs">Hint</b>
                <p class="xs muted mt-2">${trail.hint}</p>
              </div>
              ${projectStoryHtml()}`;
          } else if (state.detailTab === 'Turen') {
            tabPanel = `
              <p class="small muted">${t('trail.areaAccess', { area: trail.area, access: trail.accessibility.join(', ') })}</p>
              <div class="turvett-banner">
                <span style="color:var(--forest);margin-top:2px">${icons.compass}</span>
                <p class="xs muted">${t('trail.safety')}</p>
              </div>`;
          } else {
            tabPanel = `
              <div class="consensus-card">
                <div class="row between">
                  <b style="font-size:13.5px">Oppsummering fra hodejegere</b>
                  <span class="pill-badge tabular">${consensus.total} svar</span>
                </div>
                <p class="xs muted mt-2">${consensus.summaryLine}</p>

                <div class="consensus-bar-row">
                  <div class="row between xs"><span>${t('review.drySurface')}</span><b class="tabular">${consensus.dryPct} %</b></div>
                  <div class="consensus-meter"><i style="width:${consensus.dryPct}%"></i></div>
                </div>

                <div class="consensus-bar-row">
                  <div class="row between xs"><span>Bekreftet barnevennlig</span><b class="tabular">${consensus.kidPct} %</b></div>
                  <div class="consensus-meter"><i style="width:${consensus.kidPct}%"></i></div>
                </div>

                <div class="consensus-bar-row">
                  <div class="row between xs"><span>Oppleves som «${trail.difficulty}»</span><b class="tabular">${consensus.matchDiffPct} %</b></div>
                  <div class="consensus-meter"><i style="width:${consensus.matchDiffPct}%"></i></div>
                </div>

                <button class="btn btn-secondary mt-3" id="open-review-modal">${icons.message} Del hvordan turen var</button>
              </div>

              <div class="mt-3">
                ${trail.reviews.map(r => `
                  <div class="review-item">
                    <div class="row between">
                      <b class="xs">${r.author}</b>
                      <span class="xs muted">${r.surface} · ${r.perceivedDiff}</span>
                    </div>
                  </div>
                `).join('')}
              </div>`;
          }

          return `
            <div class="nav-top">
              <button class="icon-btn" data-back aria-label="${t('common.back')}">${icons.back}</button>
              <span>Turdetaljer</span>
              <div class="row" style="gap:6px">
                <button class="icon-btn" id="toggle-bucket-trail" aria-label="${t('bucket.saveWishlist')}">${icons.bookmark}</button>
                <button class="icon-btn" id="share-trail" aria-label="Del">${icons.share}</button>
              </div>
            </div>
            <div class="detail-hero">${sculptureArtwork(trail.artVariant, 195)}</div>
            <div class="pad">
              <div class="row wrap">
                <span class="pill-badge">${areaLabel(trail.area)} · ${difficultyLabel(trail.difficulty)}</span>
                ${trail.found ? `<span class="pill-badge pill-forest">✓ ${t('detail.foundInCollection')}</span>` : ''}
              </div>
              <h1 class="screen-title mt-2">${detailHead ? headLabel(detailHead) : trail.headTitle}</h1>
              <p class="small muted mt-2">${trail.title} · ${trail.artist}</p>

              <div class="metrics-row tabular">
                <div><b>${trail.km.toFixed(1)} km</b><span>${t('detail.length')}</span></div>
                <div><b>↑ ${trail.ascent} m</b><span>${t('detail.ascent')}</span></div>
                <div><b>${trail.minutes} min</b><span>${t('detail.estimatedTime')}</span></div>
              </div>

              <div class="card mt-3" id="weather-trip-card" hidden>
                <div class="row between">
                  <b class="xs">${t('detail.weather')}</b>
                  <span class="xs muted">MET · Yr</span>
                </div>
                <div class="weather-strip mt-2" id="weather-trip-strip"></div>
              </div>

              ${detailHead ? `<button class="btn btn-secondary mt-3" data-open-head="${escapeHtml(detailHead.id)}" aria-label="${t('detail.showOnMap', { name: escapeHtml(detailHead.name) })}">${icons.pin} ${t('detail.showOnMap', { name: escapeHtml(detailHead.name) })}</button>` : ''}
              <a class="btn btn-secondary ${detailHead ? 'mt-2' : 'mt-3'}" href="${directionsUrl(trail.lat, trail.lng)}" target="_blank" rel="noopener noreferrer">
                ${icons.pin} ${t('detail.directions')}
              </a>

              <div class="segmented-control" role="tablist">
                ${[['Om', 'detail.tabAbout'], ['Turen', 'detail.tabRoute'], ['Vurderinger', 'detail.tabReviews']].map(([value, key]) =>
                  `<button class="seg-btn ${state.detailTab === value ? 'active' : ''}" data-dtab="${value}">${value === 'Vurderinger' ? t('detail.answers', { count: consensus.total }) : t(key)}</button>`
                ).join('')}
              </div>

              <div id="detail-panel">${tabPanel}</div>

              <button class="btn btn-primary mt-4" data-nav="profil_rute">${t('detail.seeElevation')}</button>
            </div>

            <div id="detail-modal-slot">${state.reviewModalOpen ? `
              <div class="modal-backdrop" id="review-backdrop">
                <div class="modal-sheet">
                  <div class="sheet-grabber"></div>
                  <div class="row between">
                    <b style="font-size:16px">${t('review.title')}</b>
                    <button class="xs muted" id="close-review-modal" style="border:0;background:none;font-weight:700;cursor:pointer">${t('infoClose')}</button>
                  </div>
                  <p class="xs muted mt-2">${t('review.intro', { title: escapeHtml(trail.title) })}</p>

                  <p class="xs" style="font-weight:700;margin-top:14px">${t('review.surfaceTitle')}</p>
                  <div class="row wrap mt-2">
                    ${[['Tørt og fint', 'review.surfaceDry'], ['Noe glatt', 'review.surfaceSlippery'], ['Vått / krevende', 'review.surfaceWet']].map(([value, key]) =>
                      `<button class="chip ${state.draftReview.surface === value ? 'active' : ''}" data-rev-surface="${value}">${t(key)}</button>`
                    ).join('')}
                  </div>

                  <p class="xs" style="font-weight:700;margin-top:12px">${t('review.kidTitle')}</p>
                  <div class="row mt-2">
                    <button class="chip ${state.draftReview.kidFriendly ? 'active' : ''}" data-rev-kid="true">${t('review.kidYes')}</button>
                    <button class="chip ${!state.draftReview.kidFriendly ? 'active' : ''}" data-rev-kid="false">${t('review.kidNo')}</button>
                  </div>

                  <p class="xs" style="font-weight:700;margin-top:12px">${t('review.diffTitle')}</p>
                  <div class="row mt-2">
                    ${[['Lett', 'access.easy'], ['Middels', 'access.medium'], ['Krevende', 'access.demanding']].map(([value, key]) =>
                      `<button class="chip ${state.draftReview.perceivedDiff === value ? 'active' : ''}" data-rev-diff="${value}">${t(key)}</button>`
                    ).join('')}
                  </div>

                  <button class="btn btn-primary mt-3" id="submit-review-btn">${t('review.submit')}</button>
                </div>
              </div>
            ` : ''}</div>`;
        }

        case 'profil_rute': {
          const isSaved = Boolean(state.offlineMaps[trail.id]);
          const isBusy = state.downloadingMapId === trail.id;
          return `
            <div class="nav-top">
              <button class="icon-btn" data-back aria-label="${t('common.back')}">${icons.back}</button>
              <span>${t('route.title')}</span>
              <span style="width:36px"></span>
            </div>
            <div style="height:175px;overflow:hidden">
              ${sculptureArtwork(trail.artVariant, 175)}
            </div>
            <div class="pad">
              <div class="row between">
                <h2 style="font-size:18px;font-weight:800">${t('route.elevation')}</h2>
                <span class="pill-badge">${t('route.sample')}</span>
              </div>
              ${buildElevationSvg(trail.elevation)}
              <div class="row between xs muted tabular"><span>${t('route.start')}</span><span>${t('route.mid')}</span><span>${trail.km.toFixed(1)} km</span></div>
              <div class="metrics-row tabular">
                <div><b>${trail.km.toFixed(1)} km</b><span>${t('detail.length')}</span></div>
                <div><b>↑ ${trail.ascent} m</b><span>${t('detail.ascent')}</span></div>
                <div><b>${trail.minutes} min</b><span>${t('detail.estimatedTime')}</span></div>
              </div>
              <button class="btn btn-secondary mt-2" data-download-map="${trail.id}">
                ${isSaved
                  ? `${icons.check} ${t('route.mapSaved')}`
                  : isBusy
                    ? t('route.downloading')
                    : `${icons.download} ${t('route.download')}`}
              </button>
              <button class="btn btn-primary mt-2" data-nav="kart">${t('seeOnMap')}</button>
            </div>`;
        }

        case 'underveis': {
          const dist = state.distanceMeters;
          const canRegister = dist <= 5;
          const nearZone = dist <= 30;
          const statusLabel = canRegister
            ? t('hike.onSite')
            : nearZone
              ? t('hike.nearHead')
              : t('hike.followTerrain');

          return `
            <div class="map-screen">
              <div class="map-floating-top">
                <button class="map-pill" data-back style="border:0;cursor:pointer">${icons.back} ${t('common.back')}</button>
                <span class="map-pill tabular" id="distance-pill" style="background:${canRegister ? 'var(--accent)' : 'var(--forest)'};color:#fff">${t('hike.metersAway', { dist })}</span>
                <button class="map-pill" type="button" id="gps-toggle" aria-pressed="${state.gpsActive}" style="border:0;cursor:pointer">${state.gpsActive ? t('hike.gpsOn') : t('hike.useGps')}</button>
              </div>
              <div class="map-canvas">
                ${sculptureArtwork(trail.artVariant, 540)}
                <div class="radar-overlay" id="radar-overlay" aria-hidden="true" style="--radar-speed:${canRegister ? '1.1s' : nearZone ? '1.6s' : '2.4s'}">
                  <span class="radar-ring"></span>
                  <span class="radar-ring"></span>
                  <span class="radar-ring"></span>
                </div>
              </div>
              <div class="bottom-sheet" style="padding-bottom:32px">
                <div class="sheet-grabber"></div>
                <div class="row between">
                  <div>
                    <b style="font-size:17px">${t('hike.seeAround')}</b>
                    ${state.selectedHead ? `<p class="xs" style="margin-top:2px"><b>${escapeHtml(state.selectedHead.name)}</b> · ${escapeHtml(state.selectedHead.zone)}</p>` : ''}
                    <p class="xs muted mt-2" id="proximity-status" style="color:${canRegister ? 'var(--accent)' : 'var(--forest)'};font-weight:700">${statusLabel}</p>
                    <p class="xs muted" id="gps-status" role="status" aria-live="polite" style="margin-top:4px" ${state.gpsActive ? '' : 'hidden'}></p>
                  </div>
                  <button class="chip" id="toggle-hike-hint">${state.showHintInHike ? t('hike.hideHint') : t('hike.showHint')}</button>
                </div>
                <div id="hike-hint">
                  ${state.showHintInHike
                    ? `<p class="small muted mt-3"><b>${t('funnet.hint')}:</b> ${trail.hint}</p>`
                    : `<p class="small muted mt-3">${t('hike.hintWhenNear')}</p>`}
                </div>

                <button class="btn btn-primary mt-4${state.unlockedPulse ? ' unlocked' : ''}" id="quick-checkin-btn" ${canRegister ? '' : 'disabled'}>
                  ${icons.check} ${canRegister ? t('hike.checkIn') : t('hike.locked', { dist })}
                </button>
              </div>
            </div>`;
        }

        case 'funnet': {
          const foundHead = state.selectedHead || currentHead();
          const foundName = foundHead ? headLabel(foundHead) : trail.headTitle;
          return `
            <div class="pad" style="text-align:center;padding-top:20px">
              <div class="success-badge">
                <svg class="check-svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20 6 9 17l-5-5"/>
                </svg>
              </div>
              <h1 class="screen-title">${t('funnet.title')}</h1>
              <p class="small muted mt-2 tabular">${t('funnet.sub', { found: state.foundCount, total: state.totalHeads })}</p>

              <div class="card mt-4" style="padding:0;overflow:hidden">
                ${sculptureArtwork(trail.artVariant, 175)}
                <div class="row between" style="padding:12px 14px">
                  <b class="xs">${CHAPTER_CONFIG.title} · ${CHAPTER_CONFIG.place}</b>
                  <span class="xs tabular" style="color:var(--accent);font-weight:800">${state.foundCount} / ${state.totalHeads} · #finnhodet #hiddenheads</span>
                </div>
              </div>

              <div class="card mt-3" style="text-align:left">
                <b class="small">${escapeHtml(foundName)}</b>
                <p class="xs muted mt-2"><b>${t('funnet.hint')}:</b> ${trail.hint}</p>
              </div>
              <div style="text-align:left">${projectStoryHtml()}</div>

              <button class="btn btn-primary mt-3" id="share-card-btn">${icons.share} ${t('funnet.share')}</button>
              <button class="btn btn-secondary mt-2" data-nav="detaljer">${t('funnet.details')}</button>
              <button class="btn btn-secondary mt-2" data-nav="samling">${t('funnet.collection')}</button>
              ${!state.account.loggedIn ? `<button class="btn btn-secondary mt-2" id="reveal-account" type="button">${t('funnet.saveAccount')}</button>` : ''}
            </div>`;
        }

        case 'samling': {
          const deg = Math.round((state.foundCount / state.totalHeads) * 360);
          const foundHeads = verifiedHeads.filter(isHeadFound);
          const filteredCollection = state.collectionTab === 'Alle'
            ? state.trails
            : state.collectionTab === 'Funnet'
              ? state.trails.filter(t => t.found)
              : state.trails.filter(t => !t.found);

          return `
            <div class="pad">
              ${(!state.account.loggedIn && state.foundCount >= 1 && !state.accountReminderDismissed) ? `<div class="card samling-account-card" id="samling-account">
                <div class="row between">
                  <b class="small">${t('account.keepTitle')}</b>
                  <button class="xs" id="samling-account-close" type="button" aria-label="${t('account.dismiss')}" style="border:0;background:none;color:var(--muted);font-weight:700;cursor:pointer">✕</button>
                </div>
                <p class="xs muted mt-2">${t('account.keepText')}</p>
                <button class="btn btn-primary btn-sm mt-2" id="samling-account-create" type="button">${t('welcome.accountCta')}</button>
              </div>` : ''}
              <h1 class="screen-title">${t('collection.title')}</h1>
              <div class="ring-progress" style="background:conic-gradient(var(--accent) 0deg ${deg}deg, #e2e5dc ${deg}deg 360deg)">
                <div class="ring-inner">
                  <b class="tabular" style="font-size:19px">${state.foundCount} / ${state.totalHeads}</b>
                  <span class="xs muted">jernhoder</span>
                </div>
              </div>

              ${regionProgressCardHtml()}

              <div class="segmented-control">
                ${[['Alle', 'collection.all'], ['Funnet', 'collection.found'], ['Mangler', 'collection.missing']].map(([value, key]) =>
                  `<button class="seg-btn ${state.collectionTab === value ? 'active' : ''}" data-ctab="${value}">${t(key)}</button>`
                ).join('')}
              </div>

              <div class="card mt-3">
                <div class="row between">
                  <b class="small">${t('collection.inCollection')}</b>
                  <span class="pill-badge tabular">${foundHeads.length} / ${state.verifiedMeta ? state.verifiedMeta.totalTarget : 107}</span>
                </div>
                <p class="xs muted mt-2">${foundHeads.length
                  ? t('collection.foundOnMap')
                  : t('collection.none')}</p>
                ${foundHeads.length
                  ? `<div class="mt-2">${foundHeads.slice(0, 12).map(head => {
                      const foundDate = formatFoundDate(state.foundHeadDates[head.id]);
                      const isSelected = state.selectedHead && state.selectedHead.id === head.id;
                      const sub = `${headCollection(head) === 'hidden_head' ? 'Hidden head · ' : ''}${escapeHtml(head.zone)}`;
                      const rowLabel = t('map.showOnMapAria', { name: escapeHtml(head.name), number: headNumber(head), zone: escapeHtml(head.zone) });
                      return `<div class="catalog-row${isSelected ? ' is-highlight' : ''}" id="col-head-${head.id}" role="button" tabindex="0" data-open-head="${escapeHtml(head.id)}" aria-label="${rowLabel}">
                        <div class="catalog-thumb">${headPhotoHtml(head, 52)}</div>
                        <div class="catalog-main"><b class="xs">#${headNumber(head)} · ${escapeHtml(head.name)}</b><span class="xs muted">${sub}</span></div>
                        <span class="xs muted">${foundDate || t('collection.foundTag')}</span>
                      </div>`;
                    }).join('')}${foundHeads.length > 12 ? `<p class="xs muted mt-2">${t('collection.more', { count: foundHeads.length - 12 })}</p>` : ''}</div>`
                  : ''}
              </div>

              <div class="collection-grid" id="collection-grid">
                ${state.trails.map(t => {
                  const visible = state.collectionTab === 'Alle' || (state.collectionTab === 'Funnet' ? t.found : !t.found);
                  return `
                  <div class="collection-item ${t.found ? '' : 'is-missing'}" data-trail="${t.id}"${visible ? '' : ' hidden'} style="cursor:pointer">
                    ${sculptureArtwork(t.artVariant, 115)}
                    <span class="collection-check">${t.found ? '✓' : '?'}</span>
                  </div>`;
                }).join('')}
              </div>

              ${hiddenHeadsPassportHtml()}
            </div>`;
        }

        case 'mer': {
          return `
            <div class="pad mer-screen">
              <h1 class="screen-title">${t('mer.title')}</h1>
              <p class="small muted mt-2">${t('mer.sub')}</p>

              <div class="card card-interactive mt-4" data-nav="profil" id="mer-profile">
                <div class="row between">
                  <div class="row" style="gap:10px">${icons.pin}<div><b class="small">${t('mer.profileTitle')}</b><p class="xs muted">${t('mer.profileSub')}</p></div></div>
                  ${icons.right}
                </div>
              </div>
              <div class="card card-interactive mt-2" data-nav="planlegging" id="mer-planning">
                <div class="row between">
                  <div class="row" style="gap:10px">${icons.bookmark}<div><b class="small">${t('mer.planTitle')}</b><p class="xs muted">${t('mer.planSub')}</p></div></div>
                  ${icons.right}
                </div>
              </div>
              <div class="card card-interactive mt-2" data-nav="om" id="mer-about">
                <div class="row between">
                  <div class="row" style="gap:10px">${icons.info}<div><b class="small">${t('mer.aboutTitle')}</b><p class="xs muted">${t('mer.aboutSub')}</p></div></div>
                  ${icons.right}
                </div>
              </div>
              <div class="card card-interactive mt-2" data-nav="innstillinger" id="mer-settings">
                <div class="row between">
                  <div class="row" style="gap:10px">${icons.sliders}<div><b class="small">${t('mer.settingsTitle')}</b><p class="xs muted">${t('mer.settingsSub')}</p></div></div>
                  ${icons.right}
                </div>
              </div>
            </div>`;
        }

        case 'profil': {
          const totalKm = (state.trails.filter(t => t.found).reduce((acc, t) => acc + t.km, 0) + state.user.extraKmWalked).toFixed(1);
          const totalAscent = state.trails.filter(t => t.found).reduce((acc, t) => acc + t.ascent, 0) + state.user.extraAscent;
          const initials = state.user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'JF';
          return `
            <div class="nav-top">
              <button class="icon-btn" data-back aria-label="${t('common.back')}">${icons.back}</button>
              <span>${t('mer.profileTitle')}</span>
              <span style="width:36px"></span>
            </div>
            <div class="pad" id="mer-profile-view">
              <div class="row between">
                <h1 class="screen-title">${t('profile.title')}</h1>
                <span class="pill-badge pill-forest">${t('profile.private')}</span>
              </div>

              <div class="card mt-4">
                <div class="row" style="gap:12px">
                  <div class="avatar-circle">${initials}</div>
                  <div style="flex:1;min-width:0">
                    <input type="text" class="profile-name-input" id="profile-name-field" value="${escapeHtml(state.user.name)}" aria-label="${t('profile.nameLabel')}">
                    <p class="xs muted mt-2">${escapeHtml(profileRoleLabel())}</p>
                  </div>
                </div>

                <div class="stat-box-grid tabular">
                  <div class="stat-box">
                    <b>${state.foundCount} / ${state.totalHeads}</b>
                    <span>${t('profile.ironHeads')}</span>
                  </div>
                  <div class="stat-box">
                    <b>${totalKm} km</b>
                    <span>${t('profile.walking')}</span>
                  </div>
                  <div class="stat-box">
                    <b>↑ ${totalAscent} m</b>
                    <span>${t('profile.elevation')}</span>
                  </div>
                </div>
              </div>

              ${state.account.loggedIn ? `<div class="card mt-3" id="profile-role-card">
                <div class="row between">
                  <b class="small">${t('account.role')}</b>
                  <span class="pill-badge pill-forest" id="account-role" data-role="${escapeHtml(state.account.role || '')}">${escapeHtml(state.account.role || 'user')}</span>
                </div>
                ${accountRoleAccessHtml()}
              </div>` : ''}

              ${achievementsCardHtml()}

              <p class="xs muted mt-4 tabular" style="text-align:center;opacity:.6" id="app-version">${t('profile.version', { version: '…' })}</p>
            </div>`;
        }

        case 'planlegging': {
          const doneCount = state.bucketlist.filter(item => wishItemView(item).done).length;
          const sharedPct = Math.round((state.sharedChallenge / 5) * 100);
          return `
            <div class="nav-top">
              <button class="icon-btn" data-back aria-label="${t('common.back')}">${icons.back}</button>
              <span>${t('plan.title')}</span>
              <span style="width:36px"></span>
            </div>
            <div class="pad" id="mer-planning-view">
              <h1 class="screen-title">${t('plan.title')}</h1>
              <p class="small muted mt-2">${t('plan.sub')}</p>

              <h2 class="section-label" style="margin-top:18px">${t('plan.watchTitle')}</h2>
              <div class="card mt-2">
                <div class="row between">
                  <b class="small">${t('bucket.doneTitle')}</b>
                  <span class="pill-badge tabular" id="bucket-pill">${t('bucket.count', { done: doneCount, total: state.bucketlist.length })}</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" id="bucket-fill" style="width:${state.bucketlist.length ? Math.round((doneCount / state.bucketlist.length) * 100) : 0}%"></div>
                </div>
              </div>
              <div class="wish-search-wrap mt-3">
                <div class="search-box">
                  <input type="text" id="new-bucket-input" placeholder="${t('bucket.placeholder')}" aria-label="${t('bucket.addLabel')}" autocomplete="off" spellcheck="false" role="combobox" aria-autocomplete="list" aria-controls="wish-suggestions" aria-expanded="false">
                  <button class="icon-btn" id="add-bucket-btn" aria-label="${t('bucket.add')}" style="width:30px;height:30px;background:var(--forest);color:#fff">${icons.plus}</button>
                </div>
                <div class="wish-suggestions" id="wish-suggestions" role="listbox" aria-label="${t('wish.suggestionsLabel')}" hidden></div>
              </div>
              <div class="mt-3" id="bucket-list" style="display:grid;gap:8px">
                ${wishListHtml()}
              </div>

              <h2 class="section-label" style="margin-top:22px">${t('sammen.title')}</h2>
              <div class="card mt-2">
                <div style="border-radius:12px;overflow:hidden">${sculptureArtwork(1, 130)}</div>
                <div class="row between mt-3">
                  <b style="font-size:15px">${t('sammen.familyTitle')}</b>
                  <span class="pill-badge tabular" id="team-pill">${t('sammen.count', { count: state.sharedChallenge })}</span>
                </div>
                <div class="progress-track"><div class="progress-fill" id="team-fill" style="width:${sharedPct}%"></div></div>
                <button class="btn btn-secondary mt-3" id="add-team-find">
                  ${state.sharedChallenge < 5 ? t('sammen.register') : t('sammen.met')}
                </button>
              </div>
              <h2 class="section-label" style="margin-top:18px">${t('sammen.memories')}</h2>
              <div class="trail-grid" style="grid-template-columns:repeat(3,1fr)">
                <div class="card" style="text-align:center;padding:12px 6px">${icons.compass}<div class="xs mt-2"><b>${t('sammen.firstFind')}</b></div></div>
                <div class="card" style="text-align:center;padding:12px 6px">${icons.mountain}<div class="xs mt-2"><b>${t('sammen.outHunting')}</b></div></div>
                <div class="card" style="text-align:center;padding:12px 6px">${icons.users}<div class="xs mt-2"><b>${t('sammen.together')}</b></div></div>
              </div>
            </div>`;
        }

        case 'om': {
          return `
            <div class="nav-top">
              <button class="icon-btn" data-back aria-label="${t('common.back')}">${icons.back}</button>
              <span>${t('about.title')}</span>
              <span style="width:36px"></span>
            </div>
            <div class="pad" id="mer-about-view">
              <h1 class="screen-title">${t('about.title')}</h1>
              <p class="small muted mt-2">${t('mer.aboutSub')}</p>

              <div class="card mt-4" id="about-jernhoder">
                <b class="small">${t('about.jernhoderTitle')}</b>
                <p class="xs muted mt-2">${t('about.jernhoderText')}</p>
              </div>
              <div class="card mt-3" id="about-hiddenheads">
                <b class="small">${t('about.hiddenTitle')}</b>
                <p class="xs muted mt-2">${t('about.hiddenText')}</p>
              </div>

              ${hiddenHeadsPassportHtml()}

              <div class="card mt-3" id="about-sponsor" style="padding:18px">
                <b class="small">${t('sponsor.title')}</b>
                <p class="xs muted mt-2">${t('sponsor.sub')}</p>
                <img src="./assets/flekkefjord-sparebank.svg" alt="Flekkefjord Sparebank" style="height:32px;display:block;margin-top:12px" onerror="this.style.display='none'">
                <p class="small muted mt-3">${t('sponsor.text')}</p>
              </div>

              <button class="btn btn-secondary mt-3" id="about-replay" type="button" data-nav="velkommen">${icons.compass} ${t('about.replay')}</button>
            </div>`;
        }

        case 'innstillinger': {
          return `
            <div class="nav-top">
              <button class="icon-btn" data-back aria-label="${t('common.back')}">${icons.back}</button>
              <span>${t('settings.title')}</span>
              <span style="width:36px"></span>
            </div>
            <div class="pad" id="mer-settings-view">
              <h1 class="screen-title">${t('settings.title')}</h1>

              ${installCtaHtml('settings')}

              ${featureEnabled('i18n') ? `<div class="card mt-3">
                <div class="row between">
                  <b class="small">${t('profile.language')}</b>
                  <div class="lang-switch" role="group" aria-label="${t('profile.language')}">
                    <button type="button" class="lang-btn${ACTIVE_LANG === 'no' ? ' active' : ''}" data-set-lang="no">NO</button>
                    <button type="button" class="lang-btn${ACTIVE_LANG === 'en' ? ' active' : ''}" data-set-lang="en">EN</button>
                  </div>
                </div>
              </div>` : ''}

              <h2 class="section-label" style="margin-top:18px">${t('profile.settingsTitle')}</h2>
              <div class="card">
                <div class="row between">
                  <div>
                    <b class="small">${t('profile.hintsTitle')}</b>
                    <p class="xs muted">${t('profile.hintsSub')}</p>
                  </div>
                  <button class="ios-switch ${state.user.autoHints ? 'on' : ''}" id="toggle-auto-hints" role="switch" aria-checked="${state.user.autoHints}"></button>
                </div>
                <div class="row between mt-3" style="padding-top:12px;border-top:1px solid var(--line-soft)">
                  <div>
                    <b class="small">${t('profile.contrastTitle')}</b>
                    <p class="xs muted">${t('profile.contrastSub')}</p>
                  </div>
                  <button class="ios-switch ${state.user.highContrast ? 'on' : ''}" id="toggle-contrast" role="switch" aria-checked="${state.user.highContrast}"></button>
                </div>
                ${featureEnabled('push') ? `<div class="row between mt-3" style="padding-top:12px;border-top:1px solid var(--line-soft)">
                  <div>
                    <b class="small">${t('profile.alertsTitle')}</b>
                    <p class="xs muted">${t('profile.alertsSub')}</p>
                  </div>
                  <button class="ios-switch ${state.user.newHeadAlerts ? 'on' : ''}" id="toggle-alerts" role="switch" aria-checked="${state.user.newHeadAlerts}"></button>
                </div>` : ''}
                <div class="row between mt-3" style="padding-top:12px;border-top:1px solid var(--line-soft)">
                  <div>
                    <b class="small">${t('profile.storageTitle')}</b>
                    <p class="xs muted">${t('profile.storageSub')}</p>
                  </div>
                  <button class="xs" id="reset-demo-data" style="border:0;background:none;color:var(--accent);font-weight:700;cursor:pointer">${t('profile.reset')}</button>
                </div>
              </div>

              <h2 class="section-label" style="margin-top:18px">${t('account.syncCard')}</h2>
              ${accountSectionHtml()}

              <div class="card mt-3">
                <div class="row between">
                  <b class="small">${t('profile.backupTitle')}</b>
                  <span class="pill-badge">${t('profile.backupOptional')}</span>
                </div>
                <p class="xs muted mt-2">${t('profile.backupText')}</p>
                <div class="row wrap mt-3" style="gap:8px">
                  <button class="btn btn-secondary" style="flex:1;min-width:150px" id="backup-export">${t('profile.backupExport')}</button>
                  <button class="btn btn-secondary" style="flex:1;min-width:150px" id="backup-import">${t('profile.backupImport')}</button>
                </div>
              </div>

              <div class="card mt-3" id="gdpr-card">
                <div class="row between">
                  <b class="small">${t('account.dataTitle')}</b>
                  <span class="pill-badge">GDPR</span>
                </div>
                <p class="xs muted mt-2">${t('account.dataText')}</p>
                <div class="account-actions" style="margin-top:10px">
                  <button class="btn btn-secondary" id="gdpr-export" type="button">${t('gdpr.export')}</button>
                  ${state.account.loggedIn ? `<button class="btn btn-secondary" style="color:var(--accent)" id="gdpr-delete" type="button">${t('gdpr.delete')}</button>` : ''}
                </div>
              </div>

              <p class="xs muted mt-4 tabular" id="app-version" style="text-align:center;opacity:.6">${t('profile.version', { version: '…' })}</p>
            </div>`;
        }
      }
    }

    let leafletMap = null;
    let headLayer = null;
    let verifiedHeads = [];
    // id del hode -> marcador dibujado, para poder abrir su ficha y pulsarlo.
    const headMarkers = new Map();
    // F20: las zonas salen de los datos reales de la colección activa. Si la
    // colección no tiene subzonas (HiddenHeads global, ciudad externa) o sólo
    // hay una, la fila de chips desaparece; al volver a Jernhoder reaparecen.
    function activeZoneList() {
      const heads = (Array.isArray(verifiedHeads) ? verifiedHeads : []).filter(head =>
        state.mapCollection === 'Alle' || headCollection(head) === state.mapCollection
      );
      const zones = [];
      heads.forEach(head => {
        const zone = head && head.zone ? String(head.zone).trim() : '';
        if (zone && zones.indexOf(zone) === -1) zones.push(zone);
      });
      return zones;
    }

    function mapZoneChipsHtml() {
      const zones = activeZoneList();
      if (zones.length < 2) return '';
      if (state.mapZone !== 'Alle' && zones.indexOf(state.mapZone) === -1) state.mapZone = 'Alle';
      return ['Alle', ...zones].map(zone =>
        `<button class="chip ${state.mapZone === zone ? 'active' : ''}" data-map-zone="${escapeHtml(zone)}">${escapeHtml(zone === 'Alle' ? t('filter.all') : zone)}</button>`
      ).join('');
    }

    function syncMapZoneRow() {
      const row = document.getElementById('map-zone-chips');
      if (!row) return;
      const zones = activeZoneList();
      if (state.mapZone !== 'Alle' && zones.indexOf(state.mapZone) === -1) state.mapZone = 'Alle';
      row.hidden = zones.length < 2;
      row.innerHTML = zones.length >= 2 ? mapZoneChipsHtml() : '';
    }

    // ---------- 103 verifiserte jernhoder (WGS84) ----------
    function escapeHtml(value) {
      return String(value == null ? '' : value).replace(/[&<>"']/g, ch => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
      ));
    }

    function isHeadFound(head) {
      return Array.isArray(state.foundHeadIds) && state.foundHeadIds.indexOf(head.id) !== -1;
    }

    // ---------- Preview de Hidden heads ----------
    // v17b: los 7 Hidden heads vuelven a viajar en la app pública como preview
    // (glifos de anillo, leyenda de la hoja y catálogo), sin contar en el
    // progreso: son testpoints, no parte de la colección Jernhoder. Se apagan
    // con ?preview=0 y siguen encendidos con ?field=1 (trabajo de campo, con
    // coordenadas y validación directa).
    // PREVIEW_MODE = false los retira de una vez antes de entregar al cliente.
    const PREVIEW_MODE = true;
    const PREVIEW_QUERY = /[?&]preview=(0|1)(?:&|$)/;

    function previewModeEnabled() {
      const match = PREVIEW_QUERY.exec(window.location.search);
      if (match) return match[1] === '1';
      return PREVIEW_MODE === true;
    }

    // Sello «Mangler foto»: oculto por defecto. La app enseña el placeholder
    // visual; el texto es material de campo y sólo se enciende con ?field=1
    // (FIELD_MODE = true lo dejaría fijo antes de entregar al cliente).
    const FIELD_MODE = false;
    const FIELD_QUERY = /[?&]field=(0|1)(?:&|$)/;

    function fieldModeEnabled() {
      const match = FIELD_QUERY.exec(window.location.search);
      if (match) return match[1] === '1';
      return FIELD_MODE === true;
    }

    // Modelo único de pieza: la colección se normaliza y la foto es opcional.
    function normalizeHead(raw) {
      const head = raw && typeof raw === 'object' ? raw : {};
      const latitude = Number(head.latitude);
      const longitude = Number(head.longitude);
      return {
        id: String(head.id == null ? '' : head.id),
        name: String(head.name == null ? '' : head.name),
        zone: String(head.zone == null ? '' : head.zone),
        latitude: isFinite(latitude) ? latitude : null,
        longitude: isFinite(longitude) ? longitude : null,
        image: typeof head.image === 'string' && head.image ? head.image : null,
        // F17: la colección es un dato, no una lista fija: cualquier colección
        // futura (regional o hermana) viaja tal cual desde el catálogo/API.
        collection: typeof head.collection === 'string' && head.collection ? head.collection : 'jernhode',
        isPreview: head.isPreview === true,
        region: String(head.region || ''),
        regionName: String(head.region_name || head.regionName || '')
      };
    }

    function headCollection(head) {
      return head && typeof head.collection === 'string' && head.collection ? head.collection : 'jernhode';
    }

    // Colecciones presentes en el mapa: la principal Jernhoder y cualquier
    // colección nueva que llegue en los datos (HiddenHeads solo si está activa
    // la vista previa, para no ofrecer un filtro vacío en la web pública).
    function mapCollectionKeys() {
      const keys = new Set(['jernhode']);
      verifiedHeads.forEach(head => {
        const key = headCollection(head);
        if (key === 'hidden_head' && !previewModeEnabled()) return;
        keys.add(key);
      });
      return Array.from(keys);
    }

    function collectionLabel(key) {
      if (!key || key === 'Alle') return t('filter.all');
      if (key === 'jernhode') return t('collection.jernhode');
      if (key === 'hidden_head') return t('collection.hidden_head');
      const known = verifiedHeads.find(head => headCollection(head) === key);
      if (known && known.regionName) return known.regionName;
      return key;
    }

    function collectionGlyph(key) {
      if (key === 'hidden_head') return icons.hiddenHead;
      if (key === 'jernhode') return icons.jernhoder;
      return '<span class="collection-glyph" aria-hidden="true"></span>';
    }

    function mapCollectionChipsHtml() {
      return [['Alle', t('filter.all'), '']].concat(
        mapCollectionKeys().map(key => [key, escapeHtml(collectionLabel(key)), collectionGlyph(key)])
      ).map(([value, label, glyph]) =>
        `<button class="chip ${state.mapCollection === value ? 'active' : ''}" type="button" data-map-collection="${escapeHtml(value)}" aria-pressed="${state.mapCollection === value}">${glyph}${label}</button>`
      ).join('');
    }

    function collectionsLabelFor(heads) {
      const keys = Array.from(new Set((heads || []).map(headCollection)));
      if (keys.length === 0) return '';
      if (keys.length > 1) return t('filter.all');
      return collectionLabel(keys[0]);
    }

    // Foto de la pieza cuando existe; si no, placeholder del proyecto (WebP
    // ligero) atenuado por CSS. No se inventan fotos ni URLs: el estado es
    // honesto y el sello textual «Mangler foto» queda para el modo campo.
    const ASSET_BASE = /\/src\/[^/]*\.html$/i.test(window.location.pathname) ? '../' : './';
    const PLACEHOLDER_PHOTO = ASSET_BASE + 'assets/placeholder-heads.webp';

    function headPhotoHtml(head, height) {
      const image = head && typeof head.image === 'string' && head.image ? head.image : null;
      const src = image || PLACEHOLDER_PHOTO;
      const className = image ? 'head-photo' : 'head-photo is-placeholder';
      const alt = image ? escapeHtml(head.name + ' i Flekkefjord') : '';
      return `<div class="${className}" style="height:${height}px">
        <img src="${escapeHtml(src)}" alt="${alt}" loading="lazy" onerror="this.onerror=null;this.style.opacity='0'">
        ${!image && fieldModeEnabled() ? '<span class="photo-missing">Mangler foto</span>' : ''}
      </div>`;
    }

    // v16: las coordenadas exactas son material de campo. La app pública no las
    // enseña; sólo con ?field=1 (quien trabaja el punto necesita el número).
    function headCoordinates(head) {
      if (!fieldModeEnabled()) return '';
      if (typeof head.latitude !== 'number' || typeof head.longitude !== 'number') return '';
      return `${head.latitude.toFixed(4)}° N, ${head.longitude.toFixed(4)}° ${t('common.degE')}`;
    }

    // Punto de referencia del límite de distancia: manda el último fix GPS; sin
    // GPS, el centro del mapa; y sin mapa montado, el centro de Flekkefjord.
    // Sin ese respaldo el filtro por km dejaría el mapa vacío en el arranque.
    function distanceReference() {
      const last = mapGpsLastFix;
      if (last && isFiniteNumber(last.lat) && isFiniteNumber(last.lng)) return { lat: last.lat, lng: last.lng };
      if (leafletMap) {
        try {
          const center = leafletMap.getCenter();
          if (center && isFiniteNumber(center.lat) && isFiniteNumber(center.lng)) {
            return { lat: center.lat, lng: center.lng };
          }
        } catch {}
      }
      return { lat: MAP_FALLBACK_CENTER[0], lng: MAP_FALLBACK_CENTER[1] };
    }

    function headWithinMaxKm(head, reference) {
      if (state.maxKm == null) return true;
      if (!head || !isFiniteNumber(head.latitude) || !isFiniteNumber(head.longitude)) return false;
      const ref = reference || distanceReference();
      return haversineMeters(ref.lat, ref.lng, head.latitude, head.longitude) <= state.maxKm * 1000;
    }

    // F9 · Filtros en modo highlight: NUNCA se ocultan cabezas. Todas siguen
    // renderizadas y clicables; las que coinciden con el foco se resaltan y el
    // resto se atenúa (~28 % de opacidad).
    const HEAD_ACCESS_LEVELS = ['Lett', 'Sti og terreng', 'Krevende'];
    const HEAD_ACCESS_BY_ZONE = {
      'Sentrum': 'Lett',
      'Kyst & Brufjell': 'Sti og terreng',
      'Hidra & Andabeløy': 'Sti og terreng',
      'Gyland': 'Krevende',
      'Sira & Fjell': 'Krevende'
    };
    const NEAR_ME_MAX_METERS = 2000;

    const HEAD_AREA_LABELS = { 'Ved sjøen': 'area.sea', 'Skog og berg': 'area.forest', 'Fjell': 'area.mountain', 'Sentrum': 'area.town' };
    function areaLabel(area) {
      return HEAD_AREA_LABELS[area] ? t(HEAD_AREA_LABELS[area]) : area;
    }
    function difficultyLabel(value) {
      return value === 'Lett' ? t('access.easy') : value === 'Middels' ? t('access.medium') : value === 'Krevende' ? t('access.demanding') : value;
    }
    function headAccess(head) {
      return HEAD_ACCESS_BY_ZONE[head && head.zone] || 'Sti og terreng';
    }

    function nearMeReference() {
      const last = mapGpsLastFix;
      if (last && isFiniteNumber(last.lat) && isFiniteNumber(last.lng) && (mapGpsActive || state.gpsActive)) {
        return { lat: last.lat, lng: last.lng };
      }
      return null;
    }

    function hasActiveFocus() {
      return Boolean((state.mapZone && state.mapZone !== 'Alle')
        || (state.mapCollection && state.mapCollection !== 'Alle')
        || (state.statusFilter && state.statusFilter !== 'Alle')
        || (state.accessFilter && state.accessFilter !== 'Alle')
        || state.nearMe
        || searchFocusQuery());
    }

    function searchFocusQuery() {
      return normalizeHeadQuery(state.searchQuery).trim();
    }

    function headFocusMatch(head) {
      const search = searchFocusQuery();
      if (search && !normalizeHeadQuery(head.name + ' ' + head.zone).includes(search)) return false;
      if (state.mapZone && state.mapZone !== 'Alle' && head.zone !== state.mapZone) return false;
      if (state.mapCollection && state.mapCollection !== 'Alle' && headCollection(head) !== state.mapCollection) return false;
      if (state.statusFilter === 'Funnet' && !isHeadFound(head)) return false;
      if (state.statusFilter === 'Ikke funnet' && isHeadFound(head)) return false;
      if (state.accessFilter && state.accessFilter !== 'Alle' && headAccess(head) !== state.accessFilter) return false;
      if (state.nearMe) {
        const ref = nearMeReference();
        if (!ref) return false;
        return haversineMeters(ref.lat, ref.lng, head.latitude, head.longitude) <= NEAR_ME_MAX_METERS;
      }
      return true;
    }

    function focusHeads() {
      return verifiedHeads.filter(headFocusMatch);
    }

    // F15: único encuadre de cámara para búsqueda/filtros. Nunca mueve a (0,0):
    // sólo cabezas con lat/lng válidas; 1 -> setView(15), 2+ -> fitBounds con
    // margen inferior según el cajón (destacadas sin quedar tapadas). Espera a
    // que el mapa exista/sea visible cuando se llega desde otra pestaña.
    function headsDiagonalKm(list) {
      let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity;
      list.forEach(h => { a = Math.min(a, h.latitude); b = Math.max(b, h.latitude); c = Math.min(c, h.longitude); d = Math.max(d, h.longitude); });
      return haversineMeters(a, c, b, d) / 1000;
    }

    // F16: padding real medido en pantalla (nunca 330 fijo). Compara el canvas
    // con la barra superior/pastilla y con el cajón; si #map ya termina encima
    // del cajón, el inferior base es 24. Clamp: vertical <= 38 %, horizontal <=
    // 25 % del tamaño del mapa (Leaflet nunca recibe área útil negativa).
    function mapPadding() {
      const size = leafletMap.getSize();
      const box = leafletMap.getContainer().getBoundingClientRect();
      const rect = el => { const r = el && el.getBoundingClientRect(); return r && r.height ? r : null; };
      let top = 24;
      [rect(document.querySelector('.map-floating-top')), rect(document.getElementById('map-focus-pill'))]
        .forEach(r => { if (r) top = Math.max(top, r.bottom - box.top + 12); });
      let bottom = 24;
      const sheet = rect(document.getElementById('draggable-sheet'));
      if (sheet && sheet.top < box.bottom) bottom = Math.max(24, box.bottom - sheet.top + 12);
      const maxV = Math.max(24, Math.round(size.y * 0.38));
      top = Math.min(top, maxV - 12);
      bottom = Math.max(12, Math.min(bottom, maxV - top));
      let left = 28, right = 28;
      const maxH = Math.max(16, Math.round(size.x * 0.25));
      if (left + right > maxH) left = right = Math.max(8, Math.floor(maxH / 2));
      return { top, bottom, left, right };
    }

    // F16: escala futura. Un filtro transversal (Status/Adkomst/colección) no
    // debe alejar el mapa a un país entero: si el conjunto abarca > 80 km, se
    // encuadra el grupo cercano al centro actual o al GPS.
    function narrowHeads(list) {
      const fix = mapGpsLastFix && (mapGpsActive || state.gpsActive) ? mapGpsLastFix : null;
      const ref = fix || (leafletMap ? leafletMap.getCenter() : null);
      if (!ref) return list;
      const near = list.filter(h => haversineMeters(ref.lat, ref.lng, h.latitude, h.longitude) <= 80000);
      if (near.length) return near;
      let best = list[0], bestM = Infinity;
      list.forEach(h => {
        const m = haversineMeters(ref.lat, ref.lng, h.latitude, h.longitude);
        if (m < bestM) { bestM = m; best = h; }
      });
      return [best];
    }

    function focusHeadsOnMap(heads, opts) {
      const o = opts || {};
      let list = (heads || []).filter(head => head && isFiniteNumber(head.latitude) && isFiniteNumber(head.longitude));
      if (!list.length) return false;
      if (!o.exact && list.length > 1 && headsDiagonalKm(list) > 80) list = narrowHeads(list);
      const run = () => {
        if (!leafletMap) return false;
        const size = leafletMap.getSize();
        if (size.x <= 0 || size.y <= 0) return false;
        leafletMap.invalidateSize(false);
        const reduce = prefersReducedMotion();
        if (list.length === 1) {
          const head = list[0];
          leafletMap.setView([head.latitude, head.longitude], 15, { animate: !reduce });
          return true;
        }
        const pad = mapPadding();
        leafletMap.fitBounds(L.latLngBounds(list.map(head => [head.latitude, head.longitude])), {
          paddingTopLeft: [pad.left, pad.top], paddingBottomRight: [pad.right, pad.bottom], maxZoom: 14, animate: !reduce
        });
        return true;
      };
      let tries = 0;
      const attempt = () => {
        if (leafletMap && state.screen === 'kart' && run()) return;
        if (tries++ < 40) setTimeout(attempt, 80);
      };
      if (o.fromTab) requestAnimationFrame(() => setTimeout(attempt, 60));
      else attempt();
      return true;
    }

    // =========================================================================
    // F17 · Salto limpio desde Utforsk y buscador del mapa (local + Nominatim)
    // =========================================================================
    let mapSearchOpen = false;

    function clearUtforskSearch() {
      const input = document.getElementById('search-input');
      if (input) input.value = '';
      const clear = document.getElementById('clear-search');
      if (clear) clear.hidden = true;
      state.searchQuery = '';
    }

    // Al aterrizar en una pieza/lugar, ningún filtro previo puede ocultarla ni
    // dejarla atenuada. La colección se ajusta a lo encontrado (o Alle si hay
    // varias), y el resto de filtros que la excluirían se limpian.
    function clearFiltersThatHide(heads) {
      clearUtforskSearch();
      if (state.mapZone !== 'Alle' && !heads.every(head => head.zone === state.mapZone)) {
        state.mapZone = 'Alle';
      }
      if (state.statusFilter !== 'Alle') {
        const statusOk = heads.every(head => state.statusFilter === 'Funnet' ? isHeadFound(head) : !isHeadFound(head));
        if (!statusOk) state.statusFilter = 'Alle';
      }
      if (state.accessFilter !== 'Alle' && !heads.every(head => headAccess(head) === state.accessFilter)) {
        state.accessFilter = 'Alle';
      }
      if (!heads.every(head => headWithinMaxKm(head))) state.maxKm = null;
      if (state.nearMe) state.nearMe = false;
      applyChipStates();
    }

    // Salto limpio desde el catálogo: se apaga TODO filtro del mapa (zona,
    // estado, acceso, distancia, colección y búsqueda) para que el resto de
    // cabezas quede a opacidad normal y sin pastilla de filtro.
    function clearAllMapFocus() {
      state.searchQuery = '';
      const input = document.getElementById('search-input');
      if (input) input.value = '';
      const clear = document.getElementById('clear-search');
      if (clear) clear.hidden = true;
      state.mapZone = 'Alle';
      state.statusFilter = 'Alle';
      state.accessFilter = 'Alle';
      state.mapCollection = 'Alle';
      state.maxKm = null;
      state.nearMe = false;
      syncCollectionChips();
      applyChipStates();
    }

    function hideMapSearchPill() {
      const pill = document.getElementById('map-search-pill');
      if (pill) pill.hidden = true;
    }

    function showMapSearchPill(place, collection) {
      const pill = document.getElementById('map-search-pill');
      const text = document.getElementById('map-search-pill-text');
      if (!pill || !text) return;
      text.textContent = t('map.placeCollection', { place, collection });
      pill.hidden = false;
    }

    function hideMapSearchNotice() {
      const notice = document.getElementById('map-search-notice');
      if (notice) notice.hidden = true;
    }

    function showMapSearchNotice(place) {
      const notice = document.getElementById('map-search-notice');
      const title = document.getElementById('map-search-notice-title');
      const body = document.getElementById('map-search-notice-body');
      if (!notice || !title || !body) return;
      title.textContent = t('map.placeCollection', { place, collection: t('collection.hidden_head') });
      body.textContent = t('map.noHeadsHereMessage');
      notice.hidden = false;
    }

    // Tarjeta/resultado de Utforsk: salto limpio al mapa, sin modo filtro.
    function openHeadFromCatalog(head) {
      if (!head) return false;
      closeMapSearchBar();
      hideMapSearchNotice();
      hideMapSearchPill();
      clearAllMapFocus();
      drawVerifiedHeads(false);
      applyHeadVisibility();
      syncFocusPill();
      openHeadOnMap(head, { zoom: 15 });
      return true;
    }

    function closeMapSearchBar() {
      if (!mapSearchOpen) return;
      mapSearchOpen = false;
      const bar = document.getElementById('map-search-bar');
      const toggle = document.getElementById('map-search-toggle');
      const input = document.getElementById('map-search-input');
      if (bar) bar.hidden = true;
      if (toggle) toggle.hidden = false;
      if (input) {
        input.value = '';
        input.blur();
      }
    }

    function openMapSearchBar() {
      const bar = document.getElementById('map-search-bar');
      const toggle = document.getElementById('map-search-toggle');
      const input = document.getElementById('map-search-input');
      if (!bar || !input) return;
      mapSearchOpen = true;
      bar.hidden = false;
      if (toggle) toggle.hidden = true;
      input.focus();
      try { input.select(); } catch {}
    }

    function headMatchesSearch(head, query) {
      const q = normalizeHeadQuery(query);
      if (!q) return false;
      const number = String(verifiedHeads.indexOf(head) + 1);
      const candidates = [
        head.name,
        head.zone,
        head.regionName,
        collectionLabel(headCollection(head)),
        '#' + number,
        '#' + String(head.serial || '').padStart(3, '0'),
        number
      ].join(' ');
      if (normalizeHeadQuery(candidates).includes(q)) return true;
      const serial = String(head.number || '').replace(/^#?0*/, '');
      return serial !== '' && serial === q.replace(/^#?0*/, '');
    }

    function localMapSearch(query) {
      const q = normalizeHeadQuery(query);
      if (!q) return null;
      const matched = verifiedHeads.filter(head => headMatchesSearch(head, query));
      if (matched.length === 1) return { heads: matched, label: matched[0].name };
      if (matched.length > 1) {
        const exact = matched.find(head => normalizeHeadQuery(head.name) === q);
        if (exact) return { heads: [exact], label: exact.name };
        return { heads: matched, label: query.trim() };
      }
      const zone = Array.from(new Set(verifiedHeads.map(head => head.zone)))
        .find(name => name && normalizeHeadQuery(name).includes(q));
      if (zone) return { heads: verifiedHeads.filter(head => head.zone === zone), label: zone };
      const collection = mapCollectionKeys().find(key => normalizeHeadQuery(collectionLabel(key)).includes(q));
      if (collection) {
        return { heads: verifiedHeads.filter(head => headCollection(head) === collection), label: collectionLabel(collection) };
      }
      return null;
    }

    // Aterrizar en cabezas reales: visibles, sin filtro que las oculte, encuadre
    // seguro de F16 y etiqueta lugar · colección.
    function landOnHeads(heads, label) {
      if (!heads || !heads.length) return false;
      const list = heads.filter(head => head && isFiniteNumber(head.latitude) && isFiniteNumber(head.longitude));
      if (!list.length) return false;
      clearFiltersThatHide(list);
      // La colección sigue a los datos encontrados; si conviven varias, Alle.
      const keys = Array.from(new Set(list.map(headCollection)));
      state.mapCollection = keys.length === 1 ? keys[0] : 'Alle';
      syncCollectionChips();
      applyChipStates();
      drawVerifiedHeads(false);
      applyHeadVisibility();
      syncFocusPill();
      focusHeadsOnMap(list, { fromTab: true, exact: true });
      showMapSearchPill(label || list[0].zone || '', collectionsLabelFor(list));
      return true;
    }

    function mapPlaceLabel(result, fallback) {
      const display = result && typeof result.display_name === 'string' ? result.display_name : '';
      const first = display.split(',')[0].trim();
      return first || String(fallback || '').trim();
    }

    function placeBounds(result) {
      const box = Array.isArray(result && result.boundingbox) ? result.boundingbox.map(Number) : null;
      if (box && box.length === 4 && box.every(isFiniteNumber)) {
        return L.latLngBounds([box[0], box[2]], [box[1], box[3]]);
      }
      const lat = Number(result && result.lat);
      const lon = Number(result && result.lon);
      if (!isFiniteNumber(lat) || !isFiniteNumber(lon)) return null;
      const d = 0.06;
      return L.latLngBounds([lat - d, lon - d], [lat + d, lon + d]);
    }

    async function landOnGlobalPlace(query, result) {
      const bounds = placeBounds(result);
      if (!bounds || !leafletMap) return false;
      const place = mapPlaceLabel(result, query);
      const headsHere = verifiedHeads.filter(head =>
        isFiniteNumber(head.latitude) && isFiniteNumber(head.longitude) && bounds.contains([head.latitude, head.longitude])
      );
      if (headsHere.length) {
        hideMapSearchNotice();
        landOnHeads(headsHere, place);
        return true;
      }
      // Sin cabezas en el lugar: contexto madre HiddenHeads (nunca quedarse en
      // Jernhoder ni en Alle mostrando zonas de Flekkefjord donde no aplican).
      state.mapCollection = 'hidden_head';
      syncCollectionChips();
      applyChipStates();
      hideMapSearchPill();
      leafletMap.fitBounds(bounds, { maxZoom: 12, padding: [24, 24], animate: !prefersReducedMotion() });
      showMapSearchNotice(place);
      return true;
    }

    async function submitMapSearch(rawQuery) {
      const query = String(rawQuery || '').trim();
      if (!query) return false;
      if (String(query).length > 120) {
        showToast(t('map.searchNoResults', { query: query.slice(0, 120) }));
        return false;
      }
      const local = localMapSearch(query);
      if (local) {
        closeMapSearchBar();
        hideMapSearchNotice();
        return landOnHeads(local.heads, local.label);
      }
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        showToast(t('map.searchOffline'));
        return false;
      }
      closeMapSearchBar();
      try {
        const url = 'https://nominatim.openstreetmap.org/search?format=json&limit=1&q=' + encodeURIComponent(query);
        const response = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
        if (!response.ok) throw new Error('nominatim ' + response.status);
        const rows = await response.json();
        if (!Array.isArray(rows) || !rows.length) {
          showToast(t('map.searchNoResults', { query }));
          return false;
        }
        return landOnGlobalPlace(query, rows[0]);
      } catch (error) {
        showToast(t('map.searchFailed'));
        return false;
      }
    }

    function nearestHeadsArea() {
      hideMapSearchNotice();
      hideMapSearchPill();
      state.mapCollection = 'Alle';
      syncCollectionChips();
      applyChipStates();
      clearUtforskSearch();
      drawVerifiedHeads(false);
      applyHeadVisibility();
      syncFocusPill();
      const heads = verifiedHeads.filter(head => isFiniteNumber(head.latitude) && isFiniteNumber(head.longitude));
      if (heads.length) focusHeadsOnMap(heads, { fromTab: true, exact: true });
    }

    function focusSearchOnMap() {
      navigate('kart', 'push');
      focusHeadsOnMap(focusHeads(), { fromTab: true, exact: true });
    }

    function focusLabel() {
      const parts = [];
      const search = searchFocusQuery();
      if (search) parts.push('"' + search + '"');
      if (state.mapZone && state.mapZone !== 'Alle') parts.push(state.mapZone);
      if (state.mapCollection && state.mapCollection !== 'Alle') {
        parts.push(state.mapCollection === 'hidden_head' ? t('filter.hiddenHeads') : t('filter.ironHeads'));
      }
      if (state.statusFilter === 'Funnet') parts.push(t('filter.found'));
      if (state.statusFilter === 'Ikke funnet') parts.push(t('filter.notFound'));
      if (state.accessFilter && state.accessFilter !== 'Alle') {
        const accessKeys = { 'Lett': 'access.easy', 'Sti og terreng': 'access.terrain', 'Krevende': 'access.demanding' };
        parts.push(t(accessKeys[state.accessFilter] || 'access.terrain'));
      }
      if (state.nearMe) parts.push(t('filter.nearMe'));
      return parts.join(' · ');
    }

    function syncFocusPill() {
      const pill = document.getElementById('map-focus-pill');
      const text = document.getElementById('map-focus-text');
      if (!pill) return;
      const active = hasActiveFocus();
      pill.hidden = !active;
      if (text) text.textContent = active ? focusLabel() : '';
    }

    function refreshMapFocus(opts) {
      syncFocusPill();
      updateFilterCount();
      if (leafletMap && state.screen === 'kart') {
        drawVerifiedHeads(false);
        if (hasActiveFocus()) focusHeadsOnMap(focusHeads(), opts);
      }
    }

    function clearFocus() {
      state.searchQuery = '';
      state.mapZone = 'Alle';
      state.mapCollection = 'Alle';
      state.statusFilter = 'Alle';
      state.accessFilter = 'Alle';
      state.nearMe = false;
      applyChipStates();
      refreshMapFocus();
    }

    function applyChipStates() {
      document.querySelectorAll('[data-map-zone]').forEach(button => {
        button.classList.toggle('active', button.dataset.mapZone === state.mapZone);
      });
      document.querySelectorAll('[data-status]').forEach(button => {
        button.classList.toggle('active', button.dataset.status === state.statusFilter);
      });
      document.querySelectorAll('[data-access]').forEach(button => {
        button.classList.toggle('active', button.dataset.access === state.accessFilter);
      });
      document.querySelectorAll('[data-map-collection]').forEach(button => {
        const active = button.dataset.mapCollection === state.mapCollection;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      document.querySelectorAll('#toggle-near-me, #filter-near-me').forEach(button => {
        button.classList.toggle('active', state.nearMe);
        button.setAttribute('aria-pressed', String(state.nearMe));
      });
    }

    function toggleNearMe() {
      if (state.nearMe) {
        state.nearMe = false;
        applyChipStates();
        refreshMapFocus();
        return;
      }
      const ref = nearMeReference();
      if (!ref) {
        // Sin GPS todavía: se pide la posición y se avisa, sin romper el mapa.
        centerMapOnUser();
        showToast(t('focus.gpsNeeded'));
        return;
      }
      state.nearMe = true;
      applyChipStates();
      refreshMapFocus({ exact: true });
    }

    function updateFilterCount() {
      const btn = document.getElementById('filter-count-btn');
      if (btn) btn.textContent = t('filter.showHeads', { count: focusHeads().length });
    }

    function visibleHeads() {
      // Highlight, no hide: el mapa siempre recibe TODAS las cabezas.
      return verifiedHeads.slice();
    }

    // ---------- Catálogo real de piezas (Utforsk) ----------
    // Búsqueda tolerante: minúsculas y sin diacríticos, sin tocar los datos.
    function normalizeHeadQuery(value) {
      let text = String(value == null ? '' : value).toLowerCase();
      try {
        text = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      } catch {}
      return text;
    }

    function headDistanceMeters(head) {
      if (!head || !isFiniteNumber(head.latitude) || !isFiniteNumber(head.longitude)) return null;
      const ref = distanceReference();
      return haversineMeters(ref.lat, ref.lng, head.latitude, head.longitude);
    }

    // v17c: un único helper para toda distancia de pieza. Bajo 1000 m, metros
    // enteros; a partir de ahí, kilómetros con un decimal y coma noruega. La
    // unidad «unna» va incluida: la ficha, el catálogo y el protagonista hablan
    // igual (nunca «15.1 km» con punto).
    function formatDistanceMeters(meters) {
      if (meters == null || !isFinite(meters)) return '';
      const rounded = Math.round(meters);
      if (rounded < 1000) return t('distance.meters', { meters: rounded });
      return t('distance.kilometers', { km: (meters / 1000).toFixed(1).replace('.', ',') });
    }

    // Sin GPS el orden es estable por zona y nombre; con fix manda la cercanía.
    function headSort(a, b) {
      return a.zone.localeCompare(b.zone, 'nb') || a.name.localeCompare(b.name, 'nb');
    }

    function matchedHeads() {
      const query = normalizeHeadQuery(state.searchQuery);
      const collection = state.mapCollection;
      // Una sola referencia por repintado: 110 haversines con el mismo punto.
      const reference = state.maxKm == null ? null : distanceReference();
      const list = verifiedHeads.filter(head =>
        (!collection || collection === 'Alle' || headCollection(head) === collection)
        && (!query || normalizeHeadQuery(head.name + ' ' + head.zone).includes(query))
        // Las Hidden heads también son piezas: les aplica el mismo límite.
        && headWithinMaxKm(head, reference));
      const fix = mapGpsLastFix && (mapGpsActive || state.gpsActive) ? mapGpsLastFix : null;
      if (!fix) return list.sort(headSort);
      const meters = new Map();
      list.forEach(head => {
        if (isFiniteNumber(head.latitude) && isFiniteNumber(head.longitude)) {
          meters.set(String(head.id), haversineMeters(fix.lat, fix.lng, head.latitude, head.longitude));
        }
      });
      return list.sort((a, b) => (meters.get(String(a.id)) || 0) - (meters.get(String(b.id)) || 0) || headSort(a, b));
    }

    function headCardHtml(head, hidden) {
      const found = isHeadFound(head);
      const distance = formatDistanceMeters(headDistanceMeters(head));
      const label = `Vis ${head.name} i ${head.zone}${distance ? ', ' + distance : ''}`;
      return `<article class="trail-card head-card" data-head="${escapeHtml(head.id)}" role="button" tabindex="0" aria-label="${escapeHtml(label)}"${hidden ? ' hidden' : ''}>
        <div class="head-card-photo">${headPhotoHtml(head, 120)}</div>
        <div class="trail-card-body head-card-body">
          <b>${escapeHtml(head.name)}</b>
          <span class="head-card-zone">${escapeHtml(head.zone)}</span>
          <div class="head-card-meta">
            <span class="head-card-state ${found ? 'is-found' : 'is-missing'}">${found ? t('filter.found') : t('filter.notFound')}</span>
            <span class="head-card-distance tabular">${distance}</span>
          </div>
        </div>
      </article>`;
    }

    // ---------- Pieza protagonista de Utforsk (v16) ----------
    // Una sola pieza manda arriba del catálogo. La foto real es la única que
    // cuenta: el placeholder del proyecto no convierte una pieza en destacada.
    function headHasRealPhoto(head) {
      return Boolean(head && typeof head.image === 'string' && head.image.trim() !== '');
    }

    // Orden: la no encontrada más cercana al último fix real de GPS de Kart; sin
    // GPS, una destacada determinista (primera no encontrada con foto real y,
    // si no hay ninguna, la primera no encontrada por zona + nombre).
    function spotlightHead() {
      if (!Array.isArray(verifiedHeads) || !verifiedHeads.length) return null;
      const published = verifiedHeads.filter(head =>
        headCollection(head) !== 'hidden_head'
        && isFiniteNumber(head.latitude)
        && isFiniteNumber(head.longitude));
      if (!published.length) return null;
      const unfound = published.filter(head => !isHeadFound(head));
      const candidates = unfound.length ? unfound : published;
      const last = mapGpsLastFix;
      const hasFix = Boolean(last) && isFiniteNumber(last.lat) && isFiniteNumber(last.lng)
        && (mapGpsActive || state.gpsActive);
      if (hasFix) {
        let best = null;
        candidates.forEach(head => {
          const meters = haversineMeters(last.lat, last.lng, head.latitude, head.longitude);
          if (!best || meters < best.meters) best = { head, meters };
        });
        if (best) return best.head;
      }
      const ordered = candidates.slice().sort(headSort);
      return ordered.find(headHasRealPhoto) || ordered[0] || null;
    }

    function spotlightCardHtml(head) {
      if (!head) return '';
      const distance = formatDistanceMeters(headDistanceMeters(head));
      const nearFix = Boolean(mapGpsLastFix) && (mapGpsActive || state.gpsActive);
      return `<article class="spotlight-card" id="spotlight-head">
        <div class="spotlight-photo">${headPhotoHtml(head, 200)}</div>
        <div class="spotlight-body">
          <p class="spotlight-kicker">${nearFix ? t('spotlightKickerNear') : t('spotlightKicker')}</p>
          <h2 class="spotlight-name">${escapeHtml(head.name)}</h2>
          <p class="spotlight-meta tabular">${escapeHtml(head.zone)}${distance ? ' · ' + distance : ''}</p>
          <button class="btn btn-primary spotlight-cta" type="button" data-spotlight-head="${escapeHtml(head.id)}">${icons.pin}${t('spotlightCta')}</button>
        </div>
      </article>`;
    }

    // v17c: ¿hay un fix utilizable para ordenar la protagonista? Sin fix, la
    // pieza es determinista y la tarjeta debe recalcularse en cuanto llegue uno.
    function hasSpotlightFix() {
      const last = mapGpsLastFix;
      return Boolean(last) && isFiniteNumber(last.lat) && isFiniteNumber(last.lng)
        && (mapGpsActive || state.gpsActive);
    }

    // Re-render de la tarjeta protagonista sin recargar la pantalla: el slot
    // conserva su sitio y el CTA se sustituye con el nuevo id.
    function refreshSpotlightCard() {
      if (state.screen !== 'utforsk') return false;
      const slot = document.getElementById('spotlight-slot');
      if (!slot) return false;
      const head = spotlightHead();
      if (!head) return false;
      slot.innerHTML = spotlightCardHtml(head);
      slot.dataset.spotlightFix = '1';
      return true;
    }

    // Sólo en el primer fix: pasar de «pieza determinista» a «la más cercana a ti»
    // es la corrección que evita que el mapa vuele a un punto arbitrario.
    function onFirstSpotlightFix(hadFix) {
      if (hadFix) return;
      requestAnimationFrame(refreshSpotlightCard);
    }

    function syncCollectionChips() {
      document.querySelectorAll('[data-map-collection]').forEach(btn => {
        const active = btn.dataset.mapCollection === state.mapCollection;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      syncMapZoneRow();
    }

    // Oculta y reordena sin rehacer la pantalla: el scroll y la búsqueda se quedan.
    function applyHeadVisibility() {
      const grid = document.getElementById('head-grid');
      const count = document.getElementById('head-count');
      if (!grid && !count) return;
      const list = matchedHeads();
      const ids = new Set(list.map(head => String(head.id)));
      if (grid) {
        const cardById = new Map();
        Array.from(grid.querySelectorAll('[data-head]')).forEach(card => cardById.set(card.dataset.head, card));
        // Si llegaron piezas nuevas después del pintado, se repinta el catálogo.
        if (cardById.size !== verifiedHeads.length) {
          refreshHeadCatalog();
          return;
        }
        list.forEach(head => {
          const card = cardById.get(String(head.id));
          if (card) grid.appendChild(card);
        });
        cardById.forEach((card, id) => {
          if (ids.has(id)) return;
          grid.appendChild(card);
        });
        const headsById = new Map(verifiedHeads.map(head => [String(head.id), head]));
        cardById.forEach((card, id) => {
          card.hidden = !ids.has(id);
          const distance = card.querySelector('.head-card-distance');
          const head = headsById.get(id);
          if (distance && head) distance.textContent = formatDistanceMeters(headDistanceMeters(head));
        });
      }
      if (count) count.textContent = `Hidden Heads som passer (${list.length})`;
      const empty = document.getElementById('head-empty');
      if (empty) empty.hidden = list.length > 0;
    }

    // La primera carga del JSON puede terminar con Utforsk ya pintado: el catálogo
    // se sustituye por el real sin recargar la app.
    function refreshHeadCatalog() {
      if (state.screen !== 'utforsk') return;
      if (!document.getElementById('head-grid')) return;
      refreshFromScreen('#head-count');
      refreshFromScreen('#head-grid');
      refreshFromScreen('#head-empty');
    }

    function directionsUrl(lat, lng) {
      const apple = /iPad|iPhone|iPod/.test(navigator.userAgent);
      return apple
        ? `https://maps.apple.com/?daddr=${lat},${lng}&dirflg=w`
        : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=walking`;
    }

    // Una sola descarga del JSON, reutilizada por el arranque y por el re-chequeo
    // al volver a la app. En producción la app vive en la raíz; en desarrollo se
    // sirve desde /src, así que se prueban las dos rutas.
    async function fetchVerifiedHeadsData() {
      for (const url of ['./data/jernhoder-verified.json', '../data/jernhoder-verified.json']) {
        try {
          const response = await fetch(url, { cache: 'no-cache' });
          if (!response.ok) continue;
          const data = await response.json();
          if (!data || !Array.isArray(data.points)) continue;
          return data;
        } catch {}
      }
      return null;
    }

    // Preview opcional (Hidden heads). Sólo se pide con el flag activo.
    async function fetchPreviewHeadsData() {
      for (const url of ['./data/hidden-heads-preview.json', '../data/hidden-heads-preview.json']) {
        try {
          const response = await fetch(url, { cache: 'no-cache' });
          if (!response.ok) continue;
          const data = await response.json();
          if (!data || !Array.isArray(data.points)) continue;
          return data;
        } catch {}
      }
      return null;
    }

    // F2 · Catálogo desde GET /api/heads: refresco en segundo plano + caché local.
    const API_HEADS_CACHE_KEY = 'jernhoder_api_heads_v1';

    function readApiHeadsCache() {
      try {
        const raw = localStorage.getItem(API_HEADS_CACHE_KEY);
        if (!raw) return null;
        const data = JSON.parse(raw);
        if (!data || !Array.isArray(data.points) || !data.points.length) return null;
        return data;
      } catch {
        return null;
      }
    }

    function writeApiHeadsCache(data) {
      try {
        localStorage.setItem(API_HEADS_CACHE_KEY, JSON.stringify({
          points: data.points,
          published: data.published,
          totalTarget: data.totalTarget,
          savedAt: new Date().toISOString()
        }));
      } catch {}
    }

    function apiHeadToModel(row) {
      const latitude = Number(row.latitude);
      const longitude = Number(row.longitude);
      const image = row.image_path ? './' + String(row.image_path).replace(/^\.?\//, '') : null;
      return {
        id: String(row.slug || row.id || ''),
        name: String(row.name || ''),
        zone: String(row.zone || ''),
        latitude: isFinite(latitude) ? latitude : null,
        longitude: isFinite(longitude) ? longitude : null,
        image,
        // F17: el API manda la región de la colección; una colección regional
        // futura (Knaben, Åseral, Stavanger…) se reconoce sin hardcodear ciudades.
        collection: row.collection ? String(row.collection)
          : (row.region && row.region !== 'flekkefjord' ? String(row.region) : 'jernhode'),
        isPreview: false,
        region: String(row.region || ''),
        regionName: String(row.region_name || '')
      };
    }

    async function fetchApiHeads() {
      try {
        const response = await fetch(apiBase() + '/heads?limit=1000', { cache: 'no-store' });
        if (!response.ok) return null;
        const data = await response.json();
        if (!data || !Array.isArray(data.heads)) return null;
        const points = data.heads
          .map(apiHeadToModel)
          .filter(head => head.id && head.latitude !== null && head.longitude !== null);
        if (!points.length) return null;
        return { points, published: data.total || points.length, totalTarget: 107 };
      } catch {
        return null;
      }
    }

    let apiHeadsInFlight = false;
    async function refreshHeadsFromApi() {
      if (apiHeadsInFlight) return;
      apiHeadsInFlight = true;
      try {
        const data = await fetchApiHeads();
        if (!data) return;
        writeApiHeadsCache(data);
        const preview = verifiedHeads.filter(head => headCollection(head) === 'hidden_head');
        const merged = data.points.concat(preview);
        const previousKey = verifiedHeads.map(head => head.id).join(',');
        const nextKey = merged.map(head => head.id).join(',');
        if (nextKey === previousKey) return;
        verifiedHeads = merged;
        state.verifiedMeta = { published: data.published, totalTarget: data.totalTarget };
        drawVerifiedHeads(false);
        syncVerifiedCount();
        refreshHeadCatalog();
      } finally {
        apiHeadsInFlight = false;
      }
    }

    async function loadVerifiedHeads() {
      const bundled = await fetchVerifiedHeadsData();
      // Sin JSON empaquetado (o inaccesible) se usa la última caché de /api/heads.
      const source = bundled || readApiHeadsCache();
      if (!source) return false;
      // Modelo normalizado: colección con fallback y foto opcional.
      const jernhoder = source.points
        .map(normalizeHead)
        .filter(head => head.id && head.latitude !== null && head.longitude !== null);
      verifiedHeads = jernhoder;
      // El preview es aditivo y nunca toca los contadores de Jernhoder.
      if (previewModeEnabled()) {
        const preview = await fetchPreviewHeadsData();
        if (preview) {
          const extra = preview.points
            .map(normalizeHead)
            .filter(head => head.id && head.latitude !== null && head.longitude !== null
              && head.collection === 'hidden_head');
          if (extra.length) verifiedHeads = jernhoder.concat(extra);
        }
      }
      state.verifiedMeta = {
        published: source.published || jernhoder.length,
        totalTarget: source.totalTarget || 107
      };
      // Hidden heads sólo existen con el preview activo: un guardado de una
      // sesión de prueba no puede dejar el mapa vacío en la app normal.
      if (state.mapCollection === 'hidden_head' && !previewModeEnabled()) state.mapCollection = 'Alle';
      // Primera visita (o aviso de esculturas nuevas): nunca rompe el arranque.
      // Sólo los Jernhoder publicados cuentan para el aviso «Nytt jernhode».
      registerVerifiedHeads(jernhoder);
      drawVerifiedHeads(false);
      syncVerifiedCount();
      refreshHeadCatalog();
      return true;
    }

    function headPopupHtml(head) {
      // Distancia real a pie hasta este punto, sólo con la sesión de GPS activa.
      const last = mapGpsLastFix;
      const meters = last && (mapGpsActive || state.gpsActive)
        ? haversineMeters(last.lat, last.lng, head.latitude, head.longitude)
        : null;
      const hidden = headCollection(head) === 'hidden_head';
      const found = isHeadFound(head);
      const coords = headCoordinates(head);
      // v17d: tarjeta anclada al pin, compacta y sin huecos. Cabecera en dos
      // columnas (miniatura 52 px + título/meta), control «Mer info» arriba a la
      // derecha y una fila de dos acciones iguales al pie.
      const distance = formatDistanceMeters(meters);
      const zoneText = escapeHtml(head.zone);
      const meta = `${zoneText}${distance ? `<span class="head-popup-distance tabular"> · ${escapeHtml(distance)}</span>` : ''}`;
      const directions = `<a class="btn btn-secondary popup-directions" href="${directionsUrl(head.latitude, head.longitude)}" target="_blank" rel="noopener noreferrer">${t('directions')}</a>`;
      const primary = hidden
        ? ''
        : found
          ? `<button class="btn btn-primary popup-primary" type="button" data-share-head="${escapeHtml(head.id)}">${t('shareFromHead')}</button>`
          : `<button class="btn btn-primary popup-primary" type="button" data-hike-head="${escapeHtml(head.id)}">${t('letHer')}</button>`;
      // F18: una pieza ya encontrada también puede volver a buscarse; así «Let
      // her» tiene un objetivo explícito también en esa ficha.
      const foundHike = found && !hidden
        ? `<button class="btn popup-hike-secondary" type="button" data-hike-head="${escapeHtml(head.id)}">${t('letHer')}</button>`
        : '';
      const actionsClass = found && !hidden ? 'head-popup-actions has-found-actions' : 'head-popup-actions';
      return `<div class="head-popup-card" data-head-id="${escapeHtml(head.id)}" data-collection="${hidden ? 'hidden_head' : 'jernhode'}">
        <div class="head-popup-head">
          <div class="head-popup-thumb">${headPhotoHtml(head, 52)}</div>
          <div class="head-popup-body">
            ${hidden ? '<span class="head-popup-kicker">Hidden head</span>' : ''}
            <b class="head-popup-name">${escapeHtml(head.name)}</b>
            <p class="head-popup-meta tabular"><span class="head-popup-zone">${zoneText}</span>${distance ? `<span class="head-popup-distance tabular"> · ${escapeHtml(distance)}</span>` : ''}</p>
            ${coords ? `<p class="head-popup-coords tabular">${coords}</p>` : ''}
          </div>
          <button class="head-popup-info" type="button" data-head-info="${escapeHtml(head.id)}" aria-label="${t('infoTitle')}" title="${t('infoTitle')}">${icons.info}</button>
        </div>
        <div class="${actionsClass}">
          ${primary}
          ${foundHike}
          ${directions}
        </div>
      </div>`;
    }

    // Search area for heads that are not found yet: deterministic offset of
    // 18-25 m from the real point, inside an organic 45-55 m outline.
    function headSearchCenter(head) {
      const id = String(head.id);
      let hash = 0;
      for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
      const angle = ((hash % 360) * Math.PI) / 180;
      const distance = 18 + (hash % 8);
      const metersPerDegLat = 111320;
      const metersPerDegLng = metersPerDegLat * Math.cos((head.latitude * Math.PI) / 180);
      return {
        lat: head.latitude + (distance * Math.cos(angle)) / metersPerDegLat,
        lng: head.longitude + (distance * Math.sin(angle)) / metersPerDegLng
      };
    }

    // Colecciones: óxido para Jernhoder, pizarra para Hidden heads y musgo
    // para lo ya encontrado. Los hex no cambian (ver docs/compliance-checklist.md).
    const SEARCH_ZONE_ACCENT = {
      jernhode: '#B85A3A',
      hidden_head: '#3B6E7C',
      found: '#5C7A67'
    };
    const HEAD_HALO = '#F5F3ED';

    // LOD de dos niveles: por debajo del corte el mapa dibuja glifos de tamaño
    // fijo en px CSS (todo el municipio se lee sin manchas gigantes); a partir
    // del corte, el área de búsqueda orgánica en metros.
    const LOD_BLOB_MIN_ZOOM = 15;
    const GLYPH_RADIUS = 8;        // 16 px de diámetro
    const GLYPH_RADIUS_FOUND = 6.5; // 13 px: lo encontrado manda y ocupa menos
    // Mancha cercana translúcida, dentro de la banda 0.16-0.20; trazo del mismo
    // color con opacidad muy baja (nunca un bolígrafo).
    const BLOB_FILL_OPACITY = 0.18;
    const BLOB_STROKE_OPACITY = 0.35;

    function mapStyleLabel() {
      return state.mapStyle === 'topograatone' ? t('map.grayscale') : t('map.topographic');
    }

    function headAccent(head, found) {
      if (found) return SEARCH_ZONE_ACCENT.found;
      return headCollection(head) === 'hidden_head' ? SEARCH_ZONE_ACCENT.hidden_head : SEARCH_ZONE_ACCENT.jernhode;
    }

    // Trazo fino por tramo de zoom: gana nitidez de cerca sin volverse opaco.
    function searchZoneWeight(zoom) {
      if (zoom >= 16) return 1.8;
      if (zoom >= 14) return 1.5;
      return 1.2;
    }

    // Sembrado determinista a partir del id: el mismo hode dibuja siempre el
    // mismo contorno, también al redibujar en cada zoomend.
    function zoneSeed(head) {
      const id = String(head.id);
      let hash = 2166136261;
      for (let i = 0; i < id.length; i++) hash = Math.imul(hash ^ id.charCodeAt(i), 16777619);
      return hash >>> 0;
    }

    function zoneRandom(seed) {
      let value = seed >>> 0 || 1;
      return () => {
        value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
        return value / 4294967296;
      };
    }

    // Contorno orgánico: el radio se muestrea como una curva continua en 56
    // puntos (sin jitter por vértice) con dos armónicos suaves y fase
    // determinista por id. Radio base 50 m (curva ~44-56 m): se lee redondeado,
    // nunca un polígono de lados rectos. El centro es el área de búsqueda
    // desplazada, nunca el punto real del hode.
    function searchZoneOutline(head) {
      const center = headSearchCenter(head);
      const seed = zoneSeed(head);
      const random = zoneRandom(seed);
      const count = 56;
      const baseRadius = 50;
      const phase1 = random() * Math.PI * 2;
      const phase2 = random() * Math.PI * 2;
      const metersPerDegLat = 111320;
      const metersPerDegLng = metersPerDegLat * Math.cos((center.lat * Math.PI) / 180);
      const points = [];
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const shape = 1
          + 0.075 * Math.sin(2 * angle + phase1)
          + 0.035 * Math.sin(3 * angle + phase2);
        const radius = baseRadius * shape;
        points.push([
          center.lat + (radius * Math.cos(angle)) / metersPerDegLat,
          center.lng + (radius * Math.sin(angle)) / metersPerDegLng
        ]);
      }
      return points;
    }

    // Mancha orgánica (zoom >= 15): misma curva de 56 puntos y mismo centro
    // desplazado 18-25 m; sin stroke duro, sin núcleo ni degradado. Es el
    // fondo del glifo: no recibe toques para no duplicar el popup.
    function searchZoneBlob(head, found, focusClass = '') {
      const color = headAccent(head, found);
      return L.polygon(searchZoneOutline(head), {
        color,
        opacity: BLOB_STROKE_OPACITY,
        fillColor: color,
        fillOpacity: BLOB_FILL_OPACITY,
        weight: searchZoneWeight(leafletMap ? leafletMap.getZoom() : LOD_BLOB_MIN_ZOOM),
        dashArray: null,
        // Sin simplificar: con smoothFactor 1 Leaflet colapsa la curva a ~10
        // puntos por zoom y el contorno vuelve a verse facetado.
        smoothFactor: 0,
        lineJoin: 'round',
        lineCap: 'round',
        interactive: false,
        className: `search-zone-blob${found ? ' is-found' : ''}${headCollection(head) === 'hidden_head' ? ' is-hidden-head' : ''}${focusClass}`
      });
    }

    // Glifo (zoom < 15): tamaño fijo en px CSS con halo de papel. La forma
    // distingue estados y colecciones sin depender del color:
    //   Jernhoder sin encontrar -> disco macizo óxido.
    //   Hidden head (preview)   -> anillo hueco pizarra (interior papel).
    //   Encontrada              -> disco macizo musgo, más pequeño.
    function searchGlyph(head, found, focusClass = '') {
      const hidden = headCollection(head) === 'hidden_head';
      const color = headAccent(head, found);
      const ring = hidden && !found;
      return L.circleMarker([head.latitude, head.longitude], {
        radius: found ? GLYPH_RADIUS_FOUND : GLYPH_RADIUS,
        color: ring ? color : HEAD_HALO,
        weight: ring ? 2.6 : (found ? 1.6 : 1.8),
        fillColor: ring ? HEAD_HALO : color,
        fillOpacity: 1,
        interactive: true,
        className: `search-zone-glyph${found ? ' is-found' : ''}${hidden ? ' is-hidden-head' : ''}${focusClass}`
      });
    }

    function headMarkerLabel(head) {
      const kind = headCollection(head) === 'hidden_head' ? 'Hidden head' : 'Jernhode';
      const status = isHeadFound(head) ? 'Funnet' : 'Ikke funnet';
      return `${kind}: ${head.name}, ${head.zone}. ${status}.`;
    }

    // Los trazos del mapa son SVG: se anuncian y responden a Enter/Espacio.
    // tabindex="-1" los deja fuera del orden de tabulación (103 puntos serían
    // una trampa de teclado); la lista de Min samling es la ruta completa.
    function bindHeadAccessibility(marker, head) {
      const node = marker && typeof marker.getElement === 'function' ? marker.getElement() : null;
      if (!node || !node.setAttribute) return;
      node.setAttribute('role', 'button');
      node.setAttribute('aria-label', headMarkerLabel(head));
      node.setAttribute('tabindex', '-1');
      node.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          marker.openPopup();
        }
      });
    }

    function drawVerifiedHeads(fit = true) {
      if (!leafletMap || !window.L) return;
      // F18: un redibujado (filtros, cambio de LOD, GPS, sincronización) no debe
      // cerrar la ficha abierta: se recuerda su cabeza y se reabre al terminar.
      let openPopupId = null;
      headMarkers.forEach((marker, id) => {
        if (marker && typeof marker.isPopupOpen === 'function' && marker.isPopupOpen()) openPopupId = id;
      });
      if (!headLayer) headLayer = L.layerGroup().addTo(leafletMap);
      headLayer.clearLayers();
      headMarkers.clear();
      const bounds = [];
      // Cerca: la mancha orgánica da el área de búsqueda y el glifo se dibuja
      // encima (legible y clicable). Lejos: sólo el glifo de tamaño fijo.
      const near = leafletMap.getZoom() >= LOD_BLOB_MIN_ZOOM;
      // Lo encontrado se dibuja al final: con glifos solapados manda el hallazgo.
      const focusActive = hasActiveFocus();
      const heads = visibleHeads()
        .slice()
        .sort((a, b) => Number(isHeadFound(a)) - Number(isHeadFound(b)));
      heads.forEach(head => {
        bounds.push([head.latitude, head.longitude]);
        const id = String(head.id);
        const found = isHeadFound(head);
        // F9: modo highlight. Las que coinciden mandan (zIndex alto y borde);
        // el resto queda atenuado pero sigue siendo clicable.
        const matches = !focusActive || headFocusMatch(head);
        const focusClass = focusActive ? (matches ? ' is-highlighted' : ' is-dimmed') : '';
        if (near) {
          const blob = searchZoneBlob(head, found, focusClass);
          if (newlyAddedHeadIds.has(id)) {
            blob.options.className = `${blob.options.className || ''} is-newly-added`.trim();
          }
          // Primero la mancha; el glifo va después y recibe el popup/aria.
          blob.addTo(headLayer);
        }
        const marker = searchGlyph(head, found, focusClass);
        // Si el marcador acaba de aparecer, conserva el pulso aunque se redibuje.
        if (newlyAddedHeadIds.has(id)) {
          marker.options.className = `${marker.options.className || ''} is-newly-added`.trim();
        }
        // v17c: tarjeta compacta anclada al pin. El autoPan deja hueco para el
        // chrome superior (píldoras) y la ficha mide menos que el 45 % del
        // viewport; con la hoja retirada el mapa libre supera el 55 %.
        marker.bindPopup(headPopupHtml(head), {
          autoPanPaddingTopLeft: [16, 72],
          autoPanPaddingBottomRight: [16, 24],
          maxWidth: 300,
          className: 'head-popup'
        }).addTo(headLayer);
        if (typeof marker.setZIndexOffset === 'function') {
          marker.setZIndexOffset(focusActive ? (matches ? 1000 : -1000) : 0);
        }
        bindHeadAccessibility(marker, head);
        headMarkers.set(id, marker);
      });
      if (fit && bounds.length) {
        leafletMap.fitBounds(L.latLngBounds(bounds), { padding: [26, 26] });
      }
      if (openPopupId) {
        const reopen = headMarkers.get(openPopupId);
        if (reopen && typeof reopen.openPopup === 'function') {
          requestAnimationFrame(() => { try { reopen.openPopup(); } catch {} });
        }
      }
      // La fila «Nærmeste» sigue al filtro activo (zona + colección).
      syncSheetNearest();
    }

    function syncVerifiedCount() {
      const meta = state.verifiedMeta;
      const total = meta ? meta.totalTarget : state.totalHeads;
      // El texto vive en su propio span: el broche SVG del contador no se borra.
      const label = document.getElementById('verified-count-value') || document.getElementById('verified-count');
      // Samme teller som badgen i Samling: hoder brukeren har funnet, ikke
      // antall verifiserte punkter som er publisert.
      if (label) label.textContent = `${state.foundCount} / ${total}`;
    }

    // ---------- «Nytt jernhode»: detección de esculturas nuevas ----------
    // Sólo se guardan IDs (array). Si el JSON publicado crece entre visitas, la
    // tarjeta lo avisa una vez; nada se marca como visto hasta que el usuario
    // actúa sobre la tarjeta (ver o cerrar).
    const KNOWN_HEADS_KEY = 'jernhoder_known_heads_v1';
    const KNOWN_HEADS_CHECKED_AT_KEY = 'jernhoder_known_heads_checked_at';
    const NEW_HEADS_RECHECK_MS = 5 * 60 * 1000;

    let knownHeadIds = [];
    let pendingNewHeads = [];
    let newHeadCardDismissed = false;
    let lastHeadsCheckAt = 0;
    let headsRechecking = false;
    let newHeadPulseTimer = null;
    const newlyAddedHeadIds = new Set();

    function headIds(points) {
      return points
        .map(head => (head && head.id != null ? String(head.id) : ''))
        .filter(id => id !== '');
    }

    // null = primera visita (o lista corrupta): no se avisa, se aprende en silencio.
    function readKnownHeadIds() {
      try {
        const raw = localStorage.getItem(KNOWN_HEADS_KEY);
        if (raw == null) return null;
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return null;
        return parsed.filter(id => typeof id === 'string');
      } catch {
        return null;
      }
    }

    function saveKnownHeadIds(ids) {
      knownHeadIds = ids.slice();
      try {
        localStorage.setItem(KNOWN_HEADS_KEY, JSON.stringify(knownHeadIds));
      } catch {}
      markHeadsChecked();
    }

    // Marca temporal del último chequeo: se usa para no repetir la descarga antes
    // de 5 minutos al volver a primer plano. Vive también en localStorage para
    // que una recarga no dispare otra descarga inmediata.
    function markHeadsChecked() {
      lastHeadsCheckAt = Date.now();
      try {
        localStorage.setItem(KNOWN_HEADS_CHECKED_AT_KEY, String(lastHeadsCheckAt));
      } catch {}
    }

    function headsCheckIsDue() {
      if (headsRechecking) return false;
      if (lastHeadsCheckAt) return Date.now() - lastHeadsCheckAt > NEW_HEADS_RECHECK_MS;
      try {
        const stored = Number(localStorage.getItem(KNOWN_HEADS_CHECKED_AT_KEY)) || 0;
        return Date.now() - stored > NEW_HEADS_RECHECK_MS;
      } catch {
        return true;
      }
    }

    // Se llama con cada lectura del JSON (arranque y re-chequeo). Primera visita:
    // guarda los IDs en silencio. Si hay nuevos: los deja en memoria (sin marcar
    // como vistos) y pinta la tarjeta. Un localStorage roto no rompe el arranque.
    function registerVerifiedHeads(points) {
      try {
        const ids = headIds(points);
        const known = readKnownHeadIds();
        if (!known) {
          saveKnownHeadIds(ids);
          return;
        }
        knownHeadIds = known;
        const knownSet = new Set(known);
        const fresh = points.filter(head => !knownSet.has(String(head.id)));
        markHeadsChecked();
        if (fresh.length) {
          pendingNewHeads = fresh;
          newHeadCardDismissed = false;
          syncNewHeadCard();
          return;
        }
        // Sin novedades: se podan los IDs retirados y se actualiza la marca.
        knownHeadIds = ids;
        try {
          localStorage.setItem(KNOWN_HEADS_KEY, JSON.stringify(ids));
        } catch {}
      } catch {}
    }

    // Al volver a primer plano, con más de 5 min desde el último chequeo, se
    // vuelve a leer el JSON sin recargar la app. Si aparecieron esculturas, la
    // tarjeta se pinta sobre el mapa y los puntos nuevos entran en caliente.
    async function recheckNewHeads() {
      if (headsRechecking) return;
      headsRechecking = true;
      try {
        const data = await fetchVerifiedHeadsData();
        if (!data) return;
        // Los Hidden heads del preview no se pierden al re-chequear ni entran
        // en la clave de «vistos»: se conservan tal cual estaban.
        const previewHeads = verifiedHeads.filter(head => headCollection(head) === 'hidden_head');
        const jernhoder = data.points
          .map(normalizeHead)
          .filter(head => head.id && head.latitude !== null && head.longitude !== null);
        const previousKey = headIds(verifiedHeads.filter(head => headCollection(head) !== 'hidden_head')).join(',');
        const nextKey = headIds(jernhoder).join(',');
        registerVerifiedHeads(data.points);
        if (nextKey !== previousKey) {
          verifiedHeads = jernhoder.concat(previewHeads);
          state.verifiedMeta = {
            published: data.published || jernhoder.length,
            totalTarget: data.totalTarget || state.totalHeads
          };
          drawVerifiedHeads(false);
          syncVerifiedCount();
          refreshHeadCatalog();
        }
      } catch {
      } finally {
        headsRechecking = false;
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      if (!headsCheckIsDue()) return;
      recheckNewHeads();
    });

    function newHeadCardHtml() {
      const list = pendingNewHeads;
      const single = list.length === 1;
      const completed = state.foundCount >= state.totalHeads;
      const title = single ? 'Nytt jernhode i samlingen' : 'Nye jernhoder i samlingen';
      let body = '';
      if (single) {
        const head = list[0];
        const name = escapeHtml(head.name);
        const zone = head.zone ? ` · ${escapeHtml(head.zone)}` : '';
        // Quien ya tenía el 100 % ve el aviso como una ampliación de la colección.
        body = completed
          ? `<p class="new-head-card-text">Samlingen er utvidet — et nytt jernhode har dukket opp</p>
            <p class="new-head-card-meta">${name}${zone}</p>`
          : `<p class="new-head-card-meta">${name}${zone}</p>`;
      } else {
        body = `<p class="new-head-card-text">${list.length} nye skulpturer lagt til siden sist</p>`;
      }
      return `
        <span class="new-head-card-label">Nytt i samlingen</span>
        <b class="new-head-card-title">${title}</b>
        ${body}
        <div class="new-head-card-actions">
          <button class="btn btn-primary" type="button" id="new-head-open">${t('map.showOnMap')}</button>
        </div>`;
    }

    // La tarjeta vive sólo en la pantalla del mapa. Si el aviso llega en otra
    // pantalla se queda en memoria y aparece al abrir «Kart», sin recargar.
    function syncNewHeadCard() {
      const stage = document.querySelector('.map-screen .map-stage');
      const existing = document.getElementById('new-head-card');
      if (existing) existing.remove();
      if (!stage || !pendingNewHeads.length || newHeadCardDismissed) return;
      const card = document.createElement('section');
      card.className = 'new-head-card';
      card.id = 'new-head-card';
      card.setAttribute('role', 'status');
      card.setAttribute('aria-live', 'polite');
      card.innerHTML = `
        <button class="new-head-card-close" type="button" id="new-head-close" aria-label="${t('infoClose')}" title="${t('infoClose')}">×</button>
        ${newHeadCardHtml()}`;
      stage.appendChild(card);
      attachNewHeadSwipe(card);
    }

    // Swipe del aviso: hacia abajo o hacia el lado. El umbral es el 32 % de la
    // dimensión con un mínimo de 48 px; la × sigue siendo la vía accesible.
    function attachNewHeadSwipe(card) {
      const MIN_CLOSE = 48;
      const RATIO = 0.32;
      let active = false;
      let startX = 0;
      let startY = 0;
      let lastX = 0;
      let lastY = 0;
      let lastT = 0;
      let velocityX = 0;
      let velocityY = 0;
      let pointerId = null;
      let hapticFired = false;

      function metrics(dx, dy) {
        const vertical = Math.abs(dy) >= Math.abs(dx);
        const height = card.offsetHeight || 120;
        const width = card.offsetWidth || 320;
        const limit = Math.max(MIN_CLOSE, (vertical ? height : width) * RATIO);
        const distance = vertical ? Math.max(0, dy) : Math.abs(dx);
        return { vertical, limit, distance, height, width };
      }

      card.addEventListener('pointerdown', event => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        if (event.target.closest('button, a, input, textarea, select')) return;
        active = true;
        pointerId = event.pointerId;
        startX = lastX = event.clientX;
        startY = lastY = event.clientY;
        lastT = event.timeStamp;
        velocityX = velocityY = 0;
        hapticFired = false;
        try { card.setPointerCapture(event.pointerId); } catch {}
        card.style.animation = 'none';
        card.style.transition = 'none';
        card.classList.add('is-swiping');
      });

      card.addEventListener('pointermove', event => {
        if (!active || event.pointerId !== pointerId) return;
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;
        const dt = Math.max(1, event.timeStamp - lastT);
        velocityX = (event.clientX - lastX) / dt;
        velocityY = (event.clientY - lastY) / dt;
        lastX = event.clientX;
        lastY = event.clientY;
        lastT = event.timeStamp;

        const { vertical, limit, distance } = metrics(dx, dy);
        // Un tirón hacia arriba no cierra: apenas se resiste.
        const offsetY = vertical ? (dy < 0 ? dy * 0.25 : dy) : 0;
        const offsetX = vertical ? 0 : dx;
        const armed = distance >= limit;
        if (armed && !hapticFired) {
          // Un único pulso por gesto, también si el dedo cruza dos veces.
          hapticFired = true;
          triggerHaptic(12);
        }
        card.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0) scale(${armed ? 0.98 : 1})`;
        card.style.opacity = armed ? '0.92' : '1';
      });

      const end = event => {
        if (!active || event.pointerId !== pointerId) return;
        active = false;
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;
        const { vertical, limit, distance, height, width } = metrics(dx, dy);
        const reduced = prefersReducedMotion();
        const speed = vertical ? Math.max(0, velocityY) : Math.abs(velocityX);
        // Cierre por umbral (>= 48 px) o por velocidad clara una vez superado
        // el mínimo; un roce corto nunca cierra el aviso.
        const shouldClose = distance >= limit || (distance >= MIN_CLOSE && speed >= 0.8);

        if (shouldClose) {
          if (!reduced) {
            const outX = vertical ? dx : (dx < 0 ? -1 : 1) * (width + 48);
            const outY = vertical ? height + 48 : dy;
            card.style.transition = 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms var(--ease-out)';
            card.style.transform = `translate3d(${outX}px, ${outY}px, 0) scale(0.98)`;
            card.style.opacity = '0';
          }
          setTimeout(() => dismissNewHeadCard(), reduced ? 0 : 220);
          return;
        }

        // No llegó: retorno suave y estado visual original.
        card.classList.remove('is-swiping');
        if (!reduced) {
          card.style.transition = 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms var(--ease-out)';
        } else {
          card.style.transition = 'none';
        }
        card.style.transform = 'translate3d(0, 0, 0) scale(1)';
        card.style.opacity = '1';
        setTimeout(() => {
          card.style.transition = '';
          card.style.transform = '';
          card.style.opacity = '';
        }, reduced ? 0 : 260);
      };

      card.addEventListener('pointerup', end);
      card.addEventListener('pointercancel', end);
    }

    // Cierra la tarjeta y marca como vistos los IDs publicados ahora mismo: no
    // vuelve a aparecer en esta sesión ni en la siguiente (misma clave guardada).
    function dismissNewHeadCard() {
      newHeadCardDismissed = true;
      pendingNewHeads = [];
      clearTimeout(newHeadPulseTimer);
      // Sólo los Jernhoder publicados cuentan como «vistos»: el preview de
      // Hidden heads nunca escribe en jernhoder_known_heads_v1.
      saveKnownHeadIds(headIds(verifiedHeads.filter(head => headCollection(head) !== 'hidden_head')));
      const card = document.getElementById('new-head-card');
      if (!card) return;
      const hadFocus = card.contains(document.activeElement);
      card.remove();
      if (!hadFocus) return;
      // El foco no puede quedar en un nodo borrado: pasa a la navegación activa.
      const fallback = document.querySelector('.tab-item.active') || document.getElementById('app-viewport');
      if (fallback && typeof fallback.focus === 'function') {
        try {
          fallback.focus({ preventScroll: true });
        } catch {}
      }
    }

    function openPendingHeadOnMap() {
      const head = pendingNewHeads[0];
      if (!head) return dismissNewHeadCard();
      const onMap = state.screen === 'kart';
      dismissNewHeadCard();
      if (onMap) {
        focusHeadOnMap(head);
        return;
      }
      navigate('kart', 'push');
      requestAnimationFrame(() => requestAnimationFrame(() => focusHeadOnMap(head)));
    }

    // Tocar una pieza nunca expulsa de la app: pestaña Kart, centro en la pieza
    // (zoom 15-16 de focusHeadOnMap) y su ficha abierta. Google Maps queda sólo
    // como «Veibeskrivelse» secundario dentro de la ficha.
    function openHeadOnMap(head, options) {
      if (!head) return false;
      state.selectedHead = {
        id: head.id,
        name: head.name,
        zone: head.zone,
        lat: head.latitude,
        lng: head.longitude
      };
      hideMapNearBanner();
      if (leafletMap && state.screen === 'kart') {
        focusHeadOnMap(head, options);
        return true;
      }
      navigate('kart', 'push');
      // F15: espera a que el mapa exista y sea visible antes de volar.
      let tries = 0;
      const go = () => {
        if (leafletMap && state.screen === 'kart') { focusHeadOnMap(head, options); return; }
        if (tries++ < 40) setTimeout(go, 80);
      };
      requestAnimationFrame(() => setTimeout(go, 60));
      return true;
    }

    // v16: «Let her» es la acción principal de la ficha y NO navega a Underveis:
    // centra el mapa en el área de búsqueda de esa pieza (18-25 m del punto real),
    // a zoom de detalle, cierra la ficha y deja la app lista para el bucle de
    // hallazgo (GPS + barra de proximidad + revelación).
    function startHeadSearch(head) {
      if (!head) return false;
      state.selectedHead = {
        id: head.id,
        name: head.name,
        zone: head.zone,
        lat: head.latitude,
        lng: head.longitude
      };
      // v17c: «Let her» es lo que abre el modo búsqueda. Sólo entonces el mapa
      // puede invitar a validar el hallazgo con el panel de proximidad.
      mapSearchActive = true;
      hideMapNearBanner();
      if (leafletMap) {
        try { leafletMap.closePopup(); } catch {}
        setSearchChrome(true);
        const center = headSearchCenter(head);
        const target = [center.lat, center.lng];
        if (prefersReducedMotion()) leafletMap.setView(target, 17, { animate: false });
        else leafletMap.flyTo(target, 17, { duration: 0.9 });
      }
      // Si ya hay un fix, el panel aparece sin esperar al siguiente watch: el
      // gesto acaba de crear la búsqueda. Con GPS apagado, la píldora y «Min
      // posisjon» vuelven a estar disponibles.
      requestAnimationFrame(showSearchProximity);
      AppStorage.save();
      return true;
    }

    // «Vis på kartet»: vuelo suave (~1 s), ficha abierta y pulso en el marcador.
    function focusHeadOnMap(head, options) {
      if (!leafletMap || !head) return;
      const requestedZoom = options && Number(options.zoom) > 0 ? Number(options.zoom) : null;
      // v17b: la ficha manda, pero el mapa sigue siendo protagonista. La hoja
      // se pliega (nunca expandida) antes de volar, para que el autoPan mida la
      // altura final y el pin aterrice en la mitad superior.
      if (state.sheetMode !== 'compact') {
        applySheetMode('compact', { immediate: true });
        try { leafletMap.invalidateSize({ animate: false, pan: false }); } catch {}
      }
      // El filtro por zona puede haber dejado el marcador fuera del mapa.
      if (state.mapZone && state.mapZone !== 'Alle' && head.zone !== state.mapZone) {
        state.mapZone = 'Alle';
        document.querySelectorAll('[data-map-zone]').forEach(button => {
          button.classList.toggle('active', button.dataset.mapZone === 'Alle');
        });
        drawVerifiedHeads(false);
      }
      // El límite de distancia puede esconder justo la pieza que el usuario ha
      // pedido ver: se vuelve a «Alle» y se redibuja, sin esconder su punto.
      if (!headWithinMaxKm(head)) {
        state.maxKm = null;
        drawVerifiedHeads(false);
      }
      const target = [head.latitude, head.longitude];
      const zoom = requestedZoom || Math.max(leafletMap.getZoom(), 16);
      const openHead = () => {
        const marker = headMarkers.get(String(head.id));
        if (marker && typeof marker.openPopup === 'function') marker.openPopup();
        pulseNewHeadMarker(head.id);
      };
      // La ficha se abre al terminar el movimiento: abrirla antes aborta la
      // transición de zoom (y el mapa se queda a medio camino).
      let opened = false;
      const finish = () => {
        if (opened) return;
        opened = true;
        leafletMap.off('moveend', finish);
        openHead();
      };
      leafletMap.once('moveend', finish);
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) leafletMap.setView(target, zoom, { animate: false });
      else leafletMap.flyTo(target, zoom, { duration: 1 });
      // Red de seguridad: si el mapa no emite moveend, la ficha se abre igual.
      setTimeout(finish, 1600);
    }

    // Clase temporal en el path del marcador (2,6 s). El CSS la desactiva con
    // prefers-reduced-motion y el halo desaparece solo al retirar la clase.
    function pulseNewHeadMarker(headId) {
      const id = String(headId);
      newlyAddedHeadIds.add(id);
      const marker = headMarkers.get(id);
      const path = marker && typeof marker.getElement === 'function' ? marker.getElement() : null;
      if (path && path.classList) path.classList.add('is-newly-added');
      clearTimeout(newHeadPulseTimer);
      newHeadPulseTimer = setTimeout(() => {
        // Un redibujado del mapa (zoom) crea un path nuevo: se limpian ambos.
        newlyAddedHeadIds.delete(id);
        const current = headMarkers.get(id);
        const currentPath = current && typeof current.getElement === 'function' ? current.getElement() : null;
        [path, currentPath].forEach(node => {
          if (node && node.classList) node.classList.remove('is-newly-added');
        });
      }, 2600);
    }

    // Encuadre inicial: el usuario, no el municipio. Zoom 13,5 sobre el último
    // fix si la sesión GPS ya está activa; si no, sobre la posición actual sólo
    // cuando el permiso ya está concedido (arrancar nunca abre el prompt); y si
    // no hay ninguna de las dos, el centro de Flekkefjord. El antiguo fitBounds
    // al conjunto de anclas (Hidra/Andabeløy/Brufjell) deja de ser el contrato.
    const MAP_INITIAL_ZOOM = 13.5; // zoomSnap 0.25: el 13,5 es exacto
    const MAP_FALLBACK_CENTER = [58.297, 6.660];
    const MAP_GRANTED_TIMEOUT = 4000;

    // Posición sólo con permiso ya concedido: consultar el permiso no abre el
    // prompt. La carrera con el reloj evita que el primer pintado espere.
    function requestGrantedPosition() {
      let granted;
      try {
        granted = !navigator.permissions || typeof navigator.permissions.query !== 'function'
          ? Promise.resolve(false)
          : navigator.permissions.query({ name: 'geolocation' })
            .then(status => Boolean(status && status.state === 'granted'))
            .catch(() => false);
      } catch {
        granted = Promise.resolve(false);
      }
      const position = granted.then(ok => {
        if (!ok) return null;
        return new Promise(resolve => {
          try {
            navigator.geolocation.getCurrentPosition(
              fix => resolve(fix),
              () => resolve(null),
              { enableHighAccuracy: false, timeout: MAP_GRANTED_TIMEOUT, maximumAge: 60000 }
            );
          } catch {
            resolve(null);
          }
        });
      });
      const timeout = new Promise(resolve => setTimeout(() => resolve(null), MAP_GRANTED_TIMEOUT));
      return Promise.race([position, timeout]);
    }

    function centerInitialMapView() {
      if (!leafletMap || !window.L) return;
      const last = mapGpsLastFix;
      const atUser = Boolean(state.gpsActive && last);
      leafletMap.setView(
        atUser ? [last.lat, last.lng] : MAP_FALLBACK_CENTER,
        MAP_INITIAL_ZOOM,
        { animate: false }
      );
      if (atUser) return;
      // El centro puede llegar después del primer pintado: se re-centra con
      // animación sólo si el usuario no ha movido el mapa mientras tanto.
      mapPendingUserCenter = true;
      requestGrantedPosition().then(fix => {
        if (!fix) {
          mapPendingUserCenter = false;
          return;
        }
        centerMapOnUserFix(fix.coords.latitude, fix.coords.longitude);
      });
    }

    // Posición del usuario con el arranque todavía pendiente: se aplica una vez,
    // conserva el zoom 13,5 y nunca pisa un mapa que el usuario ya ha movido.
    function centerMapOnUserFix(lat, lng) {
      if (!mapPendingUserCenter) return;
      mapPendingUserCenter = false;
      if (!leafletMap || mapUserMoved) return;
      leafletMap.setView([lat, lng], MAP_INITIAL_ZOOM, { animate: true });
    }

    function mountLeaflet() {
      const box = document.getElementById('app-leaflet-map');
      if (!box || !window.L) return;
      if (leafletMap) {
        leafletMap.remove();
        leafletMap = null;
        headLayer = null;
      }
      leafletMap = L.map(box, { zoomControl: false, attributionControl: false, zoomSnap: 0.25 }).setView(MAP_FALLBACK_CENTER, MAP_INITIAL_ZOOM);
      mapUserMoved = false;
      mapPendingUserCenter = false;
      mapGpsMarker = null;
      mapGpsHalo = null;
      const gpsPill = document.getElementById('map-gps-status');
      const gpsBtn = document.getElementById('map-gps-btn');
      if (gpsPill) hideMapGpsStatus();
      if (gpsBtn) gpsBtn.disabled = false;
      L.tileLayer(
        `https://cache.kartverket.no/v1/wmts/1.0.0/${state.mapStyle}/default/webmercator/{z}/{y}/{x}.png`,
        { maxZoom: 18 }
      ).addTo(leafletMap);
      let pendingLodRedraw = false;
      leafletMap.on('zoomend', () => {
        if (state.screen !== 'kart') return;
        // Con una ficha abierta no se redibuja debajo: un zoomend tardío (flyTo
        // + autoPan) podía cerrar el popup recién abierto. Se aplaza al cierre.
        if (mapFichaOpen || (leafletMap && leafletMap._popup)) {
          pendingLodRedraw = true;
          return;
        }
        drawVerifiedHeads(false);
      });
      // v17c: abrir una ficha retira la hoja, la píldora, el banner y los
      // controles de posición, y deja la tarjeta sola sobre el pin. El tamaño
      // del mapa cambia: se re-mide y se recoloca antes de pintar.
      leafletMap.on('popupopen', () => {
        setFichaChrome(true);
        hideMapNearBanner();
        requestAnimationFrame(() => requestAnimationFrame(() => {
          if (!leafletMap) return;
          fitFichaViewport();
        }));
      });
      leafletMap.on('popupclose', () => {
        setFichaChrome(false);
        if (!mapSearchActive) hideMapNearBanner();
        if (pendingLodRedraw) {
          pendingLodRedraw = false;
          requestAnimationFrame(() => { if (leafletMap && state.screen === 'kart') drawVerifiedHeads(false); });
        }
        requestAnimationFrame(() => {
          if (!leafletMap) return;
          try { leafletMap.invalidateSize({ animate: false, pan: false }); } catch {}
        });
      });
      attachNearBannerGesture();
      drawVerifiedHeads(false);
      centerInitialMapView();
      // Sólo el movimiento del usuario cancela el re-centrado diferido; los
      // setView del propio arranque ocurren antes de este punto.
      leafletMap.on('dragstart', () => { mapUserMoved = true; refreshMapGpsButtonAria(); });
      leafletMap.on('zoomstart', () => { if (!mapProgrammaticMove) mapUserMoved = true; refreshMapGpsButtonAria(); });
      leafletMap.on('moveend', () => { mapProgrammaticMove = false; refreshMapGpsButtonAria(); });
      syncVerifiedCount();
      // GPS-økten er global: kommer man til kartet med GPS på fra Underveis,
      // startes kartets sporing med en gang, uten ny tillatelsesprompt.
      if (state.gpsActive && !mapGpsActive) startMapGps({ silent: true });
      if (mapGpsActive && mapGpsLastFix) {
        // Tegn punktet med en gang på siste kjente posisjon, uten å røre zoom.
        renderMapGpsFix(mapGpsLastFix.lat, mapGpsLastFix.lng, mapGpsLastFix.accuracy, false);
        syncMapGpsFromLastFix();
      }
      autoStartMapGps();
    }

    function rubberband(overshoot, dimension, constant = 0.55) {
      return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
    }

    function projectVelocity(pxPerSecond, deceleration = 0.998) {
      return (pxPerSecond / 1000) * deceleration / (1 - deceleration);
    }

    // Dos estados de la hoja: plegada (fila 1 selector + fila 2 más cercana) y
    // desplegada (zonas + descarga). La hoja vive en el flujo, así que al
    // plegarse el mapa gana altura real; el canvas se re-mide al terminar el snap.
    // v17d: tres estados. «peek» es la tira mínima que queda pegada a la barra de
    // pestañas mientras una ficha está abierta (mantiene el acceso a la hoja).
    const SHEET_MODES = ['peek', 'compact', 'expanded'];

    function sheetModeClass(mode) {
      if (mode === 'peek') return 'peek';
      return mode === 'compact' ? 'collapsed' : '';
    }

    // Fila 2 de la hoja, en una sola línea. Sin GPS: atajo breve para activarlo.
    function formatSheetDistance(meters) {
      return meters < 1000
        ? `${Math.round(meters)} m`
        : `${(meters / 1000).toFixed(1).replace('.', ',')} km`;
    }

    function sheetNearestHead() {
      const last = mapGpsLastFix;
      if (!mapGpsActive || !last) return null;
      const heads = visibleHeads();
      if (state.mapCollection === 'hidden_head') {
        // Hidden heads: sólo se abre su ficha en el mapa, nunca el radar.
        let best = null;
        heads.forEach(head => {
          if (typeof head.latitude !== 'number' || typeof head.longitude !== 'number') return;
          const meters = haversineMeters(last.lat, last.lng, head.latitude, head.longitude);
          if (!best || meters < best.meters) best = { head, meters };
        });
        return best;
      }
      return nearestVerifiedHead(last.lat, last.lng, heads.filter(head => !isHeadFound(head)));
    }

    function sheetNearestHtml() {
      if (!mapGpsActive) {
        return `<button class="nearest" type="button" id="sheet-gps-cta">${icons.pin}${t('map.turnOnGps')}</button>`;
      }
      const best = sheetNearestHead();
      if (!best) {
        return `<span class="nearest xs muted">${mapGpsLastFix ? t('map.allFound') : t('map.searchingGps')}</span>`;
      }
      return `<button class="nearest" type="button" data-sheet-nearest="${escapeHtml(best.head.id)}"><span class="xs muted">${t('map.nearest')}:</span><b>${escapeHtml(best.head.name)}</b><span class="tabular">· ${formatSheetDistance(best.meters)}</span></button>`;
    }

    function syncSheetNearest() {
      const box = document.getElementById('sheet-nearest');
      if (box) box.innerHTML = sheetNearestHtml();
    }

    // v17c: la leyenda deja de flotar sobre el mapa y vive en la hoja, en una
    // sola línea de 10-11 px sin caja. Se va con la hoja al abrir una ficha o
    // entrar en modo búsqueda. «Hidden heads» es una colección, nunca un test.
    function sheetLegendHtml() {
      return `<p class="sheet-legend" id="sheet-legend" aria-label="${t('map.legend')}">
        <span><i class="legend-dot is-found" aria-hidden="true"></i>${t('filter.found')}</span>
        <span class="legend-sep" aria-hidden="true">·</span>
        <span><i class="legend-dot is-missing" aria-hidden="true"></i>${t('filter.notFound')}</span>
        ${previewModeEnabled() ? `<span class="legend-sep" aria-hidden="true">·</span><span><i class="legend-ring" aria-hidden="true"></i>${t('filter.hiddenHeads')}</span>` : ''}
      </p>`;
    }

    // v17d: con una ficha abierta la hoja se colapsa a «peek» (tira mínima con
    // tirador, pegada a la barra de pestañas): no se pierde el acceso al mapa
    // offline ni a las utilidades de campo, pero el mapa respira. Al cerrar la
    // ficha vuelve a su estado compacto.
    function setFichaChrome(open) {
      const screen = document.querySelector('.map-screen');
      if (screen) screen.classList.toggle('is-ficha-open', open);
      mapFichaOpen = Boolean(open);
      if (open) {
        hideMapNearBanner();
        if (state.sheetMode !== 'peek') applySheetMode('peek', { immediate: true });
      } else if (state.sheetMode === 'peek') {
        applySheetMode('compact', { immediate: true });
      }
    }

    // v17e: en modo búsqueda la hoja NO desaparece: queda en «peek» para que el
    // tray siga accesible y el aviso de proximidad flote 8 px por encima.
    function setSearchChrome(active) {
      const screen = document.querySelector('.map-screen');
      if (screen) screen.classList.toggle('is-search-mode', active);
      if (active) {
        if (state.sheetMode !== 'peek') applySheetMode('peek', { immediate: true });
      } else if (state.sheetMode === 'peek' && !mapFichaOpen) {
        applySheetMode('compact', { immediate: true });
      }
    }

    function refreshOpenHeadPopup() {
      if (!leafletMap) return;
      try {
        if (leafletMap._popup && typeof leafletMap._popup.update === 'function') leafletMap._popup.update();
      } catch {}
    }

    // El autoPan de Leaflet no conoce el chrome que se acaba de ocultar. Se mide
    // con getBoundingClientRect y, si el popup se acerca a las píldoras de arriba
    // o el mapa libre baja del 55 %, se recoloca el pin dentro del padding.
    function fitFichaViewport() {
      if (!leafletMap) return;
      const mapBox = document.getElementById('app-leaflet-map');
      const popup = document.querySelector('.leaflet-popup.head-popup') || document.querySelector('.leaflet-popup');
      if (!mapBox || !popup) return;
      try { leafletMap.invalidateSize({ animate: false, pan: false }); } catch {}
      refreshOpenHeadPopup();
      const viewport = window.innerHeight || 844;
      const mapRect = mapBox.getBoundingClientRect();
      const popupRect = popup.getBoundingClientRect();
      const overlap = Math.max(0, Math.min(mapRect.bottom, popupRect.bottom) - Math.max(mapRect.top, popupRect.top));
      const free = Math.max(0, mapRect.height - overlap);
      const topLimit = 64; // altura de las píldoras flotantes + margen
      if (free < viewport * 0.55 || popupRect.top < mapRect.top + topLimit) {
        const source = leafletMap._popup && leafletMap._popup._source;
        const latlng = source && typeof source.getLatLng === 'function' ? source.getLatLng() : null;
        if (latlng) {
          const topPad = Math.round(Math.min(viewport * 0.42, popupRect.height + topLimit + 12));
          leafletMap.panInside(latlng, {
            paddingTopLeft: [16, topPad],
            paddingBottomRight: [16, 24],
            animate: false
          });
        }
      }
    }

    function resizeLeafletSoon() {
      if (!leafletMap) return;
      const tick = () => {
        if (!leafletMap) return;
        try { leafletMap.invalidateSize({ animate: false }); } catch {}
      };
      requestAnimationFrame(tick);
      setTimeout(tick, 120);
      setTimeout(tick, 280);
    }

    function applySheetMode(mode, options = {}) {
      if (SHEET_MODES.indexOf(mode) === -1) mode = 'compact';
      const previous = state.sheetMode;
      state.sheetMode = mode;
      const sheet = document.getElementById('draggable-sheet');
      if (sheet) {
        // v17b: al abrir una ficha la hoja se pliega sin animar; así el autoPan
        // de Leaflet mide la geometría final y el pin no se desplaza después.
        if (options.immediate && previous !== mode) sheet.classList.add('is-snap-instant');
        sheet.classList.toggle('collapsed', mode === 'compact');
        sheet.classList.toggle('peek', mode === 'peek');
        sheet.dataset.sheetMode = mode;
        const expanded = mode === 'expanded';
        ['sheet-toggle'].forEach(id => {
          const control = document.getElementById(id);
          if (!control) return;
          const label = expanded ? 'Skjul kartpanelet' : 'Vis kartpanelet';
          control.setAttribute('aria-expanded', String(expanded));
          control.setAttribute('aria-label', label);
          control.setAttribute('title', label);
        });
        if (options.immediate) {
          // Fuerza el reflujo con la transición apagada y la restaura en el
          // siguiente frame: el estado final ya está asentado.
          void sheet.offsetHeight;
          requestAnimationFrame(() => sheet.classList.remove('is-snap-instant'));
        }
      }
      resizeLeafletSoon();
      if (options.haptic && previous !== mode) triggerHaptic(12);
      // El estado de la hoja se queda plegado también al re-renderizar y al
      // volver a abrir la app: se guarda como preferencia de vista. «peek» es
      // transitorio (ficha abierta) y no se persiste.
      if (previous !== mode && mode !== 'peek') AppStorage.save();
      return previous !== mode;
    }

    function attachSheetGesture() {
      const sheet = document.getElementById('draggable-sheet');
      const handle = document.getElementById('sheet-handle');
      if (!sheet || !handle) return;

      const TRAVEL = 120;
      let startY = 0;
      let lastY = 0;
      let lastT = 0;
      let velocity = 0;
      let dragging = false;
      let startMode = 'expanded';

      // Límites elásticos: dentro del recorrido 1:1; fuera, delta * 0.25.
      function dragOffset(raw) {
        const index = Math.max(0, SHEET_MODES.indexOf(startMode));
        const up = index < SHEET_MODES.length - 1 ? TRAVEL : 0;
        const down = index > 0 ? TRAVEL : 0;
        if (raw < 0) {
          const distance = -raw;
          if (distance <= up) return raw;
          return -up - (distance - up) * 0.25;
        }
        if (raw <= down) return raw;
        return down + (raw - down) * 0.25;
      }

      handle.addEventListener('pointerdown', e => {
        dragging = true;
        startMode = state.sheetMode;
        try { handle.setPointerCapture(e.pointerId); } catch {}
        startY = lastY = e.clientY;
        lastT = e.timeStamp;
        velocity = 0;
        sheet.style.transition = 'none';
      });

      handle.addEventListener('pointermove', e => {
        if (!dragging) return;
        const dt = Math.max(1, e.timeStamp - lastT);
        velocity = (e.clientY - lastY) / dt;
        lastY = e.clientY;
        lastT = e.timeStamp;
        sheet.style.transform = `translateY(${dragOffset(e.clientY - startY)}px)`;
      });

      const end = e => {
        if (!dragging) return;
        dragging = false;
        const raw = e.clientY - startY;
        const projected = raw + projectVelocity(velocity * 1000);
        const reduced = prefersReducedMotion();
        // Asentamiento de 240 ms; con reduced-motion el estado cambia igual,
        // pero sin animación de settle.
        sheet.style.transition = reduced ? 'none' : 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)';
        sheet.style.transform = '';
        const index = Math.max(0, SHEET_MODES.indexOf(startMode));
        let nextMode = startMode;
        if (projected < -TRAVEL * 0.5 && index < SHEET_MODES.length - 1) nextMode = SHEET_MODES[index + 1];
        else if (projected > TRAVEL * 0.5 && index > 0) nextMode = SHEET_MODES[index - 1];
        applySheetMode(nextMode, { haptic: nextMode !== startMode });
        setTimeout(() => { sheet.style.transition = ''; }, reduced ? 0 : 280);
      };
      handle.addEventListener('pointerup', end);
      handle.addEventListener('pointercancel', end);

      const toggle = document.getElementById('sheet-toggle');
      if (toggle) {
        toggle.addEventListener('click', () => {
          // peek -> compacto; plegada <-> desplegada.
          const next = state.sheetMode === 'peek'
            ? 'compact'
            : state.sheetMode === 'compact' ? 'expanded' : 'compact';
          applySheetMode(next, { haptic: true });
        });
      }
    }

    function attachEdgeBack(view) {
      const EDGE = 26;
      let tracking = false;
      let decided = false;
      let startX = 0;
      let startY = 0;
      let lastX = 0;
      let lastT = 0;
      let velocity = 0;
      let dx = 0;

      view.addEventListener('pointerdown', e => {
        if (state.history.length === 0) return;
        if (e.clientX - view.getBoundingClientRect().left > EDGE) return;
        tracking = true;
        decided = false;
        startX = lastX = e.clientX;
        startY = e.clientY;
        lastT = e.timeStamp;
        velocity = 0;
        dx = 0;
        view.style.transition = 'none';
      });

      view.addEventListener('pointermove', e => {
        if (!tracking) return;
        const moveX = e.clientX - startX;
        const moveY = e.clientY - startY;
        if (!decided) {
          if (Math.abs(moveX) < 8 && Math.abs(moveY) < 8) return;
          if (Math.abs(moveY) > Math.abs(moveX)) { tracking = false; return; }
          decided = true;
        }
        const dt = Math.max(1, e.timeStamp - lastT);
        velocity = (e.clientX - lastX) / dt;
        lastX = e.clientX;
        lastT = e.timeStamp;
        dx = Math.max(0, moveX);
        view.style.transform = `translateX(${dx}px)`;
      });

      const end = () => {
        if (!tracking) return;
        tracking = false;
        const width = view.clientWidth || 320;
        const projected = dx + projectVelocity(velocity * 1000);
        view.style.transition = 'transform var(--t-view) var(--ease-ios)';
        if (projected > width * 0.3 || velocity > 0.5) {
          view.style.transform = `translateX(${width}px)`;
          setTimeout(() => goBack(), 60);
        } else {
          view.style.transform = 'translateX(0)';
          setTimeout(() => {
            view.style.transition = '';
            view.style.transform = '';
          }, 500);
        }
      };
      view.addEventListener('pointerup', end);
      view.addEventListener('pointercancel', end);
    }

    function attachParallax(view) {
      const hero = view.querySelector('.detail-hero img');
      if (!hero) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      let ticking = false;
      view.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          const shift = Math.max(-30, Math.min(30, view.scrollTop * -0.16));
          hero.style.transform = `translateY(${shift}px) scale(1.14)`;
        });
      }, { passive: true });
    }

    function bindTouchMotion() {
      const view = document.querySelector('.screen-view');
      if (!view) return;
      attachEdgeBack(view);
      attachParallax(view);
    }

    /* Immediate press feedback on pointerdown (no hover state) */
    const PRESSABLE = '.btn, .chip, .tab-item, .trail-card, .card-interactive, .icon-btn, .map-pill, .seg-btn, .insp-btn, .sheet-toggle, .map-near-open';
    let pressedEl = null;
    let pressOrigin = null;

    document.addEventListener('pointerdown', e => {
      const el = e.target.closest(PRESSABLE);
      if (!el || el.disabled) return;
      pressedEl = el;
      pressOrigin = { x: e.clientX, y: e.clientY };
      el.classList.add('is-pressed');
    }, { passive: true });

    document.addEventListener('pointermove', e => {
      if (!pressedEl || !pressOrigin) return;
      if (Math.hypot(e.clientX - pressOrigin.x, e.clientY - pressOrigin.y) > 12) {
        pressedEl.classList.remove('is-pressed');
        pressedEl = null;
      }
    }, { passive: true });

    function clearPress() {
      if (pressedEl) pressedEl.classList.remove('is-pressed');
      pressedEl = null;
    }
    document.addEventListener('pointerup', clearPress, { passive: true });
    document.addEventListener('pointercancel', clearPress, { passive: true });

    // Versión visible en «Min profil»: se lee el nombre real del caché activo en
    // caches.keys() para no mostrar nunca una versión desfasada. render() es
    // síncrono, así que el <p> se pinta con un placeholder y esto lo completa después.
    const APP_VERSION_FALLBACK = 'jernhoder-v41';
    async function syncAppVersion() {
      let label = APP_VERSION_FALLBACK;
      try {
        if (typeof caches !== 'undefined' && caches.keys) {
          const keys = await caches.keys();
          const versions = keys
            .map(key => /^jernhoder-v(\d+)$/.exec(key))
            .filter(Boolean)
            .map(match => ({ key: match[0], num: Number(match[1]) }))
            .sort((a, b) => b.num - a.num);
          if (versions.length) label = versions[0].key;
        }
      } catch {}
      try {
        const el = document.getElementById('app-version');
        if (el) el.textContent = `Versjon: ${label}`;
      } catch {}
    }

    function renderPilotState() {
      if (!(state.config.pilot_gate_enabled && !state.config.pilot_unlocked)) {
        return true;
      }
      const viewport = document.getElementById('app-viewport');
      const tabBar = document.getElementById('tab-bar');
      if (tabBar) tabBar.classList.add('hidden-bar');
      if (viewport) {
        viewport.innerHTML = `<section class="screen-view anim-fade">
          <div class="pilot-lock">
            <div class="pilot-lock-card">
              <p class="pilot-lock-kicker">Jernhoder</p>
              <h1 class="pilot-lock-title">${t('pilot.title')}</h1>
              <p class="pilot-lock-text">${t('pilot.text')}</p>
              <label class="field-label" for="pilot-code">${t('pilot.code')}</label>
              <input class="text-input" id="pilot-code" type="text" autocomplete="off" spellcheck="false" maxlength="64">
              <p class="xs" id="pilot-error" role="alert" style="color:var(--accent)" hidden>${t('pilot.invalid')}</p>
              <button class="btn btn-primary mt-3" id="pilot-unlock" type="button">${t('pilot.unlock')}</button>
              <form class="pilot-account-form mt-4" id="pilot-login-form" novalidate>
                <p class="small" style="font-weight:700">${t('pilot.accountTitle')}</p>
                <p class="xs muted">${t('pilot.accountText')}</p>
                <label class="field-label" for="pilot-login-email">${t('pilot.accountEmail')}</label>
                <input class="text-input" id="pilot-login-email" type="email" autocomplete="username" inputmode="email" spellcheck="false" required>
                <label class="field-label" for="pilot-login-password">${t('pilot.accountPassword')}</label>
                <input class="text-input" id="pilot-login-password" type="password" autocomplete="current-password" required>
                <p class="xs" id="pilot-login-error" role="alert" style="color:var(--accent)" hidden>${t('pilot.accountError')}</p>
                <button class="btn btn-secondary mt-2" id="pilot-login-submit" type="submit">${t('pilot.accountSubmit')}</button>
              </form>
            </div>
          </div>
        </section>`;
      }
      const badge = document.getElementById('nav-badge');
      if (badge) badge.textContent = '';
      const label = document.getElementById('current-screen-label');
      if (label) label.textContent = 'Jernhoder';
      return false;
    }

    function render(direction = 'fade') {
      if (!renderPilotState()) return;
      const meta = screenMeta.find(s => s.id === state.screen) || screenMeta[0];
      const viewport = document.getElementById('app-viewport');
      const tabBar = document.getElementById('tab-bar');

      document.body.classList.toggle('high-contrast', state.user.highContrast);
      tabBar.classList.toggle('hidden-bar', Boolean(meta.hideBar));

      document.querySelectorAll('.tab-item').forEach(btn => {
        const active = btn.dataset.route === meta.tab;
        btn.classList.toggle('active', active);
        if (active) btn.setAttribute('aria-current', 'page');
        else btn.removeAttribute('aria-current');
      });

      document.getElementById('nav-badge').textContent = state.foundCount;
      document.getElementById('current-screen-label').textContent = `${meta.num} / ${t(meta.name)}`;

      const animClass = direction === 'push' ? 'anim-push' : direction === 'pop' ? 'anim-pop' : 'anim-fade';
      const bleedClass = ['velkommen', 'kart', 'underveis'].includes(meta.id) ? ' full-bleed' : '';

      viewport.innerHTML = `<section class="screen-view ${animClass}${bleedClass}">${renderScreenHTML(meta.id)}</section>`;
      if (state.unlockedPulse) state.unlockedPulse = false;

      if (meta.id === 'kart') {
        requestAnimationFrame(() => {
          mountLeaflet();
          attachSheetGesture();
          // El aviso de esculturas nuevas espera a que el mapa esté montado.
          syncNewHeadCard();
        });
      }

      requestAnimationFrame(() => bindTouchMotion());

      renderInspector();
      updateWeatherUI();

      // La línea de versión se completa en async sobre el placeholder ya pintado.
      if (meta.id === 'profil' || meta.id === 'innstillinger') syncAppVersion();

      // GPS er globalt: en aktiv økt skal vises umiddelbart på den nye skjermen,
      // med siste kjente nøyaktighet og avstand.
      if (state.gpsActive) syncGpsButton();
      if (meta.id === 'kart') syncMapGpsFromLastFix();
    }

    function renderInspector() {
      const wrap = document.getElementById('inspector-pills');
      if (!wrap) return;
      wrap.innerHTML = screenMeta.map(s =>
        `<button class="insp-btn ${s.id === state.screen ? 'active' : ''}" data-jump="${s.id}">${s.num} ${t(s.name)}</button>`
      ).join('');

      const gpsTester = document.getElementById('gps-tester');
      const gpsVal = document.getElementById('gps-tester-val');
      const gpsSlider = document.getElementById('distance-sim-slider');
      if (gpsTester) {
        gpsTester.hidden = state.screen !== 'underveis' || state.gpsActive;
        if (gpsVal) gpsVal.textContent = `${state.distanceMeters} m`;
        if (gpsSlider) gpsSlider.value = state.distanceMeters;
      }
    }

    // WCAG 2.1.1: las tarjetas y filas clicables son div/article. Se les da rol
    // de botón y foco para que Enter/Espacio hagan lo mismo que el toque.
    function makeCardsKeyboardable(root) {
      if (!root || !root.querySelectorAll) return;
      root.querySelectorAll('[data-nav], [data-jump], [data-trail], [data-ctab]').forEach(node => {
        if (node.tagName === 'BUTTON' || node.tagName === 'A' || node.tagName === 'INPUT') return;
        if (node.getAttribute('role') === 'button') return;
        node.setAttribute('role', 'button');
        node.setAttribute('tabindex', '0');
      });
    }

    const appViewport = document.getElementById('app-viewport');
    if (appViewport && typeof MutationObserver === 'function') {
      // childList/subtree basta: los atributos que escribe este mismo callback
      // no vuelven a disparar el observador.
      new MutationObserver(() => makeCardsKeyboardable(appViewport))
        .observe(appViewport, { childList: true, subtree: true });
    }

    document.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const target = event.target;
      if (!target || !target.closest) return;
      if (target.tagName === 'BUTTON' || target.tagName === 'A' || target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
      const card = target.closest('[role="button"][data-nav], [role="button"][data-jump], [role="button"][data-trail], [role="button"][data-ctab], [role="button"][data-open-head], [role="button"][data-head]');
      if (!card) return;
      event.preventDefault();
      card.click();
    });

    // F15: Enter en la búsqueda de Utforsk -> mapa encuadrado en los resultados.
    document.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.target.id !== 'search-input') return;
      event.preventDefault();
      focusSearchOnMap();
    });

    // F17 · Enter busca en el mapa y Escape cierra barra/aviso sin mover el mapa.
    document.addEventListener('keydown', event => {
      const target = event.target;
      if (event.key === 'Enter' && target && target.id === 'map-search-input') {
        event.preventDefault();
        void submitMapSearch(target.value);
        return;
      }
      if (event.key !== 'Escape') return;
      if (mapSearchOpen) {
        event.preventDefault();
        closeMapSearchBar();
        return;
      }
      const notice = document.getElementById('map-search-notice');
      if (notice && !notice.hidden) {
        event.preventDefault();
        hideMapSearchNotice();
        return;
      }
      hideMapSearchPill();
    });

    document.addEventListener('click', e => {
      // v16: la tarjeta protagonista de Utforsk abre su pieza centrada en Kart,
      // dentro de la app (sin pestaña nueva ni salto a Underveis).
      const spotlightCta = e.target.closest('[data-spotlight-head]');
      if (spotlightCta) {
        const spotlight = verifiedHeads.find(item => String(item.id) === spotlightCta.dataset.spotlightHead);
        if (spotlight) openHeadFromCatalog(spotlight);
        return;
      }

      // Una pieza del catálogo de Utforsk se abre en el mapa: navegación interna,
      // con ficha y zoom de detalle, sin salir de la app.
      const headCard = e.target.closest('[data-head]');
      if (headCard) {
        const head = verifiedHeads.find(item => String(item.id) === headCard.dataset.head);
        if (head) openHeadFromCatalog(head);
        return;
      }

      // F17 · buscador discreto del mapa (local + Nominatim al enviar).
      if (e.target.closest('#map-search-toggle')) { openMapSearchBar(); return; }
      if (e.target.closest('#map-search-clear')) { closeMapSearchBar(); return; }
      if (e.target.closest('#map-search-submit')) {
        void submitMapSearch((document.getElementById('map-search-input') || {}).value || '');
        return;
      }
      if (e.target.closest('#map-search-pill-close')) { hideMapSearchPill(); return; }
      if (e.target.closest('#map-search-notice-close')) { hideMapSearchNotice(); return; }
      if (e.target.closest('#map-search-nearest')) { nearestHeadsArea(); return; }

      const trailCard = e.target.closest('[data-trail]');
      if (trailCard) {
        state.selectedTrailId = trailCard.dataset.trail;
        state.detailTab = 'Om';
        return navigate('detaljer', 'push');
      }

      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        if (navBtn.id === 'filter-count-btn') {
          navigate('kart', 'push');
          focusHeadsOnMap(focusHeads(), { fromTab: true });
          return;
        }
        return navigate(navBtn.dataset.nav, 'push');
      }

      const jumpBtn = e.target.closest('[data-jump]');
      if (jumpBtn) return navigate(jumpBtn.dataset.jump, 'push');

      if (e.target.closest('[data-back]')) return goBack();

      const tabBtn = e.target.closest('.tab-item');
      if (tabBtn) {
        state.history = [];
        setIsland('Flekkefjord · 107', false);
        return navigate(tabBtn.dataset.route, 'push');
      }

      if (e.target.closest('#pilot-unlock')) {
        unlockPilot();
        return;
      }

      if (e.target.closest('#welcome-install') || e.target.closest('#profil-install') || e.target.closest('#settings-install')) {
        installApp();
        return;
      }
      if (e.target.closest('#welcome-account') || e.target.closest('#samling-account-create') || e.target.closest('#reveal-account')) {
        openAccountForm();
        return;
      }
      if (e.target.closest('#samling-account-close')) {
        state.accountReminderDismissed = true;
        AppStorage.save();
        render();
        return;
      }

      const langBtn = e.target.closest('[data-set-lang]');
      if (langBtn) {
        setLanguage(langBtn.dataset.setLang);
        return;
      }

      const catBtn = e.target.closest('[data-cat]');
      if (catBtn) {
        state.category = catBtn.dataset.cat;
        syncChips('cat', state.category);
        applyFilterVisibility();
        trackEvent('search_filter');
        return;
      }

      const diffBtn = e.target.closest('[data-diff]');
      if (diffBtn) {
        state.difficulty = diffBtn.dataset.diff;
        syncChips('diff', state.difficulty);
        applyFilterVisibility();
        trackEvent('search_filter');
        return;
      }

      const accBtn = e.target.closest('[data-acc]');
      if (accBtn) {
        state.accessibility = accBtn.dataset.acc;
        syncChips('acc', state.accessibility);
        applyFilterVisibility();
        trackEvent('search_filter');
        return;
      }

      const dTab = e.target.closest('[data-dtab]');
      if (dTab) {
        state.detailTab = dTab.dataset.dtab;
        document.querySelectorAll('[data-dtab]').forEach(b => b.classList.toggle('active', b.dataset.dtab === state.detailTab));
        refreshFromScreen('#detail-panel');
        return;
      }

      const cTab = e.target.closest('[data-ctab]');
      if (cTab) {
        state.collectionTab = cTab.dataset.ctab;
        document.querySelectorAll('[data-ctab]').forEach(b => b.classList.toggle('active', b.dataset.ctab === state.collectionTab));
        applyCollectionVisibility();
        return;
      }

      if (e.target.closest('#toggle-map-layer')) {
        state.mapStyle = state.mapStyle === 'topo' ? 'topograatone' : 'topo';
        // v17c: sólo icono. El estado del mapa va en aria-label/title, que es
        // también lo que anuncia el lector de pantalla.
        const btn = document.getElementById('toggle-map-layer');
        if (btn) {
          const label = 'Bytt kartlag · ' + mapStyleLabel();
          btn.setAttribute('aria-label', label);
          btn.setAttribute('title', label);
        }
        if (leafletMap) {
          leafletMap.eachLayer(layer => {
            if (layer instanceof L.TileLayer) {
              layer.setUrl(`https://cache.kartverket.no/v1/wmts/1.0.0/${state.mapStyle}/default/webmercator/{z}/{y}/{x}.png`);
            }
          });
        }
        showToast(state.mapStyle === 'topo' ? t('map.topographicMap') : t('map.grayscaleMap'));
        return;
      }

      if (e.target.closest('#toggle-hike-hint')) {
        state.showHintInHike = !state.showHintInHike;
        const btn = e.target.closest('#toggle-hike-hint');
        if (btn) btn.textContent = state.showHintInHike ? t('hike.hideHint') : t('hike.showHint');
        const hint = document.getElementById('hike-hint');
        if (hint) {
          hint.innerHTML = state.showHintInHike
            ? `<p class="small muted mt-3"><b>Hint:</b> ${getSelectedTrail().hint}</p>`
            : `<p class="small muted mt-3">${t('hike.hintWhenNear')}</p>`;
        }
        return;
      }

      if (e.target.closest('#open-review-modal')) {
        state.reviewModalOpen = true;
        const slot = document.getElementById('detail-modal-slot');
        if (slot) {
          const tpl = document.createElement('template');
          tpl.innerHTML = renderScreenHTML('detaljer');
          const fresh = tpl.content.querySelector('#detail-modal-slot');
          if (fresh) slot.innerHTML = fresh.innerHTML;
        }
        return;
      }

      if (e.target.closest('#close-review-modal') || e.target.id === 'review-backdrop') {
        state.reviewModalOpen = false;
        const slot = document.getElementById('detail-modal-slot');
        if (slot) slot.innerHTML = '';
        return;
      }

      const revSurf = e.target.closest('[data-rev-surface]');
      if (revSurf) {
        state.draftReview.surface = revSurf.dataset.revSurface;
        document.querySelectorAll('[data-rev-surface]').forEach(b => b.classList.toggle('active', b.dataset.revSurface === state.draftReview.surface));
        return;
      }

      const revKid = e.target.closest('[data-rev-kid]');
      if (revKid) {
        state.draftReview.kidFriendly = revKid.dataset.revKid === 'true';
        document.querySelectorAll('[data-rev-kid]').forEach(b => b.classList.toggle('active', (b.dataset.revKid === 'true') === state.draftReview.kidFriendly));
        return;
      }

      const revDiff = e.target.closest('[data-rev-diff]');
      if (revDiff) {
        state.draftReview.perceivedDiff = revDiff.dataset.revDiff;
        document.querySelectorAll('[data-rev-diff]').forEach(b => b.classList.toggle('active', b.dataset.revDiff === state.draftReview.perceivedDiff));
        return;
      }

      if (e.target.closest('#submit-review-btn')) {
        const trail = getSelectedTrail();
        trail.reviews.unshift({
          author: state.user.name,
          isCurrentUser: true,
          surface: state.draftReview.surface,
          kidFriendly: state.draftReview.kidFriendly,
          perceivedDiff: state.draftReview.perceivedDiff
        });
        state.draftReview.note = '';
        state.reviewModalOpen = false;
        AppStorage.save();
        const slot = document.getElementById('detail-modal-slot');
        if (slot) slot.innerHTML = '';
        state.detailTab = 'Vurderinger';
        document.querySelectorAll('[data-dtab]').forEach(b => b.classList.toggle('active', b.dataset.dtab === state.detailTab));
        refreshFromScreen('#detail-panel');
        refreshFromScreen('.segmented-control');
        showToast('Tilbakemelding lagret og oppsummering oppdatert');
        return;
      }

      const openHeadButton = e.target.closest('[data-open-head]');
      if (openHeadButton) {
        const head = verifiedHeads.find(item => item.id === openHeadButton.dataset.openHead);
        if (head) openHeadOnMap(head);
        return;
      }

      // «Mer info» (v17d): detalle de la pieza sin mover el mapa. Reutiliza el
      // overlay de consulta y pide el tiempo de SUS coordenadas (caché de sesión).
      const headInfoButton = e.target.closest('[data-head-info]');
      if (headInfoButton) {
        const head = verifiedHeads.find(item => String(item.id) === headInfoButton.dataset.headInfo);
        if (head) openHeadInfo(head);
        return;
      }

      // v17b: «Del oppdagelsen» desde la ficha de una pieza ya encontrada. Reutiliza
      // la hoja de postal existente (canvas 1080×1920 + foto propia), sin
      // duplicar el generador. También vale con ?field=1.
      const shareHeadButton = e.target.closest('[data-share-head]');
      if (shareHeadButton) {
        const head = verifiedHeads.find(item => item.id === shareHeadButton.dataset.shareHead);
        if (head) openShareCard(head);
        return;
      }

      // «Let her» (v16): acción principal de la ficha. Centra el área de
      // búsqueda de esa pieza y cierra la ficha; no hay ruta a 07 Underveis.
      const hikeHeadButton = e.target.closest('[data-hike-head]');
      if (hikeHeadButton) {
        const head = verifiedHeads.find(item => item.id === hikeHeadButton.dataset.hikeHead);
        if (head) startHeadSearch(head);
        return;
      }

      const collectionButton = e.target.closest('[data-map-collection]');
      if (collectionButton) {
        state.mapCollection = collectionButton.dataset.mapCollection;
        syncCollectionChips();
        applyChipStates();
        refreshMapFocus();
        applyHeadVisibility();
        AppStorage.save();
        return;
      }

      const zoneButton = e.target.closest('[data-map-zone]');
      if (zoneButton) {
        state.mapZone = zoneButton.dataset.mapZone;
        applyChipStates();
        refreshMapFocus({ exact: true });
        return;
      }

      const statusButton = e.target.closest('[data-status]');
      if (statusButton) {
        state.statusFilter = statusButton.dataset.status;
        applyChipStates();
        refreshMapFocus();
        return;
      }

      const accessButton = e.target.closest('[data-access]');
      if (accessButton) {
        state.accessFilter = accessButton.dataset.access;
        applyChipStates();
        refreshMapFocus();
        return;
      }

      if (e.target.closest('#search-map-btn')) {
        focusSearchOnMap();
        return;
      }

      if (e.target.closest('#toggle-near-me') || e.target.closest('#filter-near-me')) {
        toggleNearMe();
        return;
      }

      if (e.target.closest('#map-focus-clear') || e.target.closest('#map-focus-pill')) {
        clearFocus();
        return;
      }

      if (e.target.closest('#sheet-gps-cta')) return centerMapOnUser();
      const sheetNearest = e.target.closest('[data-sheet-nearest]');
      if (sheetNearest) {
        const head = verifiedHeads.find(item => item.id === sheetNearest.dataset.sheetNearest);
        if (!head) return;
        // La fila «Nærmeste» es una pieza más: se abre en el mapa, con su ficha.
        const best = headCollection(head) === 'hidden_head' ? null : sheetNearestHead();
        if (best) mapGpsNearest = best;
        return openHeadOnMap(head);
      }

      if (e.target.closest('#gps-toggle')) return toggleGps();
      if (e.target.closest('#map-gps-btn')) return handleMapGpsButtonClick();
      const nearOpen = e.target.closest('#map-near-open');
      if (nearOpen) {
        return nearOpen.dataset.action === 'collection' ? showNearestHeadInCollection() : openNearestHeadFromMap();
      }
      // v17e: cierre explícito del aviso de proximidad (también hay swipe).
      if (e.target.closest('#map-near-close')) {
        dismissNearBanner();
        return;
      }

      // v16: revelación del hallazgo y tarjeta compartible (100 % local).
      if (e.target.closest('#reveal-share')) {
        if (revealHead) openShareCard(revealHead);
        return;
      }
      if (e.target.closest('#reveal-save') || e.target.closest('#reveal-close')) {
        closeRevealToCollection();
        return;
      }
      if (e.target.closest('#share-card-close')) return closeShareCard();
      if (e.target.closest('#share-card-send')) {
        void shareCardImage();
        return;
      }
      if (e.target.closest('#share-card-download')) {
        const canvas = document.getElementById('share-card-canvas');
        const head = shareCardHead;
        if (!canvas || !head) return;
        const fileName = shareFileName(head);
        try {
          canvas.toBlob(blob => downloadShareCard(canvas, fileName, blob), 'image/png');
        } catch {
          downloadShareCard(canvas, fileName, null);
        }
        return;
      }

      if (e.target.closest('#new-head-open')) return openPendingHeadOnMap();
      if (e.target.closest('#new-head-close')) return dismissNewHeadCard();
      if (e.target.closest('#quick-checkin-btn')) return registerNewHead();

      const dlBtn = e.target.closest('[data-download-map]');
      if (dlBtn) {
        const key = dlBtn.dataset.downloadMap;
        const label = key === 'flekkefjord-area' ? 'Flekkefjord-kart' : getSelectedTrail().title;
        return downloadOfflineMap(key, label);
      }

      if (e.target.closest('#backup-export')) {
        copyToClipboard(AppStorage.exportBackup()).then(copied => {
          showToast(copied ? 'Sikkerhetskopi kopiert' : 'Kunne ikke kopiere');
        });
        return;
      }

      if (e.target.closest('#backup-import')) {
        const raw = window.prompt('Lim inn sikkerhetskopien (JSON):');
        if (!raw) return;
        const result = AppStorage.importBackup(raw);
        if (!result.ok) {
          showToast(result.error);
          return;
        }
        AppStorage.save();
        render('none');
        showToast('Samlingen er gjenopprettet');
        return;
      }

      if (e.target.closest('#reset-demo-data')) {
        localStorage.removeItem(AppStorage.key);
        location.reload();
      }

      // ---------- F1 · cuenta y traspaso ----------
      if (e.target.closest('#account-login-open')) {
        accountForm = 'login';
        transferNotice = null;
        refreshFromScreen('#account-card');
        return;
      }
      if (e.target.closest('#account-register-open')) {
        accountForm = 'register';
        transferNotice = null;
        refreshFromScreen('#account-card');
        return;
      }
      if (e.target.closest('#account-form-cancel')) {
        accountForm = null;
        transferNotice = null;
        refreshFromScreen('#account-card');
        return;
      }
      if (e.target.closest('#account-sync-now')) {
        silentSync();
        showToast('Synkroniserer …');
        return;
      }
      if (e.target.closest('#account-logout')) {
        (async () => {
          try { await apiRequest('POST', '/auth/logout'); } catch {}
          resetAccount();
          refreshFromScreen('#account-card');
          showToast('Logget ut');
          // F19: al cerrar sesión se reevalúa la puerta de piloto.
          refreshConfigNow().then(() => render('fade')).catch(() => {});
        })();
        return;
      }
      if (e.target.closest('#account-export') || e.target.closest('#gdpr-export')) {
        void exportMyData();
        return;
      }
      if (e.target.closest('#account-delete') || e.target.closest('#gdpr-delete')) {
        openAccountDeleteModal();
        return;
      }
      if (e.target.closest('#gdpr-delete-cancel') || e.target.closest('#gdpr-delete-close')) {
        closeAccountDeleteModal();
        return;
      }
      if (e.target.closest('#gdpr-delete-confirm')) {
        void confirmAccountDelete();
        return;
      }
      if (e.target && e.target.id === 'gdpr-delete-modal') {
        closeAccountDeleteModal();
        return;
      }
      if (e.target.closest('#transfer-create')) {
        (async () => {
          try {
            const data = await apiRequest('POST', '/transfer/create', buildPayload(true));
            transferNotice = { kind: 'code', code: data.code, display: data.display };
            refreshFromScreen('#account-card');
            showToast(t('codes.created'));
          } catch (error) {
            transferNotice = { kind: 'error', message: error.message || 'Kunne ikke lage kode' };
            refreshFromScreen('#account-card');
          }
        })();
        return;
      }
      if (e.target.closest('#transfer-claim')) {
        const code = window.prompt(t('codes.transferPrompt'));
        if (!code || !code.trim()) return;
        (async () => {
          try {
            const data = await apiRequest('POST', '/transfer/claim', { code: code.trim() });
            applyTransferPayload(data && data.transfer);
            transferNotice = null;
            showToast(t('codes.claimed'));
            render('none');
          } catch (error) {
            transferNotice = { kind: 'error', message: error.message || 'Ugyldig kode' };
            refreshFromScreen('#account-card');
          }
        })();
        return;
      }
      if (e.target.closest('#transfer-copy')) {
        const code = transferNotice && transferNotice.code ? transferNotice.code : '';
        if (code) copyToClipboard(code).then(copied => showToast(copied ? 'Kode kopiert' : 'Kunne ikke kopiere'));
        return;
      }

      if (e.target.closest('#share-trail')) {
        const trail = getSelectedTrail();
        return shareAndToast({
          title: 'Jernhoder · Flekkefjord',
          text: `Jernhoder · ${trail.title} · ${state.foundCount}/${state.totalHeads} funnet #finnhodet #hiddenheads`,
          url: SHARE_URL
        });
      }

      if (e.target.closest('#share-card-btn')) {
        const trail = getSelectedTrail();
        return shareAndToast({
          title: 'Jernhoder · Flekkefjord',
          text: `Jeg fant «${trail.headTitle || trail.title}» i Flekkefjord · ${state.foundCount}/${state.totalHeads} #finnhodet #hiddenheads`,
          url: SHARE_URL
        });
      }

      if (e.target.closest('#add-team-find')) {
        if (state.sharedChallenge < 5) {
          state.sharedChallenge += 1;
          AppStorage.save();
          const pill = document.getElementById('team-pill');
          if (pill) pill.textContent = `${state.sharedChallenge} av 5`;
          const fill = document.getElementById('team-fill');
          if (fill) fill.style.width = `${Math.round((state.sharedChallenge / 5) * 100)}%`;
          const btn = e.target.closest('#add-team-find');
          if (btn) btn.textContent = state.sharedChallenge < 5 ? t('sammen.register') : t('sammen.met');
          showToast('Felles funn registrert');
        } else {
          showToast(t('sammen.alreadyDone'));
        }
      }

      if (e.target.closest('#clear-search')) {
        state.searchQuery = '';
        const input = document.getElementById('search-input');
        if (input) input.value = '';
        const clear = document.getElementById('clear-search');
        if (clear) clear.hidden = true;
        applyFilterVisibility();
      }

      // Estado vacío del catálogo: devuelve buscador, colección y distancia a «Alle».
      if (e.target.closest('#reset-head-filters')) {
        state.searchQuery = '';
        state.mapCollection = 'Alle';
        state.maxKm = null;
        syncCollectionChips();
        const input = document.getElementById('search-input');
        if (input) input.value = '';
        const clear = document.getElementById('clear-search');
        if (clear) clear.hidden = true;
        if (leafletMap) drawVerifiedHeads(false);
        applyHeadVisibility();
        showToast('Filtre nullstilt');
        return;
      }

      if (e.target.closest('#reset-filters') || e.target.closest('#reset-filters-inline')) {
        state.category = 'Alle';
        state.difficulty = 'Alle';
        state.accessibility = 'Alle';
        state.maxKm = null;
        state.searchQuery = '';
        state.mapZone = 'Alle';
        state.mapCollection = 'Alle';
        state.statusFilter = 'Alle';
        state.accessFilter = 'Alle';
        state.nearMe = false;
        applyChipStates();
        const input = document.getElementById('search-input');
        if (input) input.value = '';
        const clear = document.getElementById('clear-search');
        if (clear) clear.hidden = true;
        applyFilterVisibility();
        refreshMapFocus();
        trackEvent('search_filter');
        showToast(t('focus.cleared'));
      }

      if (e.target.closest('#toggle-auto-hints')) {
        state.user.autoHints = !state.user.autoHints;
        AppStorage.save();
        const sw = document.getElementById('toggle-auto-hints');
        if (sw) {
          sw.classList.toggle('on', state.user.autoHints);
          sw.setAttribute('aria-checked', String(state.user.autoHints));
        }
        showToast(t(state.user.autoHints ? 'profile.autoHintsOn' : 'profile.autoHintsOff'));
      }

      if (e.target.closest('#toggle-contrast')) {
        state.user.highContrast = !state.user.highContrast;
        AppStorage.save();
        document.body.classList.toggle('high-contrast', state.user.highContrast);
        const sw = document.getElementById('toggle-contrast');
        if (sw) {
          sw.classList.toggle('on', state.user.highContrast);
          sw.setAttribute('aria-checked', String(state.user.highContrast));
        }
        showToast(t(state.user.highContrast ? 'profile.contrastOn' : 'profile.contrastOff'));
      }

      if (e.target.closest('#toggle-alerts')) {
        if (state.user.newHeadAlerts) {
          disableAlerts();
        } else {
          enableAlerts();
        }
      }

      if (e.target.closest('#wish-undo-btn')) {
        undoWishDelete();
        return;
      }

      // F21 · Ønskeliste: sugerencias reales, abrir en el mapa y Undo al borrar.
      const wishSuggestion = e.target.closest('[data-wish-suggest]');
      if (wishSuggestion) {
        const type = wishSuggestion.dataset.wishSuggest;
        if (type === 'head') wishAddHead(wishSuggestion.dataset.wishId);
        else if (type === 'zone') wishAddZone(wishSuggestion.dataset.wishZone);
        else if (type === 'collection') wishAddCollection(wishSuggestion.dataset.wishCollection);
        else if (type === 'search') {
          const query = wishSuggestion.dataset.wishQuery || '';
          wishCloseSuggestions();
          wishSearchOnMap(query);
        }
        return;
      }
      const wishHeadEl = e.target.closest('[data-wish-head]');
      if (wishHeadEl) {
        const head = wishHeadById(wishHeadEl.dataset.wishHead);
        if (head) { wishCloseSuggestions(); openHeadFromCatalog(head); }
        return;
      }
      const wishZoneEl = e.target.closest('[data-wish-zone]');
      if (wishZoneEl) { openWishGroupOnMap('zone', wishZoneEl.dataset.wishZone); return; }
      const wishCollectionEl = e.target.closest('[data-wish-collection]');
      if (wishCollectionEl) { openWishGroupOnMap('collection', wishCollectionEl.dataset.wishCollection); return; }
      const wishSearchEl = e.target.closest('[data-wish-search]');
      if (wishSearchEl) { wishSearchOnMap(wishSearchEl.dataset.wishSearch); return; }

      if (e.target.closest('#toggle-bucket-trail')) {
        const t = getSelectedTrail();
        const exists = state.bucketlist.some(b => b.trailId === t.id);
        if (!exists) {
          state.bucketlist.unshift({
            id: 'b_' + Date.now(),
            kind: 'custom',
            trailId: t.id,
            title: t.title,
            meta: `${t.km.toFixed(1)} km · ${t.area}`,
            done: false
          });
          AppStorage.save();
          showToast(t('bucket.added'));
        } else {
          showToast(t('bucket.already'));
        }
      }

      const toggleBucket = e.target.closest('[data-toggle-bucket]');
      if (toggleBucket) {
        const item = state.bucketlist.find(b => b.id === toggleBucket.dataset.toggleBucket);
        if (item) {
          const view = wishItemView(item);
          // Las esculturas/zonas/colecciones se marcan solas con el progreso real;
          // sólo las notas y rutas admiten marcado manual.
          if (view.kind === 'custom') {
            item.done = !item.done;
            AppStorage.save();
            syncBucketUI();
          }
        }
        return;
      }

      const delBucket = e.target.closest('[data-del-bucket]');
      if (delBucket) {
        const index = state.bucketlist.findIndex(b => b.id === delBucket.dataset.delBucket);
        if (index >= 0) {
          const removed = state.bucketlist.splice(index, 1)[0];
          AppStorage.save();
          syncBucketUI();
          showWishUndo(removed, index);
        }
        return;
      }

      if (e.target.closest('#add-bucket-btn')) {
        wishAddFromInput();
        return;
      }

      if (e.target.closest('#export-bucket-btn')) {
        const lines = state.bucketlist.map(b => {
          const view = wishItemView(b);
          return `${view.done ? '[x]' : '[ ]'} ${view.title} (${view.meta})`;
        }).join('\n');
        const temp = document.createElement('textarea');
        temp.value = `${t('bucket.exportHeader')}\n\n${lines}`;
        document.body.appendChild(temp);
        temp.select();
        try { document.execCommand('copy'); } catch {}
        document.body.removeChild(temp);
        showToast(t('bucket.copied'));
      }
    });

    // F21 · Enter en Ønskeliste añade la sugerencia enlazada o la nota.
    document.addEventListener('keydown', e => {
      if (e.target && e.target.id === 'new-bucket-input' && e.key === 'Enter') {
        e.preventDefault();
        wishAddFromInput();
      }
    });

    // Foto elegida por el usuario para la postal: FileReader local, nada se sube.
    document.addEventListener('change', e => {
      if (e.target.id !== 'share-photo-input') return;
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        shareUserPhoto = typeof reader.result === 'string' ? reader.result : null;
        renderShareCard();
      };
      reader.onerror = () => {};
      reader.readAsDataURL(file);
    });

    // Envío del formulario de cuenta (botón o Enter): evita el reload del
    // navegador y delega en handleAccountSubmit (login/registro).
    document.addEventListener('submit', e => {
      const form = e.target && e.target.closest ? e.target.closest('#account-form') : null;
      if (!form) return;
      e.preventDefault();
      handleAccountSubmit();
    });

    document.addEventListener('input', e => {
      if (e.target.id === 'new-bucket-input') {
        renderWishSuggestions();
        return;
      }
      if (e.target.id === 'distance-sim-slider') {
        if (state.gpsActive) return; // GPS overtar; simulatoren er skjult
        updateProximity(Number(e.target.value));
        syncProximityUI();
        const nextSlider = document.getElementById('distance-sim-slider');
        if (nextSlider) nextSlider.focus();
      }

      if (e.target.id === 'search-input') {
        state.searchQuery = e.target.value;
        const clear = document.getElementById('clear-search');
        if (clear) clear.hidden = !state.searchQuery;
        applyFilterVisibility();
      }

      if (e.target.id === 'profile-name-field') {
        state.user.name = e.target.value || t('profile.defaultName');
      }
    });

    const pushOpenBtn = document.getElementById('push-open');
    if (pushOpenBtn) {
      pushOpenBtn.addEventListener('click', () => {
        const banner = document.getElementById('push-warning');
        if (banner) {
          banner.classList.remove('visible');
          clearTimeout(banner._timer);
        }
        // v16: el aviso lleva al mapa (no a 07). Si ya hay un punto cercano, se
        // abre su área de búsqueda; si no, el mapa y su hoja plegada.
        if (state.screen === 'kart' && mapGpsNearest) {
          startHeadSearch(mapGpsNearest.head);
          return;
        }
        navigate('kart', 'push');
      });
    }

    // Ikke slå av GPS når fanen forlates: siden kan komme tilbake via bfcache og
    // da gjenopptas sporingen i resumeGpsIfNeeded (visibilitychange).
    window.addEventListener('pagehide', () => {
      if (state.gpsWatch) {
        GeoAdapter.clear(state.gpsWatch).catch(() => {});
        state.gpsWatch = null;
      }
    });

    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      // Una sola recarga por versión nueva: la marca vive en sessionStorage y se
      // respeta un margen mínimo para que una activación doble no encadene recargas.
      const RELOAD_STAMP_KEY = 'jernhoder_sw_reload_at';
      const RELOAD_MIN_INTERVAL = 10000;
      const reloadOnce = () => {
        let last = 0;
        try { last = Number(sessionStorage.getItem(RELOAD_STAMP_KEY)) || 0; } catch { last = 0; }
        if (Date.now() - last < RELOAD_MIN_INTERVAL) return;
        try { sessionStorage.setItem(RELOAD_STAMP_KEY, String(Date.now())); } catch {}
        location.reload();
      };
      // Una página restaurada desde bfcache no se recarga: el SW nuevo ya controla
      // la siguiente navegación y recargar aquí sólo produciría parpadeos.
      let restoredFromBfcache = false;
      window.addEventListener('pageshow', event => {
        if (event.persisted) restoredFromBfcache = true;
      });
      window.addEventListener('load', () => {
        // updateViaCache:'none' => el navegador revalida sw.js en cada navegación,
        // sin quedarse con la copia HTTP cacheada hasta 24 h.
        navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
        // Con el SW listo ya se conoce el caché activo: refresca la versión visible.
        navigator.serviceWorker.ready.then(() => syncAppVersion()).catch(() => {});
        // Si ya había un service worker y se activa uno nuevo, recarga una sola vez
        // para que la app pinte el código nuevo sin que el usuario haga nada.
        const hadController = Boolean(navigator.serviceWorker.controller);
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (!hadController || restoredFromBfcache) return;
          reloadOnce();
        });
      });
      // Al volver a la app (uso real en el móvil) se busca una versión nueva del SW,
      // sin esperar a la próxima navegación. No toca sessionStorage ni localStorage.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') return;
        navigator.serviceWorker.getRegistration()
          .then(reg => reg && reg.update())
          .catch(() => {});
      });
    }

    document.addEventListener('submit', event => {
      if (event.target && event.target.id === 'pilot-login-form') {
        event.preventDefault();
        void submitPilotLogin();
      }
    });

    window.onload = function () {
      // F8: configuración (módulos + puerta de piloto) con caché offline; pinta
      // la app o la pantalla de desbloqueo antes de cargar datos del mapa.
      loadConfig();
      loadVerifiedHeads().then(() => refreshHeadsFromApi()).catch(() => {});
      refreshWeather();
      // F1: rehidrata la cuenta desde la cookie HttpOnly (silencioso, sin muro).
      refreshAccount();
      fetchAchievements();
      applyLangToDom();
      // F19: telemetría ligera (heartbeat 45 s + envío final al ocultar/cerrar).
      telemetryBoot();
    };
  