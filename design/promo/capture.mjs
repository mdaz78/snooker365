// Screenshots of the real app at iPhone size, for the promo.
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const here = (p) => new URL(p, import.meta.url).pathname;
const B = 'http://localhost:3100';
const seed = JSON.parse(readFileSync(here('./seed.json'), 'utf8'));
mkdirSync(here('./shots'), { recursive: true });

// Playwright's own Chromium, unless CHROMIUM_PATH names another.
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const phone = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  reducedMotion: 'reduce',
};

async function shoot(context, name, path, before) {
  const page = await context.newPage();
  await page.goto(B + path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  if (before) await before(page);
  await page.waitForTimeout(600);
  await page.screenshot({ path: here(`./shots/${name}.png`) });
  console.log('shot', name, page.url());
  await page.close();
}

// Signed out: the first screen.
const out = await browser.newContext(phone);
await shoot(out, 'signin', '/');
await out.close();

// Signed in as the demo player.
const ctx = await browser.newContext(phone);
await ctx.addCookies(
  seed.cookie.split('; ').map((pair) => {
    const i = pair.indexOf('=');
    return { name: pair.slice(0, i), value: pair.slice(i + 1), url: B };
  }),
);
await shoot(ctx, 'week', '/');
await shoot(ctx, 'drill', '/weeks/8/sessions/s1/drills/2');
await shoot(ctx, 'profile', '/profile', (p) => p.mouse.wheel(0, 0));
await shoot(ctx, 'play', '/play');
await shoot(ctx, 'live', `/play/games/${seed.live}`);
await shoot(ctx, 'knockout', `/play/competitions/${seed.knockout}`);
await shoot(ctx, 'newgame', '/play', async (p) => {
  await p.getByRole('button', { name: 'New game' }).click();
  await p.waitForTimeout(500);
  await p.getByRole('button', { name: 'Alex' }).click();
  await p.getByRole('button', { name: 'Match' }).click();
  await p.getByRole('button', { name: 'Best of 5' }).click();
});
await browser.close();
