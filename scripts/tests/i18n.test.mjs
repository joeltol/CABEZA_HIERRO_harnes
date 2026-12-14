// i18n: NO/EN completos en la UX F21 (4 pestañas, Utforsk, Kart, Samling, Profil),
// sin fugas de noruego en EN ni vocabulario de senderismo. Incluye relieve F14/F19/F20.
// Usage: node i18n.test.mjs <file-url> [port-offset]
import { createChecks, openBrowser, sleep } from './lib/cdp.mjs';

const APP = process.argv[2];
if (!APP) throw new Error('usage: node i18n.test.mjs <file-url> [port-offset]');
const PORT = 9400 + (Number(process.argv[3]) || 0);
const checks = createChecks();
const { expect } = checks;
const results = { app: APP };

// Palabras/etiquetas noruegas que jamás deben aparecer en la interfaz EN.
const NO_LEAK = /Tilbake|Lukk|Lagre|Angre|Fjernet|Gjenopprettet|Ingen lagrede|Trykk på|Utforsk hoder|Innstillinger|Konto og synkronisering|Personvern og dine data|Om Jernhoder|Installer appen|Logg inn|Min profil|Min samling|Milepæler|Nærmest|Ikke funnet|Kolleksjon|Adkomst|Område|Nullstill|Vis flere|Skjulte skulpturer|Start jakten|Utforsk kartet|Følg ledetrådene|Samle og del|Velkommen|Hodejakt i regionen|Støttespillere|Ønskeliste|Planlegging|Fellesskap|Søk sted|Personlig notat|Finn denne|Neste|Tilbake|Fjern fra|Lagt til|Lagret|Funnet|Filtre|Mangler|Samlingen|Hjem|Turer|Turgåer|Reiseliste/;

// Textos visibles clave de la pantalla; ignora nombres propios de cabezas/zonas.
async function screenText(browser) {
  return browser.evaluate(`(() => {
    const selectors = [
      '.tab-item', '.screen-title', '.section-label', '.chip', '.pill-badge', '.seg-btn', '.nav-top > span',
      '.explore-name', '.explore-meta', '.explore-hint', '#explore-count', '.explore-more', '.explore-map-fab',
      '.profile-row b', '.profile-row .xs', '.profile-head b', '.profile-head .xs', '.profile-version', '#app-version',
      '.samling-main b', '.samling-main .xs', '.samling-empty', '.samling-row', '#samling-progress .small', '#samling-progress .xs',
      '.filter-label', '.filter-sheet-card b', '.filter-sheet-card .chip', '.filter-actions .btn',
      '.map-chips-row .chip', '.map-pill', '#map-search-input', '.map-search-submit', '.map-search-pill',
      '.head-popup-name', '.head-popup-zone', '.head-popup-actions .btn', '.head-popup-meta', '.head-popup-coords',
      '.welcome-title', '.welcome-sub', '.welcome-step b', '.welcome-step span', '.welcome-kicker', '#welcome-start',
      '.install-cta b', '.install-cta span', '.account-actions .btn', '#account-card .small', '#account-card .xs',
      '.transfer-code', '#install-sheet-title', '#install-sheet-ok', '#filter-sheet-title',
      '.explore-found', '.head-popup-kicker', '.map-search-notice b', '.map-search-notice p', '.map-search-notice .btn',
      '.achievement-row b', '.achievement-row span'
    ].join(',');
    const nodes = Array.from(document.querySelectorAll(selectors));
    return nodes.filter(el => el && el.getClientRects().length > 0)
      .map(el => (el.innerText || el.textContent || '').replace(/\\s+/g, ' ').trim())
      .filter(Boolean).join(' | ');
  })()`);
}
async function recordScreen(browser, name) {
  const text = await screenText(browser);
  results['screen_' + name] = text.slice(0, 240);
  const leaks = text.match(new RegExp(NO_LEAK.source, 'g')) || [];
  expect(leaks.length === 0, 'Norwegian UI leaked in EN on «' + name + '»: ' + JSON.stringify(leaks) + ' — ' + text.slice(0, 220));
  expect(!/\btur\b|turgå|reiseliste|turvisning/i.test(text), 'hiking vocabulary leaked on «' + name + '»: ' + text.slice(0, 200));
}

