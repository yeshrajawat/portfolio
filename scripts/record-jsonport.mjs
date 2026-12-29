// Records the JSONPort tour by using the live app with its own sample data.
//
//   node scripts/record-jsonport.mjs <folder> wide
//   node scripts/record-jsonport.mjs <folder> square
//   swift scripts/encode-frames.swift <folder> wide 600000     (macOS)
//   swift scripts/encode-frames.swift <folder> square 450000
//
// Then copy the clips to src/assets/jsonport/ as tour-wide.mp4 and tour-square.mp4,
// and the printed start times to src/data/jsonport-tour.ts.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const [, , folder, shape] = process.argv;
if (!folder || !['wide', 'square'].includes(shape)) {
  throw new Error('Usage: record-jsonport.mjs <folder> wide|square');
}
const square = shape === 'square';
const viewport = square ? { width: 680, height: 680 } : { width: 1280, height: 720 };
const frame = 1 / 30;

rmSync(`${folder}/${shape}`, { recursive: true, force: true });
mkdirSync(`${folder}/${shape}`, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({
  viewport,
  deviceScaleFactor: 1.5,
  colorScheme: 'light',
  reducedMotion: 'reduce',
});
page.setDefaultTimeout(5000);
await page.goto('https://jsonport.in', { timeout: 20000 });
await page.waitForTimeout(2500);

const button = (name) => page.getByRole('button', { name, exact: true });

if (square) {
  for (const name of ['Collapse panel', 'Collapse']) {
    await button(name).first().click();
    await page.waitForTimeout(500);
  }
}

// Screenshots don't include the mouse pointer, so draw one.
await page.evaluate(() => {
  const pointer = document.createElement('div');
  pointer.id = 'tour-pointer';
  pointer.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none';
  pointer.innerHTML = `
    <i style="position:absolute;left:-18px;top:-18px;width:36px;height:36px;border-radius:50%;background:#c92c06;opacity:0"></i>
    <svg width="26" height="30" viewBox="0 0 13 15" style="position:absolute;left:-2px;top:-2px;filter:drop-shadow(0 1px 1px #0006)">
      <path d="M1 1v11.2l2.9-2.7 1.9 4.3 2-.9-1.9-4.2H10z" fill="#111" stroke="#fff"/>
    </svg>`;
  document.body.append(pointer);
});

let time = 0;
let position = [viewport.width * 0.6, viewport.height * 0.62];
const frames = [];
const starts = {};

async function shoot(seconds) {
  const file = `${shape}/${String(frames.length).padStart(4, '0')}.jpg`;
  await page.screenshot({ path: `${folder}/${file}`, type: 'jpeg', quality: 96 });
  frames.push(`${file} ${time.toFixed(4)}`);
  time += seconds;
}

function drawPointer([x, y], pressed = 0) {
  return page.evaluate(
    ([x, y, pressed]) => {
      const pointer = document.getElementById('tour-pointer');
      pointer.style.transform = `translate(${x}px,${y}px)`;
      pointer.firstElementChild.style.opacity = pressed;
    },
    [x, y, pressed],
  );
}

async function moveTo(x, y) {
  const [fromX, fromY] = position;
  const distance = Math.hypot(x - fromX, y - fromY);
  const steps = Math.max(8, Math.min(18, Math.round(distance / 38)));
  for (let step = 1; step <= steps; step++) {
    const t = step / steps;
    const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    position = [fromX + (x - fromX) * eased, fromY + (y - fromY) * eased];
    await page.mouse.move(...position);
    await drawPointer(position);
    await shoot(frame);
  }
}

/** Clicks, gives the app `wait` ms to react, then holds the result for `hold` seconds. */
async function click(locator, hold, wait = 600) {
  const target = locator.first();
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  await moveTo(box.x + Math.min(box.width / 2, 90), box.y + box.height / 2);
  await drawPointer(position, 0.35);
  await shoot(0.1);
  await page.mouse.down();
  await page.mouse.up();
  await drawPointer(position);
  await page.waitForTimeout(wait);
  await shoot(hold);
}

async function open(tool) {
  starts[tool] = Number(time.toFixed(3));
  if (tool !== 'Explore') await click(button(tool), 0.45, 900);
}

await drawPointer(position);

await open('Explore');
await shoot(0.4);
await click(button('Sample'), 0.9);
if (!square) {
  await click(page.getByPlaceholder(/Key, value/), 0.2);
  for (const letter of 'email') {
    await page.keyboard.type(letter);
    await page.waitForTimeout(120);
    await shoot(0.11);
  }
  await page.waitForTimeout(400);
  await shoot(1.3);
}
await click(button('Tree'), 0.6);
await click(button('Expand all'), 1.6);

await open('Diff');
await click(button('Load sample'), 0.7);
await click(page.getByRole('button', { name: /Compare/ }).last(), 2.2, 1200);

await open('XML');
await click(button('Sample'), 1.1);
await click(page.getByTitle('Convert this XML to JSON'), 2.2, 1200);
await page.keyboard.press('Escape');
await page.waitForTimeout(400);
await shoot(0.25);

await open('JSON to CSV');
await click(button('Sample'), 0.8);
await click(page.locator('button').filter({ hasText: /^\s*Convert\s*$/ }), 2.2, 1000);

await open('JWT Decoder');
await click(button('Sample'), square ? 0.9 : 2.6, 1000);
if (square) {
  // The decoded token is below the fold at this size.
  position = [400, 450];
  await page.mouse.move(...position);
  await drawPointer(position);
  for (let step = 0; step < 14; step++) {
    await page.mouse.wheel(0, 32);
    await page.waitForTimeout(40);
    await shoot(frame);
  }
  await shoot(2.2);
}

writeFileSync(`${folder}/${shape}.txt`, `${frames.join('\n')}\nend ${time.toFixed(4)}\n`);
console.log(shape, `${time.toFixed(1)}s`, starts);
await browser.close();
