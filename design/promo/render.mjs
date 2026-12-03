// Renders promo.html frame by frame, then encodes an MP4. `--stills 1,5,9` renders only those
// seconds as PNGs, for checking.
import { mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';

const here = (p) => new URL(p, import.meta.url).pathname;
const FPS = 30;
const stillsArg = process.argv.indexOf('--stills');
const stills = stillsArg > 0 ? process.argv[stillsArg + 1].split(',').map(Number) : null;

// Playwright's own Chromium, unless CHROMIUM_PATH names another.
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({
  viewport: { width: 1080, height: 1920 },
  deviceScaleFactor: 1,
});
await page.goto('file://' + here('./promo.html'));
await page.evaluate(() => document.fonts.ready);
await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth));

if (stills) {
  mkdirSync(here('./stills'), { recursive: true });
  for (const t of stills) {
    await page.evaluate((t) => window.render(t), t);
    await page.screenshot({ path: here(`./stills/t${t}.png`) });
  }
} else {
  const duration = await page.evaluate(() => window.DURATION);
  rmSync(here('./frames'), { recursive: true, force: true });
  mkdirSync(here('./frames'));
  const total = duration * FPS;
  for (let f = 0; f < total; f++) {
    await page.evaluate((t) => window.render(t), f / FPS);
    await page.screenshot({
      path: here(`./frames/f${String(f).padStart(4, '0')}.jpg`),
      type: 'jpeg',
      quality: 95,
    });
    if (f % 150 === 0) console.log(`frame ${f}/${total}`);
  }
  execFileSync('ffmpeg', [
    '-loglevel',
    'error',
    '-y',
    '-framerate',
    String(FPS),
    '-i',
    here('./frames/f%04d.jpg'),
    '-c:v',
    'libx264',
    '-preset',
    'slow',
    '-crf',
    '18',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    here('./snooker365-promo.mp4'),
  ]);
  console.log('wrote snooker365-promo.mp4');
}
await browser.close();