// ---------------------------------------------------------------------------
// A. Navegador noruego (nb-NO): NO por defecto y EN completo sin fugas.
// ---------------------------------------------------------------------------
{
  const browser = await openBrowser({ url: APP, port: PORT, lang: 'nb-NO' });
  try {
    const initial = await browser.evaluate(`JSON.stringify({
      lang: document.documentElement.lang,
      title: (document.querySelector('.welcome-title')?.textContent || '').trim(),
      steps: Array.from(document.querySelectorAll('.welcome-step b')).map(el => el.textContent.trim()),
      start: (document.getElementById('welcome-start')?.textContent || '').trim(),
      kicker: (document.querySelector('.welcome-kicker')?.textContent || '').trim(),
      selector: !!document.querySelector('.welcome-top [data-set-lang="no"]') && !!document.querySelector('.welcome-top [data-set-lang="en"]'),
      install: !!document.getElementById('welcome-install'),
      account: !!document.getElementById('welcome-account'),
      stored: localStorage.getItem('jernhoder_lang'),
      dictKeys: Object.keys(window.__HH_I18N_EN || {}).length,
      dictScript: (() => {
        const scripts = Array.from(document.querySelectorAll('script[src]'));
        const i = scripts.findIndex(s => /assets\\/i18n\\/en\\.js$/.test(s.getAttribute('src')));
        const r = scripts.findIndex(s => /app-runtime\\.js$/.test(s.getAttribute('src')));
        return { found: i !== -1, before: i !== -1 && r !== -1 && i < r };
      })()
    })`).then(JSON.parse);
    results.initialNo = initial;
    expect(initial.lang === 'nb-NO' && initial.title === 'Skjulte skulpturer i virkelige omgivelser'
      && initial.steps.join('|') === 'Utforsk kartet|Følg ledetrådene|Samle og del'
      && /Start jakten/.test(initial.start) && /Jernhoder/.test(initial.kicker) && /HiddenHeads/.test(initial.kicker)
      && initial.selector && initial.install && initial.account && (initial.stored === null || initial.stored === 'no'),
      'NO welcome should be complete and step-based, got ' + JSON.stringify(initial));
    expect(initial.dictScript.found && initial.dictScript.before, 'assets/i18n/en.js must load synchronously before app-runtime.js, got ' + JSON.stringify(initial.dictScript));
    expect(initial.dictKeys >= 540, 'the EN dictionary must be complete, got ' + initial.dictKeys + ' keys');

    const enKeys = await browser.evaluate(`JSON.stringify({
      tabProfil: window.__HH_I18N_EN['tab.profil'],
      welcomeTitle: window.__HH_I18N_EN['welcome.title'],
      step1: window.__HH_I18N_EN['welcome.step1Title'],
      step2: window.__HH_I18N_EN['welcome.step2Title'],
      step3: window.__HH_I18N_EN['welcome.step3Title'],
      start: window.__HH_I18N_EN['welcome.start'],
      filters: window.__HH_I18N_EN['explore.filters'],
      nearest: window.__HH_I18N_EN['explore.nearest'],
      nearNone: window.__HH_I18N_EN['explore.nearNone'],
      more: window.__HH_I18N_EN['explore.more'],
      mapCta: window.__HH_I18N_EN['explore.mapCta'],
      savedAdd: window.__HH_I18N_EN['saved.add'],
      savedRemove: window.__HH_I18N_EN['saved.remove'],
      savedRemoved: window.__HH_I18N_EN['saved.removed'],
      savedUndo: window.__HH_I18N_EN['saved.undo'],
      savedEmptyTitle: window.__HH_I18N_EN['saved.emptyTitle'],
      savedEmptyText: window.__HH_I18N_EN['saved.emptyText'],
      savedRestored: window.__HH_I18N_EN['saved.restored'],
      collectionTitle: window.__HH_I18N_EN['collection.title'],
      collectionSaved: window.__HH_I18N_EN['collection.saved'],
      profileTitle: window.__HH_I18N_EN['profile.title'],
      rowSettings: window.__HH_I18N_EN['profile.settingsRow'],
      rowAccount: window.__HH_I18N_EN['profile.accountRow'],
      rowAbout: window.__HH_I18N_EN['profile.aboutRow'],
      rowPrivacy: window.__HH_I18N_EN['profile.privacyRow'],
      rowInstall: window.__HH_I18N_EN['profile.installRow'],
      guestCta: window.__HH_I18N_EN['profile.guestCta'],
      kontoTitle: window.__HH_I18N_EN['konto.title'],
      privacyTitle: window.__HH_I18N_EN['privacy.title'],
      aboutTitle: window.__HH_I18N_EN['about.title'],
      aboutChristian: window.__HH_I18N_EN['about.christian'],
      settingsTitle: window.__HH_I18N_EN['settings.title'],
      layerToggle: window.__HH_I18N_EN['map.layerToggle'],
      gpsOff: window.__HH_I18N_EN['map.gpsAriaOff'],
      gpsActive: window.__HH_I18N_EN['map.gpsAriaActive'],
      gpsTurnOff: window.__HH_I18N_EN['map.gpsAriaTurnOff'],
      filterCollection: window.__HH_I18N_EN['filter.collection'],
      filterClear: window.__HH_I18N_EN['filter.clear'],
      filterClose: window.__HH_I18N_EN['filter.close'],
      gdprExport: window.__HH_I18N_EN['gdpr.export'],
      gdprDelete: window.__HH_I18N_EN['gdpr.delete'],
      gdprBody: window.__HH_I18N_EN['gdpr.deleteBody'],
      gdprConfirm: window.__HH_I18N_EN['gdpr.deleteConfirm'],
      role: window.__HH_I18N_EN['account.role'],
      fieldMode: window.__HH_I18N_EN['access.fieldMode'],
      admin: window.__HH_I18N_EN['access.admin'],
      pilotTitle: window.__HH_I18N_EN['pilot.accountTitle']
    })`).then(JSON.parse);
    results.enKeys = enKeys;
    expect(enKeys.tabProfil === 'Profile' && enKeys.welcomeTitle === 'Hidden sculptures in real places'
      && enKeys.step1 === 'Explore the map' && enKeys.step2 === 'Follow the clues' && enKeys.step3 === 'Collect and share'
      && enKeys.start === 'Start exploring'
      && enKeys.filters === 'Filters' && enKeys.nearest === 'Nearest' && enKeys.mapCta === 'Map'
      && /^No heads nearby yet · Explore Jernhoder in Flekkefjord$/.test(enKeys.nearNone)
      && /^Show more \(\{shown\} of \{total\}\)$/.test(enKeys.more)
      && enKeys.savedAdd === 'Save' && /Remove from Saved/.test(enKeys.savedRemove) && /Removed from Saved/.test(enKeys.savedRemoved)
      && enKeys.savedUndo === 'Undo' && /No saved heads yet/.test(enKeys.savedEmptyTitle) && /Tap ♡/.test(enKeys.savedEmptyText)
      && /Restored to Saved/.test(enKeys.savedRestored)
      && enKeys.collectionTitle === 'Collection' && enKeys.collectionSaved === 'Saved' && enKeys.profileTitle === 'Profile'
      && enKeys.rowSettings === 'Settings' && enKeys.rowAccount === 'Account & sync' && enKeys.rowAbout === 'About Jernhoder & HiddenHeads'
      && enKeys.rowPrivacy === 'Privacy & your data' && enKeys.rowInstall === 'Install the app' && /Sign in/.test(enKeys.guestCta)
      && enKeys.kontoTitle === 'Account & sync' && enKeys.privacyTitle === 'Privacy & your data'
      && enKeys.aboutTitle === 'About Jernhoder & HiddenHeads' && /Christian Sunde/.test(enKeys.aboutChristian)
      && enKeys.settingsTitle === 'Settings' && /\{style\}/.test(enKeys.layerToggle)
      && enKeys.gpsOff === 'Turn on GPS' && /^My location$/.test(enKeys.gpsActive) && enKeys.gpsTurnOff === 'Turn off GPS'
      && enKeys.filterCollection === 'Collection' && enKeys.filterClear === 'Reset' && enKeys.filterClose === 'Close'
      && /Download my data/.test(enKeys.gdprExport) && /Close account and delete/.test(enKeys.gdprDelete)
      && /cannot be undone/i.test(enKeys.gdprBody) && /Close account and delete everything/.test(enKeys.gdprConfirm)
      && enKeys.role === 'Role' && enKeys.fieldMode === 'Field mode' && enKeys.admin === 'Admin' && /pilot account/i.test(enKeys.pilotTitle)
      && !/Skjulte skulpturer|Utforsk kartet|Følg ledetrådene|Samle og del|Start jakten|Last ned|Lukk kontoen|Slå på GPS|Min posisjon|Angre|Fjernet|Ingen lagrede|Nærmest|Filtre|Innstillinger|Personvern|Om Jernhoder|Installer appen|Logg inn|Milepæler|Funnet|Lagret|Tilbake|Lukk/.test(Object.values(enKeys).join(' ')),
      'the EN dictionary must be fully English for all F21 strings, got ' + JSON.stringify(enKeys));

    // --- Cambiar a EN desde la bienvenida ---
    await browser.evaluate(`document.querySelector('.welcome-top [data-set-lang="en"]').click()`);
    await sleep(550);
    const enWelcome = await browser.evaluate(`JSON.stringify({
      lang: document.documentElement.lang, stored: localStorage.getItem('jernhoder_lang'),
      title: (document.querySelector('.welcome-title')?.textContent || '').trim(),
      steps: Array.from(document.querySelectorAll('.welcome-step b')).map(el => el.textContent.trim()),
      start: (document.getElementById('welcome-start')?.textContent || '').trim(),
      install: document.body.textContent.includes('Add to Home Screen'),
      account: document.body.textContent.includes('Create account / Sign in'),
      leak: /Skjulte skulpturer|Start jakten|Utforsk kartet/.test(document.body.textContent)
    })`).then(JSON.parse);
    results.welcomeEn = enWelcome;
    expect(enWelcome.lang === 'en' && enWelcome.stored === 'en' && enWelcome.title === 'Hidden sculptures in real places'
      && enWelcome.steps.join('|') === 'Explore the map|Follow the clues|Collect and share' && /Start exploring/.test(enWelcome.start)
      && enWelcome.install && enWelcome.account && !enWelcome.leak,
      'welcome EN should be complete, got ' + JSON.stringify(enWelcome));
    await browser.evaluate(`document.getElementById('welcome-start').click()`);
    await browser.waitFor(`document.querySelectorAll('#head-grid [data-head]').length === 8`, 10000);
    await sleep(600);

    // --- Utforsk EN ---
    const tabsEn = await browser.evaluate(`Array.from(document.querySelectorAll('.tab-item')).map(t => ({ route: t.dataset.route, label: t.innerText.replace(/\\s+/g, ' ').replace(/\\s*\\d+$/, '').trim() }))`);
    results.tabsEn = tabsEn;
    expect(tabsEn.map(t => t.label).join('|') === 'Explore|Map|Collection|Profile', 'tabs must be EN, got ' + JSON.stringify(tabsEn));
    const exploreEn = await browser.evaluate(`(() => {
      const cards = Array.from(document.querySelectorAll('#head-grid [data-head]'));
      return {
        cards: cards.length,
        hint: (document.getElementById('explore-hint')?.textContent || '').trim(),
        more: (document.getElementById('explore-more-btn')?.textContent || '').trim(),
        chips: Array.from(document.querySelectorAll('.explore-chips .chip')).map(el => el.innerText.trim()),
        heartAria: cards[0]?.querySelector('[data-save-head]')?.getAttribute('aria-label') || '',
        saveLabel: cards[0]?.querySelector('[data-save-head]')?.title || ''
      };
    })()`);
    results.exploreEn = exploreEn;
    expect(exploreEn.cards === 8 && exploreEn.hint === 'No heads nearby yet · Explore Jernhoder in Flekkefjord'
      && /^Show more \(8 of \d+\)$/.test(exploreEn.more) && exploreEn.chips.join('|') === 'Filters|Nearest|Not found|Easy'
      && /^Save$/.test(exploreEn.heartAria) && /^Save$/.test(exploreEn.saveLabel),
      'Utforsk EN should be fully English, got ' + JSON.stringify(exploreEn));
    await recordScreen(browser, 'utforsk');
    // Panel de filtros EN.
    await browser.evaluate(`document.getElementById('explore-filters-btn').click()`);
    await sleep(550);
    await recordScreen(browser, 'filtro');
    const panelEn = await browser.evaluate(`({ labels: Array.from(document.querySelectorAll('.filter-label')).map(el => el.textContent.trim()), apply: document.getElementById('filter-apply')?.textContent || '', zones: Array.from(document.querySelectorAll('#map-zone-chips [data-map-zone]')).map(el => el.dataset.mapZone) })`);
    results.panelEn = panelEn;
    expect(panelEn.labels.join('|') === 'Collection|Status|Access|Area' && /^Show \d+ heads$/.test(panelEn.apply) && panelEn.zones.includes('Gyland'),
      'filter panel EN should be English with dynamic zones, got ' + JSON.stringify(panelEn));
    await browser.evaluate(`document.getElementById('filter-sheet-close').click()`);
    await sleep(350);

    // --- Kart EN ---
    await browser.evaluate(`document.querySelector('.tab-item[data-route="kart"]').click()`);
    await browser.waitFor(`!!document.querySelector('#app-leaflet-map .leaflet-pane')`, 12000);
    await sleep(1500);
    const mapEn = await browser.evaluate(`({
      search: document.getElementById('map-search-input')?.getAttribute('placeholder') || '',
      chips: Array.from(document.querySelectorAll('.map-chips-row .chip')).map(el => el.innerText.trim()),
      layer: document.getElementById('toggle-map-layer')?.getAttribute('aria-label') || '',
      gps: document.getElementById('map-gps-btn')?.getAttribute('aria-label') || '',
      gpsTitle: document.getElementById('map-gps-btn')?.title || ''
    })`);
    results.mapEn = mapEn;
    expect(mapEn.search === 'Search place or head' && mapEn.chips.join('|') === 'All|Nearest|Iron Heads|Not found|Filters'
      && /^Change map layer · /.test(mapEn.layer) && mapEn.gps === 'Turn on GPS' && mapEn.gpsTitle === 'Turn on GPS',
      'Kart EN controls should be English (including Nearest chip), got ' + JSON.stringify(mapEn));
    await recordScreen(browser, 'kart');
    // Ficha EN desde Utforsk.
    await browser.evaluate(`document.querySelector('.tab-item[data-route="utforsk"]').click()`);
    await browser.waitFor(`document.querySelectorAll('#head-grid [data-head]').length === 8`, 9000);
    await sleep(500);
    await browser.evaluate(`document.querySelector('#head-grid [data-head]').click()`);
    await browser.waitFor(`!!document.querySelector('.leaflet-popup-content [data-head-id]')`, 12000);
    await sleep(700);
    const fichaEn = await browser.evaluate(`({
      letHer: !!Array.from(document.querySelectorAll('.leaflet-popup-content .btn')).find(el => /^(Let her|Search here)$/.test(el.textContent.trim())),
      save: document.querySelector('.leaflet-popup-content [data-save-label]')?.textContent || '',
      actionLabels: Array.from(document.querySelectorAll('.leaflet-popup-content .btn')).map(el => el.textContent.replace(/\\s+/g, ' ').trim())
    })`);
    results.fichaEn = fichaEn;
    expect(fichaEn.letHer && fichaEn.save === 'Save', 'ficha EN should offer Let her + ♡ Save, got ' + JSON.stringify(fichaEn));
    await recordScreen(browser, 'ficha');
    await browser.evaluate(`document.querySelector('.leaflet-popup-close-button').click()`);
    await sleep(500);
    await browser.evaluate(`document.querySelector('.tab-item[data-route="samling"]').click()`);
    await browser.waitFor(`!!document.querySelector('[data-ctab="Funnet"]')`, 8000);
    await sleep(600);

    // --- Samling EN + pasaporte F14 ---
    const samlingEn = await browser.evaluate(`({
      title: document.querySelector('.screen-title')?.textContent || '',
      tabs: Array.from(document.querySelectorAll('[data-ctab]')).map(el => el.innerText.trim()),
      progress: document.getElementById('samling-progress-text')?.textContent || '',
      milestones: /Milestones/.test(document.body.innerText),
      passport: /HiddenHeads passport/i.test(document.body.innerText),
      collections: /\\b\\d+ collections?\\b/i.test(document.body.innerText),
      chapter: /Iron Heads is chapter 1 of HiddenHeads/i.test(document.body.innerText),
      norwegian: /HiddenHeads-passet|samlinger|I gang|søsterappen|kapittel/i.test(document.body.innerText),
      milestoneRows: Array.from(document.querySelectorAll('#samling-milestones .achievement-row')).map(el => (el.innerText || '').replace(/\\s+/g, ' ').trim())
    })`);
    results.samlingEn = samlingEn;
    expect(samlingEn.title === 'Collection' && samlingEn.tabs.join('|') === 'Found|Saved' && /^0 of 107 found$/.test(samlingEn.progress)
      && samlingEn.milestones, 'Samling EN should show Found/Saved, progress and milestones, got ' + JSON.stringify(samlingEn));
    expect(samlingEn.passport && samlingEn.collections && samlingEn.chapter && !samlingEn.norwegian,
      'the HiddenHeads passport should stay English (F14), got ' + JSON.stringify(samlingEn));
    const milestonesEn = samlingEn.milestoneRows.join(' | ');
    expect(samlingEn.milestoneRows.length === 9 && /Gyland complete/.test(milestonesEn) && /Sira & Fjell complete/.test(milestonesEn)
      && !/Knaben complete|Åseral complete|Rødløper complete/.test(milestonesEn),
      'Milepæler must show real catalog zones in EN (no Knaben/Åseral/Rødløper), got ' + JSON.stringify(samlingEn.milestoneRows));
    await recordScreen(browser, 'samling_funnet');
    await browser.evaluate(`document.querySelector('[data-ctab="Lagret"]').click()`);
    await sleep(600);
    const savedEn = await browser.evaluate(`({ empty: document.getElementById('saved-empty')?.innerText.replace(/\\s+/g, ' ').trim() || '', cta: document.querySelector('#saved-empty [data-nav="utforsk"]')?.textContent.trim() || '' })`);
    results.savedEn = savedEn;
    expect(/No saved heads yet/.test(savedEn.empty) && /Tap ♡/.test(savedEn.empty) && savedEn.cta === 'Explore heads',
      'empty Saved must be English, got ' + JSON.stringify(savedEn));
    await recordScreen(browser, 'samling_lagret');
    await browser.evaluate(`document.querySelector('#saved-empty [data-nav="utforsk"]').click()`);
    await sleep(600);

    // --- Profil EN: lista plana y subvistas ---
    await browser.evaluate(`document.querySelector('.tab-item[data-route="profil"]').click()`);
    await browser.waitFor(`!!document.querySelector('.profile-row')`, 8000);
    await sleep(550);
    const profileEn = await browser.evaluate(`({
      title: document.querySelector('.screen-title')?.textContent || '',
      labels: Array.from(document.querySelectorAll('.profile-row b')).map(el => el.textContent.trim()),
      version: document.getElementById('app-version')?.textContent || '',
      guest: document.getElementById('profile-login')?.textContent.trim() || ''
    })`);
    results.profileEn = profileEn;
    expect(profileEn.title === 'Profile' && profileEn.labels.join('|') === 'Settings|Account & sync|About Jernhoder & HiddenHeads|Privacy & your data|Install the app'
      && /^Version: jernhoder-v\d+$/.test(profileEn.version) && /Sign in \/ account/.test(profileEn.guest),
      'Profil EN should be a flat English list with version footer, got ' + JSON.stringify(profileEn));
    await recordScreen(browser, 'profil');
    // Innstillinger.
    await browser.evaluate(`document.querySelector('.profile-row[data-nav="innstillinger"]').click()`);
    await sleep(600);
    const settingsEn = await browser.evaluate(`({ title: document.querySelector('.screen-title')?.textContent || '', lang: !!document.querySelector('[data-set-lang="no"]'), hints: /Show hints automatically/i.test(document.body.innerText), back: document.querySelector('[data-back]')?.getAttribute('aria-label') || '' })`);
    results.settingsEn = settingsEn;
    expect(settingsEn.title === 'Settings' && settingsEn.lang && settingsEn.hints && settingsEn.back === 'Back',
      'Innstillinger EN should be English with a Back button, got ' + JSON.stringify(settingsEn));
    await recordScreen(browser, 'innstillinger');
    await browser.evaluate(`document.querySelector('[data-back]').click()`);
    await sleep(500);
    // Konto + formulario de registro EN.
    await browser.evaluate(`document.querySelector('.profile-row[data-nav="konto"]').click()`);
    await sleep(600);
    const kontoEn = await browser.evaluate(`({ title: document.querySelector('.screen-title')?.textContent || '', login: document.getElementById('account-login-open')?.textContent.trim() || '', register: document.getElementById('account-register-open')?.textContent.trim() || '', transfer: /transfer code|FH/i.test(document.body.innerText), backup: /backup/i.test(document.body.innerText) })`);
    results.kontoEn = kontoEn;
    expect(kontoEn.title === 'Account & sync' && /Sign in/.test(kontoEn.login) && /Create account|Sign up/.test(kontoEn.register) && kontoEn.transfer && kontoEn.backup,
      'Konto EN should hold sign in/up, FH transfer and backup, got ' + JSON.stringify(kontoEn));
    await recordScreen(browser, 'konto');
    await browser.evaluate(`document.getElementById('account-register-open').click()`);
    await sleep(550);
    const registerEn = await browser.evaluate(`({ title: document.querySelector('#account-card .small')?.textContent || '', submit: document.getElementById('account-form-submit')?.textContent.trim() || '', fields: !!document.getElementById('account-email') && !!document.getElementById('account-password') })`);
    results.registerEn = registerEn;
    expect(registerEn.fields && /Create account|Sign up/.test(registerEn.submit) && /create account|sign up/i.test(registerEn.title), 'the register form should be English, got ' + JSON.stringify(registerEn));
    await recordScreen(browser, 'cuenta');
    await browser.evaluate(`document.getElementById('account-form-cancel').click()`);
    await sleep(400);
    await browser.evaluate(`document.querySelector('[data-back]').click()`);
    await sleep(500);
    // Om.
    await browser.evaluate(`document.querySelector('.profile-row[data-nav="om"]').click()`);
    await sleep(600);
    const omEn = await browser.evaluate(`({ title: document.querySelector('.screen-title')?.textContent || '', christian: /Christian Sunde/.test(document.getElementById('about-jernhoder')?.innerText || ''), sponsor: /Flekkefjord Sparebank/.test(document.getElementById('about-sponsor')?.innerText || ''), replay: document.getElementById('about-replay')?.textContent.replace(/\\s+/g, ' ').trim() || '' })`);
    results.omEn = omEn;
    expect(omEn.title === 'About Jernhoder & HiddenHeads' && omEn.christian && omEn.sponsor && /introduction/i.test(omEn.replay),
      'Om EN should tell the story, sponsor and replay intro, got ' + JSON.stringify(omEn));
    await recordScreen(browser, 'om');
    await browser.evaluate(`document.querySelector('[data-back]').click()`);
    await sleep(500);
    // Personvern.
    await browser.evaluate(`document.querySelector('.profile-row[data-nav="personvern"]').click()`);
    await sleep(600);
    const privacyEn = await browser.evaluate(`({ title: document.querySelector('.screen-title')?.textContent || '', exp: document.getElementById('gdpr-export')?.textContent.trim() || '', del: !!document.getElementById('gdpr-delete'), data: /GDPR/.test(document.body.innerText) })`);
    results.privacyEn = privacyEn;
    expect(privacyEn.title === 'Privacy & your data' && /Download my data/.test(privacyEn.exp) && !privacyEn.del && privacyEn.data,
      'Personvern EN (guest) must offer GDPR export and no delete, got ' + JSON.stringify(privacyEn));
    await recordScreen(browser, 'personvern');
    await browser.evaluate(`document.querySelector('[data-back]').click()`);
    await sleep(500);

    // --- Recarga: EN persiste; volver a NO desde Ajustes ---
    await browser.evaluate(`document.querySelector('[data-jump="velkommen"]')?.click(); true`);
    await sleep(550);
    await browser.reload();
    await browser.waitFor(`!!document.querySelector('.welcome-title')`, 15000);
    await sleep(550);
    const reloaded = await browser.evaluate(`({ lang: document.documentElement.lang, stored: localStorage.getItem('jernhoder_lang'), title: document.querySelector('.welcome-title')?.textContent.trim() || '', english: document.body.textContent.includes('Start exploring') })`);
    results.reloaded = reloaded;
    expect(reloaded.lang === 'en' && reloaded.stored === 'en' && reloaded.english && reloaded.title === 'Hidden sculptures in real places',
      'EN should persist after reload, got ' + JSON.stringify(reloaded));
    await browser.evaluate(`document.getElementById('welcome-start').click()`);
    await sleep(600);
    await browser.evaluate(`document.querySelector('.tab-item[data-route="profil"]').click()`);
    await sleep(550);
    await browser.evaluate(`document.querySelector('.profile-row[data-nav="innstillinger"]').click()`);
    await sleep(550);
    await browser.evaluate(`document.querySelector('[data-set-lang="no"]').click()`);
    await sleep(550);
    const backNo = await browser.evaluate(`({ lang: document.documentElement.lang, stored: localStorage.getItem('jernhoder_lang'), title: document.querySelector('.screen-title')?.textContent || '', tab: document.querySelector('.tab-item.active')?.innerText.replace(/\\s+/g, ' ').trim() || '' })`);
    results.backNo = backNo;
    expect(backNo.lang === 'nb-NO' && backNo.stored === 'no' && backNo.title === 'Innstillinger' && /Profil/.test(backNo.tab),
      'switching back to NO should persist and translate the screen, got ' + JSON.stringify(backNo));
  } finally {
    browser.close();
  }
}

