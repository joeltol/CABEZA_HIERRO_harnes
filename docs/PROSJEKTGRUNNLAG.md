# Prosjektgrunnlag · Jernhoder / Hiddenheads

**Status:** levende dokument. Sist oppdatert 2026-12-10 (F2.5). Eier: Christian Sunde.
Alle beslutninger i denne fila er førende for design, kode og tilbud. Ved tvil vinner
dette dokumentet over muntlige avtaler; endringer føres i beslutningsloggen nederst.

---

## 1. Prinsipp: skulpturen er målet, ikke turen

Jernhoder er en **hodejakt**: man leter etter et fysisk **verk** og registrerer et **funn**
i **samlingen** sin. Turen er bare transportetappen dit.

| Ikke bruk | Bruk |
|---|---|
| tur, turgåer, turforslag | hodejakt, hodejeger, ledetråd |
| turplanlegger, rute | oversikt, kart, funn |
| «Ut på tur» | «Ut på hodejakt» |
| «Pista» | «Ledetråden» |

Konsekvens: all copy, alle knapper og alle skjermnavn skal handle om verket og funnet.
Stier, føre og terreng er støtteinformasjon — ikke produktet.

---

## 2. Hierarki og arkiv (Archivo Maestro)

**Hiddenheads** er paraplyplattformen. Under den ligger prosjekter/kolleksjoner:

| Kolleksjon | Status | Regel |
|---|---|---|
| **Jernhoder Flekkefjord** | `closed` (arkiv) | 107 verk totalt, inkludert **4 uten koordinater**. Lukket for nye verk. Bare korrigeringer/utfylling (`PUT`). |
| Knaben, Åseral, Rødløper | `open` | Nye verk kan opprettes og foreslås. |
| Nye kolleksjoner under Hiddenheads | `open` | Opprettes av `artist`/`admin` via API. |

**Prinsipper for arkivet**

1. **Personvern som standard:** alt nytt starter som **`Kladd`** (`published = 0`).
   Ingenting blir offentlig uten at `artist`/`admin` slår på publisering.
2. **Felt først:** registrering skal fungere uten dekning. Skjema og foto lagres i
   **IndexedDB** på enheten og synkroniseres når nettet er tilbake; sletting fra køen
   skjer **bare etter bekreftet 2xx fra serveren**.
3. **Soft delete:** sletting setter `deleted_at` og logges i `audit_log`. Verket forsvinner
   fra offentlig API og eksport, men kan gjenopprettes av admin.
4. **Respaldo alltid mulig:** `GET /api/admin/export?format=csv|geojson` gir hele det
   ikke-slettede arkivet med koordinater (også de 4 som mangler), kolleksjon og status.
5. **Én kilde til sannhet:** koordinater, navn og foto ligger i MySQL; appen og
   nettsiden leser samme API.

---

## 3. Tilgang og roller

**Tilgangstrapp**

1. **Web uten innlogging:** hele opplevelsen (kart, GPS, funn, samling) virker anonymt i
   nettleseren; framdriften ligger lokalt.
2. **Over til appen (valgfritt):** web lager en engangskode **`FH-XXXX`**; appen løser den
   inn og overtar framdriften. Ingen konto kreves.
3. **Konto (valgfritt):** innlogging gir synkronisering mellom enheter og GDPR-eksport/sletting.
4. **Roller:** bare inviterte brukere får utvidede rettigheter.

| Rolle | Kan | Kan ikke |
|---|---|---|
| `user` | se kart, finne verk, egen samling, melde funn (bloqueado por `pilot_gate` mientras el piloto cerrado esté activo, salvo código) | publisere, redigere, slette, se andres data |
| `pilot` | app completa durante «Lukket pilot» con bypass automático de `pilot_gate` al iniciar sesión | catálogo, Modo Campo, administración |
| `helper` | Modo Campo: enviar **forslag** (koordinater, foto, rapport, nytt verk) + bypass de `pilot_gate` | publisere, redigere, slette, eksportere (403) |
| `artist` | catálogo directo (verk, GPS, tekster, offisielle bilder), godkjenne/avvise forslag, eksportere + bypass de `pilot_gate` | brukere, roller, innstillinger, statistikk (403) |
| `superadmin` | alt `artist` kan + brukere/roller, sletting/oppretting, `pilot_gate`, `features`, statistikk, revisjonslogg | — (aldri slette/degradere siste aktive `superadmin`) |

F19: `admin` → `superadmin` y `visitor` → `user` se migran en `009_roles_and_telemetry.sql`.
Los forslag fra `helper` son siempre `pending` hasta que `artist`/`superadmin` los aprueba;
la aprobación aplica coordenadas/foto sobre el verke y «nytt verk» se crea como **kladd**.
El panel (`admin.html`) muestra KPIs de usuarios, PWA-installasjoner, App vs HTML,
tiempo/días activos, concurrencia (3 min) y serie diaria de 14 días; la telemetría es
anónima (`device_id` UUID, sin IP en claro).

