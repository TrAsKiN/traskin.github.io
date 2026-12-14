// Régénère les screenshots des projets dans src/assets/.
// Usage:  npm run shots          -> tous les projets
//         npm run shots nikke    -> seulement ceux dont la clé contient "nikke"
//
// Pré-requis (une fois) :
//   npm i -D playwright
//   npx playwright install chromium

import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ASSETS = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'assets');

// Source unique : nom de fichier = champ `image` de portfolio.data.ts.
// `prepare` (facultatif) : actions à faire dans la page avant la capture.
const SHOTS = [
  { file: 'lsparadise.png', url: 'https://lsparadise.fr/' },
  { file: 'nikke-tools.png', url: 'https://nikke.traskin.net/fr/' },
  {
    file: 'quand-aerer.png',
    url: 'https://quand-aerer.fr/',
    // Sans adresse, la page est vide : on choisit l'adresse d'exemple du champ.
    prepare: async (page) => {
      await page
        .locator('#address')
        .pressSequentially('12 rue Nationale, Lille', { delay: 80 });
      await page.locator('app-address-field button').first().click();
    },
  },
  { file: 'gerty.png', url: 'https://gerty.lunar-industries.org/' },
  {
    file: 'owl-buvette.png',
    url: 'https://traskin.github.io/owl-buvette/',
    // Le bandeau de cookies du chat Twitch masque une partie de la page.
    prepare: async (page) => {
      await page
        .frameLocator('iframe[src*="twitch.tv/embed"]')
        .getByRole('button', { name: 'Reject' })
        .click();
    },
  },
  // tech-watch : plus en ligne, screenshot manuel.
];

const VIEWPORT = { width: 1920, height: 1080 }; // layout rendu en desktop Full HD
const OUTPUT_WIDTH = 960; // largeur de l'image finale (downscale propre)
const SCALE = OUTPUT_WIDTH / VIEWPORT.width;

const filter = process.argv[2];
const targets = filter
  ? SHOTS.filter((s) => s.file.includes(filter) || s.url.includes(filter))
  : SHOTS;

if (targets.length === 0) {
  console.error(`Aucun projet ne correspond à "${filter}".`);
  process.exit(1);
}

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: VIEWPORT,
  // DSF < 1 : la page se rend en 1920px CSS (layout desktop intact, pas de
  // bascule responsive) mais la capture est downscalée -> image plus légère.
  deviceScaleFactor: SCALE,
});

for (const { file, url, prepare } of targets) {
  const page = await ctx.newPage();
  try {
    // 'load' (pas 'networkidle') : fiable même sur sites à connexions
    // persistantes (websocket, analytics) qui ne deviennent jamais idle.
    await page.goto(url, { waitUntil: 'load', timeout: 30_000 });
    await page.waitForTimeout(2500); // laisse fonts/images/anims se poser
    if (prepare) {
      await prepare(page);
      await page.waitForTimeout(4000); // laisse le résultat s'afficher
    }
    const out = join(ASSETS, file);
    await page.screenshot({ path: out, clip: { x: 0, y: 0, ...VIEWPORT } });
    console.log(`✓ ${file}  <-  ${url}`);
  } catch (err) {
    console.error(`✗ ${file}  <-  ${url}\n  ${err.message}`);
  } finally {
    await page.close();
  }
}

await browser.close();
