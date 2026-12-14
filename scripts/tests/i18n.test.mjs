// i18n + onboarding: autodetección, selector NO|EN, textos EN y CTAs de
// instalar/cuenta. El idioma del navegador headless se fija con `lang`.
// Usage: node i18n.test.mjs <file-url> [port-offset]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createChecks, openBrowser, sleep } from './lib/cdp.mjs';

const APP = process.argv[2];
if (!APP) throw new Error('usage: node i18n.test.mjs <file-url> [port-offset]');
const PORT = 9350 + (Number(process.argv[3]) || 0);
// F14: el diccionario EN vive en assets/i18n/en.js y se carga de forma síncrona
// con <script> antes del runtime. La prueba NO lo inyecta como stub: verifica la
// carga real (también en src/app.html vía ../assets y en file://).
const EN_DICT_KEYS = (() => {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.resolve('assets/i18n/en.js'), 'utf8'), sandbox);
  return Object.keys(sandbox.window.__HH_I18N_EN || {});
})();

const checks = createChecks();
const { expect } = checks;
const results = { app: APP };

// ---------------------------------------------------------------------------
// A. Navegador en noruego (nb-NO): NO por defecto, selector y CTAs visibles.
// ---------------------------------------------------------------------------
{
  const browser = await openBrowser({ url: APP, port: PORT, lang: 'nb-NO' });
  try {
    const initial = await browser.evaluate(`JSON.stringify({
      lang: document.documentElement.lang,
      title: (document.querySelector('.welcome-title')?.textContent || '').trim(),
      steps: document.querySelectorAll('.welcome-step').length,
      stepTitles: Array.from(document.querySelectorAll('.welcome-step b')).map(el => el.textContent.trim()),
      startCta: (document.getElementById('welcome-start')?.textContent || '').trim(),
      kicker: (document.querySelector('.welcome-kicker')?.textContent || '').trim(),
      hasSelector: !!document.querySelector('.welcome-top [data-set-lang="no"]') && !!document.querySelector('.welcome-top [data-set-lang="en"]'),
      install: !!document.getElementById('welcome-install'),
      account: !!document.getElementById('welcome-account'),
      stored: localStorage.getItem('jernhoder_lang'),
      dictKeys: Object.keys(window.__HH_I18N_EN || {}).length,
      dictScript: (() => {
        const scripts = Array.from(document.querySelectorAll('script[src]'));
        const i18nIndex = scripts.findIndex(s => /assets\\/i18n\\/en\\.js$/.test(s.getAttribute('src')));
        const runtimeIndex = scripts.findIndex(s => /app-runtime\\.js$/.test(s.getAttribute('src')));
        return { found: i18nIndex !== -1, beforeRuntime: i18nIndex !== -1 && runtimeIndex !== -1 && i18nIndex < runtimeIndex };
      })()
    })`).then(JSON.parse);
    results.initialNo = initial;
    expect(initial.lang === 'nb-NO', 'a Norwegian browser should start in NO, got ' + initial.lang);
    expect(initial.title === 'Skjulte skulpturer i virkelige omgivelser', 'welcome title should be the F20 hook in Norwegian, got ' + initial.title);
    expect(initial.steps === 3 && initial.stepTitles.join('|') === 'Utforsk kartet|Følg ledetrådene|Samle og del',
      'welcome should show the 3 onboarding steps in Norwegian, got ' + JSON.stringify(initial.stepTitles));
    expect(/Start jakten/.test(initial.startCta) && /Jernhoder/.test(initial.kicker) && /HiddenHeads/.test(initial.kicker),
      'welcome should offer the direct «Start jakten» CTA and Jernhoder · HiddenHeads context, got ' + JSON.stringify({ start: initial.startCta, kicker: initial.kicker }));
    expect(initial.hasSelector, 'the NO | EN selector should be visible on the welcome screen');
    expect(initial.install, 'the welcome screen should offer the Add-to-Home-Screen CTA');
    expect(initial.account, 'the welcome screen should offer the account CTA');
    expect(initial.stored === null || initial.stored === 'no', 'no stored language on first visit, got ' + initial.stored);
    // F14: el diccionario EN debe cargarse de verdad, de forma síncrona y antes
    // del runtime (nada de stub ni de fetch diferido).
    expect(initial.dictScript.found && initial.dictScript.beforeRuntime,
      'assets/i18n/en.js must load synchronously before app-runtime.js, got ' + JSON.stringify(initial.dictScript));
    expect(initial.dictKeys >= EN_DICT_KEYS.length,
      'window.__HH_I18N_EN must expose the full dictionary, got ' + initial.dictKeys + ' of ' + EN_DICT_KEYS.length);
    // F18: textos nuevos del objetivo de «Let her» y distancias, sin noruego.
    const f18En = await browser.evaluate(`JSON.stringify({
      locked: window.__HH_I18N_EN['nearTargetLocked'],
      ready: window.__HH_I18N_EN['nearTargetReady'],
      meters: window.__HH_I18N_EN['distance.meters'],
      km: window.__HH_I18N_EN['distance.kilometers']
    })`).then(JSON.parse);
    results.f18En = f18En;
    expect(/^Locked/.test(f18En.locked) && /^Ready/.test(f18En.ready)
      && /\{meters\} m away/.test(f18En.meters) && /\{km\} km away/.test(f18En.km)
      && !/Låst|Klar|unna/.test([f18En.locked, f18En.ready, f18En.meters, f18En.km].join(' ')),
      'the new Let-her/distance strings must be English, got ' + JSON.stringify(f18En));
    // F19: textos nuevos de rol, Modo Campo y login de piloto, sin noruego.
    const f19En = await browser.evaluate(`JSON.stringify({
      role: window.__HH_I18N_EN['account.role'],
      fieldMode: window.__HH_I18N_EN['access.fieldMode'],
      admin: window.__HH_I18N_EN['access.admin'],
      tools: window.__HH_I18N_EN['access.tools'],
      pilotTitle: window.__HH_I18N_EN['pilot.accountTitle'],
      pilotText: window.__HH_I18N_EN['pilot.accountText'],
      pilotSubmit: window.__HH_I18N_EN['pilot.accountSubmit'],
      pilotError: window.__HH_I18N_EN['pilot.accountError']
    })`).then(JSON.parse);
    results.f19En = f19En;
    expect(f19En.role === 'Role' && f19En.fieldMode === 'Field mode' && f19En.admin === 'Admin' && f19En.tools === 'Tools'
      && /pilot account/i.test(f19En.pilotTitle) && /Sign in with a pilot/.test(f19En.pilotText)
      && /Sign in with account/.test(f19En.pilotSubmit) && /could not unlock the pilot/.test(f19En.pilotError)
      && !/Rolle|Feltmodus|Verktøy|Logg inn|Kunne ikke/.test(Object.values(f19En).join(' ')),
      'the new role/field/pilot strings must be English, got ' + JSON.stringify(f19En));
    // F20: onboarding, Mer, GDPR y pictograma GPS en EN, sin noruego.
    const f20En = await browser.evaluate(`JSON.stringify({
      welcomeTitle: window.__HH_I18N_EN['welcome.title'],
      step1: window.__HH_I18N_EN['welcome.step1Title'],
      step2: window.__HH_I18N_EN['welcome.step2Title'],
      step3: window.__HH_I18N_EN['welcome.step3Title'],
      start: window.__HH_I18N_EN['welcome.start'],
      mer: window.__HH_I18N_EN['mer.title'],
      plan: window.__HH_I18N_EN['mer.planTitle'],
      about: window.__HH_I18N_EN['mer.aboutTitle'],
      settings: window.__HH_I18N_EN['mer.settingsTitle'],
      gdprExport: window.__HH_I18N_EN['gdpr.export'],
      gdprDelete: window.__HH_I18N_EN['gdpr.delete'],
      gdprBody: window.__HH_I18N_EN['gdpr.deleteBody'],
      gdprConfirm: window.__HH_I18N_EN['gdpr.deleteConfirm'],
      gpsOff: window.__HH_I18N_EN['map.gpsAriaOff'],
      gpsActive: window.__HH_I18N_EN['map.gpsAriaActive'],
      gpsTurnOff: window.__HH_I18N_EN['map.gpsAriaTurnOff'],
      wishUndo: window.__HH_I18N_EN['wish.undo'],
      wishRemoved: window.__HH_I18N_EN['wish.removed'],
      wishProgress: window.__HH_I18N_EN['wish.zoneProgress'],
      wishPending: window.__HH_I18N_EN['wish.pending']
    })`).then(JSON.parse);
    results.f20En = f20En;
    expect(f20En.welcomeTitle === 'Hidden sculptures in real places' && f20En.step1 === 'Explore the map'
      && f20En.step2 === 'Follow the clues' && f20En.step3 === 'Collect and share' && f20En.start === 'Start exploring'
      && f20En.mer === 'More' && f20En.plan === 'Planning & community' && f20En.about === 'About & region'
      && f20En.settings === 'Settings, account & GDPR'
      && /Download my data/.test(f20En.gdprExport) && /Close account and delete/.test(f20En.gdprDelete)
      && /cannot be undone/i.test(f20En.gdprBody) && /Close account and delete everything/.test(f20En.gdprConfirm)
      && f20En.gpsOff === 'Turn on GPS' && /^My location/.test(f20En.gpsActive) && f20En.gpsTurnOff === 'Turn off GPS'
      && f20En.wishUndo === 'Undo' && /Removed from watchlist/.test(f20En.wishRemoved)
      && /\{found\} of \{total\} heads/.test(f20En.wishProgress) && /^Not found yet$/.test(f20En.wishPending)
      && !/Skjulte skulpturer|Utforsk kartet|Følg ledetrådene|Samle og del|Start jakten|Last ned|Lukk kontoen|Slå på GPS|Min posisjon|Angre|Fjernet fra/.test(Object.values(f20En).join(' ')),
      'the new F20/F21 strings must be fully English, got ' + JSON.stringify(f20En));

    // Cambiar a EN desde la bienvenida, sin recargar.
    await browser.evaluate(`document.querySelector('.welcome-top [data-set-lang="en"]').click()`);
    await sleep(450);
    const en = await browser.evaluate(`JSON.stringify({
      lang: document.documentElement.lang,
      stored: localStorage.getItem('jernhoder_lang'),
      title: (document.querySelector('.welcome-title')?.textContent || '').trim(),
      stepsEn: Array.from(document.querySelectorAll('.welcome-step b')).map(el => el.textContent.trim()),
      start: document.body.textContent.includes('Start exploring'),
      install: document.body.textContent.includes('Add to Home Screen'),
      account: document.body.textContent.includes('Create account / Sign in'),
      navNo: /Min samling|Min profil|Filtrer hoder|Milepæler|Hodejakt|Skjulte skulpturer|Utforsk kartet|Følg ledetrådene|Samle og del|Start jakten/.test(document.body.textContent)
    })`).then(JSON.parse);
    results.welcomeEn = en;
    expect(en.lang === 'en', 'switching to EN should set document lang, got ' + en.lang);
    expect(en.stored === 'en', 'the manual language choice should persist, got ' + en.stored);
    expect(en.title === 'Hidden sculptures in real places', 'welcome title should be the F20 hook in English, got ' + en.title);
    expect(en.stepsEn.join('|') === 'Explore the map|Follow the clues|Collect and share',
      'welcome steps should be English, got ' + JSON.stringify(en.stepsEn));
    expect(en.start, 'welcome start should be English');
    expect(en.install, 'the install CTA should be English');
    expect(en.account, 'the account CTA should be English');
    expect(!en.navNo, 'no key Norwegian strings should remain on the welcome screen in EN');

    // Filtros en EN.
    await browser.evaluate(`document.querySelector('[data-jump="filtre"]').click()`);
    await sleep(450);
    const filters = await browser.evaluate(`JSON.stringify({
      title: (document.querySelector('.nav-top')?.textContent || ''),
      body: document.body.textContent.includes('Filter heads')
        && document.body.textContent.includes('Access')
        && document.body.textContent.includes('Trail & terrain')
        && document.body.textContent.includes('Demanding')
        && document.body.textContent.includes('Near me')
        && document.body.textContent.includes('Not found')
        && document.body.textContent.includes('Found')
    })`).then(JSON.parse);
    results.filters = filters;
    expect(/Filter heads/.test(filters.title), 'filter title should be English, got ' + filters.title);
    expect(filters.body, 'filter sections should be English');

    // F20 · pestaña Mer → Min profil en EN.
    await browser.evaluate(`document.querySelector('[data-jump="mer"]').click()`);
    await sleep(450);
    const merEn = await browser.evaluate(`JSON.stringify({
      title: (document.querySelector('.screen-title')?.textContent || '').trim(),
      cards: Array.from(document.querySelectorAll('.mer-screen .card-interactive')).map(el => el.dataset.nav),
      labels: Array.from(document.querySelectorAll('.mer-screen .card-interactive b')).map(el => el.textContent.trim())
    })`).then(JSON.parse);
    results.merEn = merEn;
    expect(merEn.title === 'More' && merEn.cards.join(',') === 'profil,planlegging,om,innstillinger',
      'the Mer menu should list the 4 sections in English, got ' + JSON.stringify(merEn));
    await browser.evaluate(`document.getElementById('mer-profile').click()`);
    await sleep(550);
    const profile = await browser.evaluate(`JSON.stringify({
      title: (document.querySelector('.screen-title')?.textContent || ''),
      milestones: document.body.textContent.includes('Milestones'),
      language: document.body.textContent.includes('Language'),
      install: !!document.getElementById('profil-install'),
      back: !!document.querySelector('[data-back]'),
      navNo: (document.body.textContent.match(/Min profil|Mine vurderinger|Milepæler|Språk/g) || [])
    })`).then(JSON.parse);
    results.profile = profile;
    expect(/My profile/.test(profile.title) && profile.back, 'profile title should be English with a back button, got ' + JSON.stringify(profile));
    expect(profile.milestones, 'Milestones should be translated');
    expect(!profile.language && !profile.install, 'language and install belong to Settings, not My profile, got ' + JSON.stringify(profile));
    expect(profile.navNo.length === 0, 'no key Norwegian strings should remain in the profile in EN, got ' + profile.navNo.join(', '));

    // F13 · Contadores coherentes: cabecera del perfil, badge de Samling y
    // progreso de Explorer (Milestones) muestran exactamente la misma cifra.
    const counters = await browser.evaluate(`(() => {
      const header = (document.querySelector('.stat-box b')?.textContent || '').trim();
      const badge = (document.getElementById('nav-badge')?.textContent || '').trim();
      const rows = Array.from(document.querySelectorAll('.achievement-row'));
      const explorer = rows.find(row => /Explorer/.test(row.textContent || ''));
      const progress = explorer ? (explorer.querySelector('.tabular')?.textContent || '').trim() : '';
      return { header, badge, progress };
    })()`);
    results.counters = counters;
    const headerNum = (counters.header.match(/^(\d+)/) || [])[1] || '';
    const progressNum = (counters.progress.match(/^(\d+)/) || [])[1] || '';
    expect(headerNum !== '' && headerNum === counters.badge,
      'profile header and Samling badge counts should match, got ' + JSON.stringify(counters));
    expect(headerNum !== '' && headerNum === progressNum,
      'profile header and Explorer progress should match, got ' + JSON.stringify(counters));

    // F20 · Subvistas de Mer sin fugas noruegas + guía de instalación en Ajustes.
    const leakRe = /Tilpasninger|Reiseplan|Reiseliste|reiseliste|turgåer|turvisning|Støttespillere|Oppdag sammen|Høyere|Varsler|Avbryt|Planer for neste|Fullført|Nullstill|Sikkerhetskopi|Bekreftet turforhold|Minner fra turene|Felles opplevelser|Sammen om lokale|Utforsker i Flekkefjord|Lokal hodejeger|Skjulte skulpturer|Utforsk kartet|Følg ledetrådene|Samle og del|Start jakten|Lukk kontoen|Last ned mine data|Ønskeliste|Planlegging & fellesskap|Om prosjektet|Innstillinger, konto/;
    for (const nav of ['profil', 'planlegging', 'om', 'innstillinger']) {
      await browser.evaluate(`document.querySelector('[data-jump="${nav}"]')?.click()`);
      await sleep(500);
      const view = await browser.evaluate(`JSON.stringify({
        title: (document.querySelector('.screen-title')?.textContent || '').trim(),
        back: !!document.querySelector('[data-back]'),
        leaks: (document.body.textContent.match(new RegExp(${JSON.stringify(leakRe.source)})) || [])
      })`).then(JSON.parse);
      results['view_' + nav] = view;
      expect(view.title.length > 0 && view.back, 'Mer section «' + nav + '» should have a title and back button, got ' + JSON.stringify(view));
      expect(view.leaks.length === 0, 'no Norwegian UI leaks in «' + nav + '» in EN, got ' + JSON.stringify(view));
    }
    // La guía de instalación abre con 2 pasos y se cierra limpiamente.
    await browser.evaluate(`document.getElementById('settings-install').click()`);
    const sheet = await browser.waitFor(`!!document.getElementById('install-sheet') && !document.getElementById('install-sheet').hidden`, 4000);
    results.installSheet = await browser.evaluate(`JSON.stringify({
      open: !document.getElementById('install-sheet')?.hidden,
      steps: document.querySelectorAll('#install-sheet .install-steps li').length
    })`).then(JSON.parse);
    expect(sheet && results.installSheet.steps === 2,
      'the install guide should open with 2 steps, got ' + JSON.stringify(results.installSheet));
    await browser.evaluate(`document.getElementById('install-sheet-ok')?.click()`);
    await sleep(200);

    // F14 · Barrido de UI en EN: ningún control visible con noruego.
    const scanUI = () => browser.evaluate(`(() => {
      const WHITE = /Flekkefjord|Sentrum|Hidra|Andabeløy|Kyst|Brufjell|Gyland|Sira|Fjell|Knaben|Kvinesdal|Knabeheia|Åseral|Rødløper|Tollbodplassen|Christian Sunde|Sparebank|Jernhoder|HiddenHeads|Hidden Heads|GDPR/gi;
      const LEAK = /(?:^|\\s)(Alle|Funnet|Ikke|Slå på|GPS av|samlinger|I gang|søsterappen|kapittel|Tilpasninger|Reiseplan|Støttespillere|Oppdag sammen|Lukk|Tilbake|Avbryt|Lagre|Vurderinger|Milepæler|Neste|Forrige|Ingen|Vis|Åpne|Feil|Venter|Slett|Tegnforklaring|Nærmeste|Lengde|Stigning|Anslått|Veibeskrivelse|Høydeprofil|Eksempelprofil|Last ned|Sjekk inn|Låst|Middels|Været)(?:$|\\s|[.,;:!?])/;
      const nodes = document.querySelectorAll('button, h1, h2, .section-label, .chip, .pill-badge, .seg-btn, .sheet-legend span, .nav-top > span, .map-pill, .stat-box span, .guest-link, .welcome-title, .welcome-sub, .install-cta b, .install-cta span');
      const bad = [];
      nodes.forEach(node => {
        let txt = (node.innerText || node.textContent || '').replace(/\\s+/g, ' ').trim();
        if (!txt) return;
        txt = ' ' + txt.replace(WHITE, ' ') + ' ';
        if (/[æøåÆØÅ]/.test(txt) || LEAK.test(txt)) bad.push(txt.trim().slice(0, 90));
      });
      return bad;
    })()`);
    const recordScreen = async (name) => {
      const leaks = await scanUI();
      results['ui_' + name] = leaks;
      expect(leaks.length === 0, 'no Norwegian UI controls in «' + name + '» in EN, got ' + JSON.stringify(leaks));
    };

    // F20 · Barrido extra de las 4 secciones de Mer en EN.
    for (const nav of ['profil', 'planlegging', 'om', 'innstillinger']) {
      await browser.evaluate(`document.querySelector('[data-jump="${nav}"]')?.click()`);
      await sleep(450);
      await recordScreen('mer_' + nav);
    }
    await browser.evaluate(`document.querySelector('[data-jump="profil"]')?.click()`);
    await sleep(400);
    await recordScreen('profil');
    await browser.evaluate(`document.querySelector('[data-jump="velkommen"]')?.click()`);
    await sleep(350);
    await recordScreen('velkommen');
    await browser.evaluate(`document.querySelector('[data-jump="utforsk"]')?.click()`);
    await sleep(450);
    await recordScreen('utforsk');
    await browser.evaluate(`document.querySelector('[data-jump="kart"]')?.click()`);
    await browser.waitFor(`!!document.getElementById('map-sheet') || !!document.querySelector('.sheet-legend')`, 8000);
    await sleep(400);
    await browser.evaluate(`(() => { const t = document.getElementById('sheet-toggle'); if (t && document.getElementById('sheet-body')?.hidden) t.click(); return true; })()`);
    await sleep(450);
    await recordScreen('kart');
    // F14 · cajón inferior + chips + leyenda + estado GPS en inglés.
    const draweren = await browser.evaluate(`(() => {
      const sheet = document.getElementById('map-sheet');
      const text = (sheet?.innerText || document.body.innerText || '');
      const chips = Array.from(document.querySelectorAll('.chip, .seg-btn, .filter-chips button')).map(b => (b.innerText || '').trim());
      const legend = Array.from(document.querySelectorAll('.sheet-legend span, .map-legend span')).map(s => (s.innerText || '').trim()).join(' | ');
      const gpsBtn = document.getElementById('map-gps-btn') || document.getElementById('gps-toggle');
      const gpsStatus = document.getElementById('map-gps-status');
      const gpsCta = document.getElementById('sheet-gps-cta');
      const statusText = (gpsStatus?.innerText || gpsStatus?.textContent || '').trim();
      const ctaText = (gpsCta?.innerText || gpsCta?.textContent || '').trim();
      const gpsCandidates = Array.from(document.querySelectorAll('[id*="gps"], [class*="gps"]'))
        .map(el => ({ id: el.id || '', text: (el.innerText || el.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 60) }))
        .filter(item => item.text);
      return {
        chips,
        allChips: chips.filter(c => c === 'All').length,
        chipsAllEnglish: chips.every(c => c !== 'Alle'),
        legend,
        legendEnglish: /Found/.test(legend) && /Not found/.test(legend) && /Hidden heads/.test(legend),
        gps: statusText + ' / ' + ctaText + ' / ' + ((gpsBtn?.innerText || gpsBtn?.textContent || '').trim()),
        gpsCandidates,
        gpsEnglish: /^GPS (on|off)$/.test(statusText) && /Turn on GPS|Turn off/.test(ctaText),
        noGpsNorwegian: !/GPS av|Slå på GPS|Slå av GPS/.test(text)
      };
    })()`);
    results.drawerEn = draweren;
    expect(draweren.allChips >= 1, 'collection/zone «Alle» chips should become «All», got ' + JSON.stringify(draweren));
    expect(draweren.chipsAllEnglish, 'map chips must not keep Norwegian labels in EN, got ' + JSON.stringify(draweren));
    expect(draweren.legendEnglish, 'map legend must read Found · Not found · Hidden heads, got ' + JSON.stringify(draweren.legend));
    expect(draweren.gpsEnglish && draweren.noGpsNorwegian, 'GPS control must be English (GPS off / Turn on GPS), got ' + JSON.stringify(draweren.gps));
    // Popup «Mer info» abierto (espera a que el mapa pinte los glifos).
    const glyphsReady = await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length > 0`, 12000);
    results.glyphsReady = glyphsReady;
    expect(glyphsReady, 'the map should paint head glyphs before opening the popup');
    await browser.evaluate(`(() => {
      const glyph = Array.from(document.querySelectorAll('.search-zone-glyph:not(.is-hidden-head)'))
        .find(node => !node.classList.contains('is-found')) || document.querySelector('.search-zone-glyph');
      if (glyph) glyph.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 10, clientY: 10 }));
      return true;
    })()`);
    const popupReady = await browser.waitFor(`!!document.querySelector('.head-popup-card')`, 8000);
    results.popupReady = popupReady;
    expect(popupReady, 'the head popup should open from a map glyph');
    await recordScreen('popup');
    // Panel «Mer info» desde el popup.
    await browser.evaluate(`document.querySelector('.head-popup-info')?.click()`);
    const infoReady = await browser.waitFor(`!!document.getElementById('head-info')`, 6000);
    results.infoReady = infoReady;
    expect(infoReady, 'the Mer info panel should open from the popup');
    await recordScreen('info');
    await browser.evaluate(`document.getElementById('head-info-close')?.click()`);
    await sleep(250);

    // F17 · buscador del mapa EN: lupa/placeholder, resultado local con pastilla
    // lugar · colección y aviso limpio de ciudad sin cabezas (Nominatim mock).
    await browser.evaluate(`document.getElementById('map-search-toggle').click(), true`);
    await sleep(350);
    const mapSearchEn = await browser.evaluate(`JSON.stringify({
      placeholder: document.getElementById('map-search-input')?.getAttribute('placeholder') || '',
      aria: document.getElementById('map-search-toggle')?.getAttribute('aria-label') || '',
      clear: document.getElementById('map-search-clear')?.getAttribute('aria-label') || '',
      barOpen: !document.getElementById('map-search-bar').hidden,
      toggleHidden: document.getElementById('map-search-toggle').hidden
    })`).then(JSON.parse);
    results.mapSearchEn = mapSearchEn;
    expect(/Search place or head/i.test(mapSearchEn.placeholder) && mapSearchEn.barOpen && mapSearchEn.toggleHidden,
      'the map search bar should open in English, got ' + JSON.stringify(mapSearchEn));
    expect(/Close search/i.test(mapSearchEn.clear) && /Search place or head/i.test(mapSearchEn.aria),
      'the map search controls should be English in EN, got ' + JSON.stringify(mapSearchEn));
    await browser.evaluate(`(() => {
      const input = document.getElementById('map-search-input');
      input.value = 'Gyland';
      document.getElementById('map-search-submit').click();
      return true;
    })()`);
    await sleep(1400);
    const localPillEn = await browser.evaluate(`JSON.stringify({
      pill: !document.getElementById('map-search-pill').hidden,
      text: document.getElementById('map-search-pill-text').textContent,
      noNorwegian: !/Ingen hoder registrert|Vis nærmeste hoder|Lukk søket|Søk sted eller hode/i.test(
        (document.querySelector('.map-screen')?.innerText || '')
      ) && !/Søk sted eller hode|Lukk søket/i.test(
        (document.getElementById('map-search-input')?.getAttribute('placeholder') || '') +
        (document.getElementById('map-search-clear')?.getAttribute('aria-label') || '')
      )
    })`).then(JSON.parse);
    results.mapSearchLocalEn = localPillEn;
    expect(localPillEn.pill && /Gyland/.test(localPillEn.text) && /Iron Heads/.test(localPillEn.text),
      'the local search pill should read place · collection in English, got ' + JSON.stringify(localPillEn));
    expect(localPillEn.noNorwegian, 'no Norwegian search copy may leak in EN, got ' + JSON.stringify(localPillEn));
    await browser.evaluate(`document.getElementById('map-search-pill-close')?.click(); true`);
    await sleep(250);
    await browser.evaluate(`(() => {
      const original = window.fetch;
      window.fetch = function (url) {
        const href = String(url && url.url ? url.url : url);
        if (href.indexOf('nominatim.openstreetmap.org') !== -1) {
          return Promise.resolve(new Response(JSON.stringify([{
            lat: '58.9699756', lon: '5.7331073',
            display_name: 'Stavanger, Rogaland, Norway',
            boundingbox: ['58.79', '59.06', '5.5', '5.9']
          }]), { status: 200, headers: { 'Content-Type': 'application/json' } }));
        }
        return original.apply(this, arguments);
      };
      return true;
    })()`);
    await browser.evaluate(`document.getElementById('map-search-toggle').click(), true`);
    await sleep(300);
    await browser.evaluate(`(() => {
      const input = document.getElementById('map-search-input');
      input.value = 'Stavanger';
      document.getElementById('map-search-submit').click();
      return true;
    })()`);
    const noticeEnReady = await browser.waitFor(`(() => {
      const n = document.getElementById('map-search-notice');
      return n && !n.hidden;
    })()`, 10000);
    const noticeEn = await browser.evaluate(`JSON.stringify({
      title: document.getElementById('map-search-notice-title').textContent,
      body: document.getElementById('map-search-notice-body').textContent,
      nearest: document.getElementById('map-search-nearest').textContent,
      norwegian: /Ingen hoder registrert|Vis nærmeste hoder|Lukk søket/i.test(
        (document.getElementById('map-search-notice')?.innerText || '')
      )
    })`).then(JSON.parse);
    results.mapSearchGlobalEn = noticeEn;
    expect(noticeEnReady && noticeEn.title === 'Stavanger · HiddenHeads',
      'the empty-city notice title should be place · HiddenHeads in both languages, got ' + JSON.stringify(noticeEn));
    expect(/No heads registered here yet/i.test(noticeEn.body) && /Show nearest heads/i.test(noticeEn.nearest),
      'the empty-city notice should be fully English, got ' + JSON.stringify(noticeEn));
    expect(!noticeEn.norwegian, 'the empty-city notice must not leak Norwegian, got ' + JSON.stringify(noticeEn));
    await browser.evaluate(`document.getElementById('map-search-notice-close')?.click(); true`);
    await sleep(250);
    await browser.evaluate(`document.querySelector('[data-jump="filtre"]')?.click()`);
    await sleep(400);
    await recordScreen('filtre');
    await browser.evaluate(`document.querySelector('[data-jump="samling"]')?.click()`);
    await sleep(450);
    await recordScreen('samling');
    // F14 · bloque del pasaporte HiddenHeads completo en EN.
    const passport = await browser.evaluate(`(() => {
      const text = document.body.innerText || '';
      return {
        passport: /HiddenHeads passport/i.test(text),
        collections: /\\b\\d+ collections?\\b/i.test(text),
        chapterIntro: /Iron Heads is chapter 1 of HiddenHeads/i.test(text),
        inProgress: /In progress/i.test(text),
        explore: /Explore collection|Explore sister app|Coming soon/i.test(text),
        subtitles: /Kvinesdal/i.test(text) && /mine history|mining history|Fjell og seterdaler|mountain/i.test(text),
        norwegian: /HiddenHeads-passet|samlinger|I gang|søsterappen|kapittel/i.test(text)
      };
    })()`);
    results.passportEn = passport;
    expect(passport.passport && passport.collections, 'HiddenHeads passport and «N collections» must be English, got ' + JSON.stringify(passport));
    expect(passport.chapterIntro && passport.inProgress, 'passport intro/state must be English, got ' + JSON.stringify(passport));
    expect(passport.explore, 'passport action should be English (Explore collection / Coming soon), got ' + JSON.stringify(passport));
    expect(!passport.norwegian, 'passport must not leak Norwegian strings, got ' + JSON.stringify(passport));
    // Modal de cuenta (registro) y su contenido, dentro de Ajustes.
    await browser.evaluate(`document.querySelector('[data-jump="innstillinger"]')?.click()`);
    await sleep(450);
    await browser.evaluate(`document.getElementById('account-register-open')?.click()`);
    await sleep(400);
    await recordScreen('cuenta');
    await browser.evaluate(`document.querySelectorAll('[data-account-close], #account-close, .modal-sheet [data-close]').forEach(b => b.click())`);
    await sleep(250);

    await browser.reload();
    await browser.waitFor(`!!document.querySelector('[data-jump="underveis"]')`, 15000);
    await sleep(450);
    const reloaded = await browser.evaluate(`JSON.stringify({
      lang: document.documentElement.lang,
      stored: localStorage.getItem('jernhoder_lang'),
      english: document.body.textContent.includes('Hidden sculptures in real places') || document.body.textContent.includes('My profile') || document.body.textContent.includes('Collection')
    })`).then(JSON.parse);
    results.reloaded = reloaded;
    expect(reloaded.lang === 'en' && reloaded.stored === 'en', 'EN should persist after reload, got ' + JSON.stringify(reloaded));
    expect(reloaded.english, 'the welcome screen should stay English after reload');

    // Volver a NO y comprobar que persiste (selector en Ajustes).
    await browser.evaluate(`document.querySelector('[data-jump="innstillinger"]').click()`);
    await sleep(450);
    await browser.evaluate(`document.querySelector('[data-set-lang="no"]').click()`);
    await sleep(450);
    const back = await browser.evaluate(`JSON.stringify({
      lang: document.documentElement.lang,
      stored: localStorage.getItem('jernhoder_lang'),
      title: (document.querySelector('.screen-title')?.textContent || '')
    })`).then(JSON.parse);
    results.backNo = back;
    expect(back.lang === 'nb-NO' && back.stored === 'no', 'switching back to NO should persist, got ' + JSON.stringify(back));
    expect(/Innstillinger, konto & GDPR/.test(back.title), 'settings title should return to Norwegian, got ' + back.title);
  } finally {
    browser.close();
  }
}

// ---------------------------------------------------------------------------
// B. Navegador NO noruego (en-US) sin elección guardada: autodetección a EN.
// ---------------------------------------------------------------------------
{
  const browser = await openBrowser({ url: APP, port: PORT + 40, lang: 'en-US' });
  try {
    const auto = await browser.evaluate(`JSON.stringify({
      lang: document.documentElement.lang,
      stored: localStorage.getItem('jernhoder_lang'),
      title: (document.querySelector('.welcome-title')?.textContent || '').trim(),
      english: document.body.textContent.includes('Start exploring') || document.body.textContent.includes('Add to Home Screen')
    })`).then(JSON.parse);
    results.autoEn = auto;
    expect(auto.lang === 'en', 'an en-US browser should auto-detect English, got ' + auto.lang);
    expect(/Hidden sculptures in real places/i.test(auto.title), 'welcome should be English on auto-detect, got ' + auto.title);
    expect(auto.english, 'welcome CTAs should be English on auto-detect');
    expect(auto.stored === null || auto.stored === 'en', 'auto-detection must not fabricate a manual choice, got ' + auto.stored);
  } finally {
    browser.close();
  }
}

process.exit(checks.finish(results) ? 0 : 1);
