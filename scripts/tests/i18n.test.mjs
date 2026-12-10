// i18n + onboarding: autodetección, selector NO|EN, textos EN y CTAs de
// instalar/cuenta. El idioma del navegador headless se fija con `lang`.
// Usage: node i18n.test.mjs <file-url> [port-offset]
import { createChecks, openBrowser, sleep } from './lib/cdp.mjs';

const APP = process.argv[2];
if (!APP) throw new Error('usage: node i18n.test.mjs <file-url> [port-offset]');
const PORT = 9350 + (Number(process.argv[3]) || 0);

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
      hasSelector: !!document.querySelector('.welcome-top [data-set-lang="no"]') && !!document.querySelector('.welcome-top [data-set-lang="en"]'),
      install: !!document.getElementById('welcome-install'),
      account: !!document.getElementById('welcome-account'),
      stored: localStorage.getItem('jernhoder_lang')
    })`).then(JSON.parse);
    results.initialNo = initial;
    expect(initial.lang === 'nb-NO', 'a Norwegian browser should start in NO, got ' + initial.lang);
    expect(/hodejakt/i.test(initial.title), 'welcome title should be Norwegian, got ' + initial.title);
    expect(initial.hasSelector, 'the NO | EN selector should be visible on the welcome screen');
    expect(initial.install, 'the welcome screen should offer the Add-to-Home-Screen CTA');
    expect(initial.account, 'the welcome screen should offer the account CTA');
    expect(initial.stored === null || initial.stored === 'no', 'no stored language on first visit, got ' + initial.stored);

    // Cambiar a EN desde la bienvenida, sin recargar.
    await browser.evaluate(`document.querySelector('.welcome-top [data-set-lang="en"]').click()`);
    await sleep(450);
    const en = await browser.evaluate(`JSON.stringify({
      lang: document.documentElement.lang,
      stored: localStorage.getItem('jernhoder_lang'),
      title: (document.querySelector('.welcome-title')?.textContent || '').trim(),
      start: document.body.textContent.includes('Start exploring'),
      install: document.body.textContent.includes('Add to Home Screen'),
      account: document.body.textContent.includes('Create account / Sign in'),
      navNo: /Min samling|Min profil|Filtrer hoder|Milepæler|Hodejakt/.test(document.body.textContent)
    })`).then(JSON.parse);
    results.welcomeEn = en;
    expect(en.lang === 'en', 'switching to EN should set document lang, got ' + en.lang);
    expect(en.stored === 'en', 'the manual language choice should persist, got ' + en.stored);
    expect(/head hunt|discover the art/i.test(en.title), 'welcome title should be English, got ' + en.title);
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

    // Perfil en EN + CTA de instalar.
    await browser.evaluate(`document.querySelector('[data-jump="profil"]').click()`);
    await sleep(450);
    const profile = await browser.evaluate(`JSON.stringify({
      title: (document.querySelector('.screen-title')?.textContent || ''),
      milestones: document.body.textContent.includes('Milestones'),
      language: document.body.textContent.includes('Language'),
      install: !!document.getElementById('profil-install'),
      navNo: (document.body.textContent.match(/Min profil|Mine vurderinger|Milepæler|Språk/g) || [])
    })`).then(JSON.parse);
    results.profile = profile;
    expect(/My profile/.test(profile.title), 'profile title should be English, got ' + profile.title);
    expect(profile.milestones, 'Milestones should be translated');
    expect(profile.navNo.length === 0, 'no key Norwegian strings should remain in the profile in EN, got ' + profile.navNo.join(', '));

    // La guía de instalación abre con 2 pasos y se cierra limpiamente.
    await browser.evaluate(`document.getElementById('profil-install').click()`);
    const sheet = await browser.waitFor(`!!document.getElementById('install-sheet') && !document.getElementById('install-sheet').hidden`, 4000);
    results.installSheet = await browser.evaluate(`JSON.stringify({
      open: !document.getElementById('install-sheet')?.hidden,
      steps: document.querySelectorAll('#install-sheet .install-steps li').length
    })`).then(JSON.parse);
    expect(sheet && results.installSheet.steps === 2,
      'the install guide should open with 2 steps, got ' + JSON.stringify(results.installSheet));
    await browser.evaluate(`document.getElementById('install-sheet-ok')?.click()`);
    await sleep(200);
    expect(await browser.evaluate(`document.getElementById('install-sheet').hidden`), 'the install guide should close cleanly');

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

    // F13 · Sub-pantallas de planificación y comunidad sin fugas noruegas.
    const leakRe = /Tilpasninger|Reiseplan|Reiseliste|reiseliste|turgåer|turvisning|Støttespillere|Oppdag sammen|Høyere|Varsler|Avbryt|Planer for neste|Fullført|Nullstill|Sikkerhetskopi|Bekreftet turforhold|Minner fra turene|Felles opplevelser|Sammen om lokale|Utforsker i Flekkefjord|Lokal hodejeger/;
    for (const nav of ['bucketlist', 'sammen', 'region', 'sponsor']) {
      await browser.evaluate(`document.querySelector('[data-nav="${nav}"]')?.click()`);
      await sleep(450);
      const view = await browser.evaluate(`JSON.stringify({
        title: (document.querySelector('.screen-title')?.textContent || '').trim(),
        leaks: (document.body.textContent.match(new RegExp(${JSON.stringify(leakRe.source)})) || [])
      })`).then(JSON.parse);
      results['view_' + nav] = view;
      expect(view.leaks.length === 0, 'no Norwegian UI leaks in «' + nav + '» in EN, got ' + JSON.stringify(view));
      await browser.evaluate(`document.querySelector('[data-back]')?.click()`);
      await sleep(350);
    }

    // Persistencia tras recarga.
    await browser.reload();
    await browser.waitFor(`!!document.querySelector('[data-jump="underveis"]')`, 15000);
    await sleep(450);
    const reloaded = await browser.evaluate(`JSON.stringify({
      lang: document.documentElement.lang,
      stored: localStorage.getItem('jernhoder_lang'),
      english: document.body.textContent.includes('My profile') || document.body.textContent.includes('Collection')
    })`).then(JSON.parse);
    results.reloaded = reloaded;
    expect(reloaded.lang === 'en' && reloaded.stored === 'en', 'EN should persist after reload, got ' + JSON.stringify(reloaded));
    expect(reloaded.english, 'the welcome screen should stay English after reload');

    // Volver a NO y comprobar que persiste.
    await browser.evaluate(`document.querySelector('[data-jump="profil"]').click()`);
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
    expect(/Min profil/.test(back.title), 'profile title should return to Norwegian, got ' + back.title);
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
    expect(/head hunt|discover the art/i.test(auto.title), 'welcome should be English on auto-detect, got ' + auto.title);
    expect(auto.english, 'welcome CTAs should be English on auto-detect');
    expect(auto.stored === null || auto.stored === 'en', 'auto-detection must not fabricate a manual choice, got ' + auto.stored);
  } finally {
    browser.close();
  }
}

process.exit(checks.finish(results) ? 0 : 1);
