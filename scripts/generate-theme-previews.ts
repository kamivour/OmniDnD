import { mkdir, readdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

/**
 * Small JPEG previews of each painted theme background, for the Settings theme picker. Painting
 * every full scene (blur and noise filters) in the picker made scrolling lag on phones; a decoded
 * photo is cheap. Re-run after changing a theme's background: npm run generate:previews
 */

const OUT = new URL('../src/theme/art/previews/', import.meta.url);
const WIDTH = 480;
const HEIGHT = 300;

const { THEMES } = await import('../src/theme/themes.ts');

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const server = await createServer({ logLevel: 'silent', server: { port: 0 } });
await server.listen();
const url = server.resolvedUrls?.local[0];
if (!url) throw new Error('The dev server gave no local address');

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 800, height: 600 },
    deviceScaleFactor: 1,
  });
  await page.goto(url, { waitUntil: 'networkidle' });
  for (const { id } of THEMES) {
    // Painted exactly like the picker's swatch: theme colour under its background, covering.
    const painted = await page.evaluate(
      ([theme, width, height]) => {
        document.getElementById('omni-preview')?.remove();
        const box = document.createElement('div');
        box.id = 'omni-preview';
        box.dataset.theme = theme;
        Object.assign(box.style, {
          position: 'fixed',
          left: '0',
          top: '0',
          zIndex: '2147483647',
          width: `${width}px`,
          height: `${height}px`,
          backgroundColor: 'var(--omni-bg)',
          backgroundImage: 'var(--omni-bg-image)',
          backgroundSize: 'cover',
        });
        document.body.append(box);
        return getComputedStyle(box).getPropertyValue('--omni-bg-image').trim() !== 'none';
      },
      [id, WIDTH, HEIGHT] as const,
    );
    if (!painted) continue;
    await page.waitForTimeout(300);
    await page.locator('#omni-preview').screenshot({
      path: fileURLToPath(new URL(`${id}.jpg`, OUT)),
      type: 'jpeg',
      quality: 78,
      animations: 'disabled',
    });
    console.log(`${id}.jpg`);
  }
} finally {
  await browser.close();
  await server.close();
}

console.log(`${(await readdir(OUT)).length} previews in src/theme/art/previews/`);
