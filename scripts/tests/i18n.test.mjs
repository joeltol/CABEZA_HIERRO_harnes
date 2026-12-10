// i18n: cambio NO → EN → NO, persistencia tras recarga y textos clave traducidos.
// Usage: node i18n.test.mjs <file-url> [port-offset]
import { createChecks, openBrowser, sleep } from './lib/cdp.mjs';

const APP = process.argv[2];
if (!APP) throw new Error('usage: node i18n.test.mjs <file-url> [port-offset]');
const PORT = 9350 + (Number(process.argv[3]) || 0);

const checks = createChecks();
const { expect } = checks;
const results = { app: APP };

const browser = await openBrowser({ url: APP, port: PORT });

// 1. Noruego por defecto.
const initial = await browser.evaluate(`JSON.stringify({
  lang: document.documentElement.lang,
  nav: document.body.textContent.includes('Min samling'),
  stored: localStorage.getItem('jernhoder_lang')
})`).then(JSON.parse);
results.initial = initial;
expect(initial.lang === 'nb-NO', 'default lang should be nb-NO, got ' + initial.lang);
expect(initial.nav, 'default UI should be Norwegian');
expect(initial.stored === null || initial.stored === 'no', 'no stored language by default, got ' + initial.stored);

// 2. Selector NO / EN en Min profil.
await browser.evaluate(`document.querySelector('[data-jump="profil"]').click()`);
await sleep(450);
const before = await browser.evaluate(`JSON.stringify({
  title: document.querySelector('.screen-title')?.textContent || '',
  no: !!document.querySelector('[data-set-lang="no"]'),
  en: !!document.querySelector('[data-set-lang="en"]'),
  milestones: document.body.textContent.includes('Milepæler')
})`).then(JSON.parse);
results.before = before;
expect(/Min profil/.test(before.title), 'profile title should be Norwegian, got ' + before.title);
expect(before.no && before.en, 'NO / EN selector should be visible in Min profil');
expect(before.milestones, 'Milestones should be present in Norwegian');

// 3. EN instantáneo, sin recargar.
await browser.evaluate(`document.querySelector('[data-set-lang="en"]').click()`);
await sleep(500);
const en = await browser.evaluate(`JSON.stringify({
  lang: document.documentElement.lang,
  stored: localStorage.getItem('jernhoder_lang'),
  title: document.querySelector('.screen-title')?.textContent || '',
  milestones: document.body.textContent.includes('Milestones'),
  ratings: document.body.textContent.includes('My ratings')
})`).then(JSON.parse);
results.en = en;
expect(en.lang === 'en', 'document lang should be en, got ' + en.lang);
expect(en.stored === 'en', 'localStorage should store en');
expect(/My profile/.test(en.title), 'profile title should be English, got ' + en.title);
expect(en.milestones, 'Milestones should be translated');
expect(en.ratings, 'My ratings should be translated');

// 4. Navegación y filtros en inglés (F9: Område / Status / Adkomst / Nær meg).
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

// 5. Persistencia tras recarga.
await browser.reload();
await browser.waitFor(`!!document.querySelector('[data-jump="underveis"]')`, 15000);
await sleep(450);
const reloaded = await browser.evaluate(`JSON.stringify({
  lang: document.documentElement.lang,
  stored: localStorage.getItem('jernhoder_lang'),
  english: document.body.textContent.includes('My collection')
})`).then(JSON.parse);
results.reloaded = reloaded;
expect(reloaded.lang === 'en', 'EN should persist after reload, got ' + reloaded.lang);
expect(reloaded.stored === 'en', 'localStorage should persist en after reload');
expect(reloaded.english, 'nav should stay English after reload');

// 6. Volver a NO.
await browser.evaluate(`document.querySelector('[data-jump="profil"]').click()`);
await sleep(450);
await browser.evaluate(`document.querySelector('[data-set-lang="no"]').click()`);
await sleep(450);
const back = await browser.evaluate(`JSON.stringify({
  lang: document.documentElement.lang,
  stored: localStorage.getItem('jernhoder_lang'),
  title: document.querySelector('.screen-title')?.textContent || ''
})`).then(JSON.parse);
results.back = back;
expect(back.lang === 'nb-NO', 'document lang should return to nb-NO, got ' + back.lang);
expect(back.stored === 'no', 'localStorage should return to no');
expect(/Min profil/.test(back.title), 'profile title should return to Norwegian, got ' + back.title);

const exceptions = browser.events.filter(event => event.method === 'Runtime.exceptionThrown');
results.exceptions = exceptions.length;
expect(exceptions.length === 0, 'page threw ' + exceptions.length + ' exception(s)');

browser.close();
process.exit(checks.finish(results) ? 0 : 1);