---

## 4. Kontraktsrot (Tilbud 189 000 kr) og avgrensning

Kontrakten består av **Minimumsløsning (15 punkter)** + **10 moduler**. Dette dokumentet
sporer beslutninger mot den; det som ikke står der er ikke bestilt.

| # | Kontraktspunkt | Leveranse / status | Avgrensning |
|---|---|---|---|
| 1 | Prosjektplanlegging | `docs/`, `README.md`, `LEADER.md`, milepæler | ingen ekstern PM-verktøy |
| 2 | Visuell identitet | brandbook, Inter, palett-tokens | ingen ny logo uten avtale |
| 3 | UX-design | 14 skjermer + tester | nye skjermer må inn i beslutningsloggen |
| 4 | UI-design og prototyping | app/web/landing + skisser i `designs/` | — |
| 5 | Teknisk arkitektur | PHP 8.4 + MySQL på Domeneshop, API i `api/` | ingen permanente Node-prosesser |
| 6 | DQRS-integrasjon | **ikke startet** (kun lenker til DQRSocial) | egne QR-koder i senere fase |
| 7 | PWA | manifest, service worker, offline shell, lokale assets | offline kartfliser er ikke bestilt her |
| 8 | Mobilapp iOS/Android | Capacitor-oppsett klart, bygg gjenstår | butikkpublisering krever egne kontoer |
| 9 | Desktop + SEO | `web.html`, metadata, `robots.txt` | sitemap/JSON-LD i senere fase |
| 10 | Kart og GPS | Leaflet + Kartverket, GPS, LOD, funn | turn-by-turn ikke bestilt |
| 11 | Brukerregistrering og progresjon | konto valgfri + sync (F1) | — |
| 12 | Sosial deling | postkort + native share | ikke sosiale feed-funksjoner |
| 13 | Rødløper/Knaben/Åseral | kolleksjoner + lenker til DQRSocial | egne kartlag i senere fase |
| 14 | Christian Sunde-backend | `admin.html` + PHP-API (F2/F2.5) | ingen ekstern CMS |
| 15 | Testing og lansering | 12/12 app-suiter + `npm run test:api` | driftsovervåking i senere fase |
| M1 | Pushvarsler | lokal varsling finnes; Web Push/VAPID i F3 | — |
| M2 | Progresjon og achievements | planlagt (F5) | ingen offentlig ranking |
| M3 | Turbeskrivelser/vurderinger | moderert forslagsflyt forberedt | ikke åpne kommentarer |
| M4 | Utvidede sosiale funksjoner | deling utvidet senere | ikke follow/feed |
| M5 | Gamification | planlagt (F5), «sobrt» nivå | ikke konkurranse |
| M6 | Full statistikk | `analytics_events`/`head_metrics` skjema klart | panel i F6 |
| M7 | Utvidet administrasjon | roller + moderering (F2.5) | ikke multi-tenant |
| M8 | Flerspråklig | `nb` nå; struktur for 1 ekstra språk | ikke automatisk oversettelse |
| M9 | Interaktive opplevelser | avklaring i beslutningslogg | ikke lydspor før avtalt |
| M10 | Eget domene | `jernhoder.no` + SSL (F0) | DNS/e-post hos Domeneshop |

**Grensen for gratis endringer:** korrigering av eksisterende verk/tekst/koordinater er
alltid inkludert. Nye verk i åpne kolleksjoner er inkludert via admin. Nye funksjoner
utover tabellen, ny kolleksjon med eget kartlag, eller ekstra språk krever egen avtale.

---

## 5. Beslutningslogg

Fylles ut i hver runde med Christian. Én rad per beslutning; konsekvens skrives inn FØR
den gjennomføres, slik at tilbudet alltid er sporbart.

| Dato | Tema | Beslutning | Konsekvens for tilbud |
|---|---|---|---|
| 2026-12-10 | Arkivstruktur | Flekkefjord lukkes som arkiv (107 verk, 4 uten koordinater); nye verk havner i åpne kolleksjoner | Innenfor punkt 14/M10; ingen ny kostnad |
| 2026-12-10 | Personvern | Alle nye verk starter som kladd; offline kø i IndexedDB; soft delete | Innenfor punkt 11/14 |
| 2026-12-10 | Roller | `helper` kan bare foreslå; `artist`/`admin` godkjenner | Utvider M7 (moderering) |
| 2026-12-10 | Sprog | «hodejakt/verk/funn/samling» erstatter tur-vokabular | Innenfor punkt 3/4 |
|  |  |  |  |