// ---------------------------------------------------------------------------
// B. Navegador en inglés (en-US) sin elección guardada: autodetección a EN.
// ---------------------------------------------------------------------------
{
  const browser = await openBrowser({ url: APP, port: PORT + 40, lang: 'en-US' });
  try {
    const auto = await browser.evaluate(`JSON.stringify({
      lang: document.documentElement.lang,
      stored: localStorage.getItem('jernhoder_lang'),
      title: (document.querySelector('.welcome-title')?.textContent || '').trim(),
      english: document.body.textContent.includes('Start exploring')
    })`).then(JSON.parse);
    results.autoEn = auto;
    expect(auto.lang === 'en' && auto.title === 'Hidden sculptures in real places' && auto.english
      && (auto.stored === null || auto.stored === 'en'),
      'an en-US browser should auto-detect English on the new welcome, got ' + JSON.stringify(auto));
    await browser.evaluate(`document.getElementById('welcome-start').click()`);
    await sleep(650);
    const tabsAuto = await browser.evaluate(`Array.from(document.querySelectorAll('.tab-item')).map(t => (t.innerText || '').replace(/\\s+/g, ' ').replace(/\\s*\\d+$/, '').trim())`);
    results.tabsAuto = tabsAuto;
    expect(tabsAuto.join('|') === 'Explore|Map|Collection|Profile', 'auto-detected tabs should be English, got ' + JSON.stringify(tabsAuto));
  } finally {
    browser.close();
  }
}

process.exit(checks.finish(results) ? 0 : 1);
