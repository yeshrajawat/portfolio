import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const files = readdirSync('dist', { recursive: true, encoding: 'utf8' });
const pages = files
  .filter((file) => file.endsWith('.html'))
  .map((file) => `/${file.replaceAll('\\', '/').replace(/index\.html$/, '')}`);
const policy = readFileSync('public/_headers', 'utf8').match(/Content-Security-Policy: (.+)/)![1];

/** Serves pages with the live security policy and records anything that goes wrong. */
async function watch(page: Page) {
  const problems: string[] = [];
  await page.route('**/*', async (route) => {
    const request = route.request();
    if (new URL(request.url()).hostname !== 'localhost') {
      problems.push(`Request to another site: ${request.url()}`);
      return route.abort();
    }
    if (request.resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    return route.fulfill({
      response,
      headers: { ...response.headers(), 'content-security-policy': policy },
    });
  });
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  page.on('pageerror', (error) => problems.push(error.message));
  return problems;
}

for (const path of pages) {
  test.describe(path, () => {
    test('loads cleanly with one h1 and a description', async ({ page }) => {
      const problems = await watch(page);
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{15,}/);
      await page.evaluate(() => document.fonts.ready);
      expect(problems).toEqual([]);
    });

    test('does not scroll sideways', async ({ page }) => {
      await page.goto(path);
      for (const width of [360, 768, 1280, 1920]) {
        await page.setViewportSize({ width, height: 800 });
        const overflow = await page.evaluate(() => {
          const limit = document.documentElement.clientWidth;
          return [...document.querySelectorAll('body *')]
            .filter((el) => !el.closest('pre') && !el.closest('.sr-only'))
            .filter((el) => el.getBoundingClientRect().right > limit + 1)
            .map((el) => el.outerHTML.slice(0, 120));
        });
        expect(overflow, `at ${width}px`).toEqual([]);
      }
    });

    for (const colorScheme of ['light', 'dark'] as const) {
      test(`has no accessibility violations in ${colorScheme} mode`, async ({ page }) => {
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        await page.goto(path);
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' ')}`)).toEqual([]);
      });
    }

    test('opens only links to other sites in a new tab', async ({ page, baseURL }) => {
      await page.goto(path);
      const links = await page.$$eval('a[href]', (all) =>
        all.map((link) => ({ href: (link as HTMLAnchorElement).href, target: (link as HTMLAnchorElement).target })),
      );
      for (const { href, target } of links) {
        const external = href.startsWith('http') && new URL(href).origin !== baseURL;
        expect(target, href).toBe(external ? '_blank' : '');
      }
    });

    test('has working internal links', async ({ page, request, baseURL }) => {
      await page.goto(path);
      const hrefs = await page.$$eval('a[href]', (links) =>
        links.map((link) => (link as HTMLAnchorElement).href),
      );
      for (const href of new Set(hrefs)) {
        const url = new URL(href);
        if (url.origin !== baseURL) continue;
        const response = await request.get(url.pathname);
        // The preview server answers /404.html itself with a 404 status.
        if (url.pathname !== '/404.html') expect(response.status(), href).toBe(200);
        if (url.hash) expect(await response.text(), href).toContain(`id="${url.hash.slice(1)}"`);
      }
    });
  });
}

const posts = pages.filter((path) => /^\/blog\/.+/.test(path));

test('gives every page its own title and description for search results', async ({ page }) => {
  const seen = new Set<string>();
  for (const path of pages.filter((path) => path !== '/404.html')) {
    await page.goto(path);
    const title = await page.title();
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(title.length, title).toBeLessThanOrEqual(60);
    expect(description!.length, path).toBeLessThanOrEqual(160);
    expect(seen.has(title) || seen.has(description!), `${path} repeats another page`).toBe(false);
    seen.add(title).add(description!);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://yeshrajawat.com${path}`);
  }
});

for (const path of posts) {
  test(`describes ${path} to search engines and shared links`, async ({ page, request }) => {
    await page.goto(path);
    const image = await page.locator('meta[property="og:image"]').getAttribute('content');
    const response = await request.get(new URL(image!).pathname);
    expect(response.headers()['content-type']).toBe('image/jpeg');
    const size = await page.evaluate(async (src) => {
      const picture = new Image();
      picture.src = src;
      await picture.decode();
      return [picture.naturalWidth, picture.naturalHeight];
    }, new URL(image!).pathname);
    expect(size).toEqual([1200, 630]);

    const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    const [article, breadcrumbs] = data['@graph'];
    expect(article).toMatchObject({ '@type': 'BlogPosting', image, headline: await page.locator('h1').innerText() });
    expect(breadcrumbs.itemListElement).toHaveLength(3);

    const missing = await page.$$eval('.prose img', (all) => all.filter((img) => !img.getAttribute('alt')).length);
    expect(missing, 'pictures without a description').toBe(0);
    await expect(page.getByRole('complementary', { name: 'Read next' }).getByRole('link')).toHaveCount(2);
  });
}

test('marks the section being read in the contents list', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/blog/building-jsonport/');
  const contents = page.getByRole('navigation', { name: 'In this post' });
  await expect(contents.locator('[aria-current]')).toHaveText('Background');
  await contents.getByRole('link', { name: 'What went wrong' }).click();
  await expect(contents.locator('[aria-current]')).toHaveText('What went wrong');
  await expect(contents).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(contents).toBeHidden();
});

test('shows the main content without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'What I can build' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Software Engineer', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy email' })).toBeHidden();
  await context.close();
});

test('shows the finished timeline when motion is reduced', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.timeline-line')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.timeline-line')).toHaveCSS('transform', 'none');
});

test('grows the timeline line while scrolling', async ({ page }) => {
  await page.goto('/');
  const height = () =>
    page.locator('.timeline-line').evaluate((line) => line.getBoundingClientRect().height);
  const before = await height();
  await page.locator('#experience li').last().scrollIntoViewIfNeeded();
  await expect.poll(height).toBeGreaterThan(before + 100);
});

test('makes each homepage section one screen long', async ({ page }) => {
  await page.goto('/');
  for (const [width, height] of [[1280, 720], [1440, 900], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    const sections = await page.$$eval('.page', (elements) =>
      elements.map((el) => [el.textContent!.trim().slice(0, 20), el.getBoundingClientRect().height]),
    );
    expect(sections.length).toBeGreaterThanOrEqual(7);
    const wrong = sections.filter(([, actual]) => Math.abs(Number(actual) - height) > 4);
    expect(wrong, `at ${width}x${height}`).toEqual([]);
  }
});

test('brings the menu back when scrolling up', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const menu = page.getByRole('navigation', { name: 'Main' });
  for (const [width, height] of [[390, 844], [1280, 720]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => scrollTo(0, 2500));
    await expect(menu).not.toBeInViewport();
    await page.evaluate(() => scrollTo(0, 2300));
    await expect(menu).toBeInViewport({ ratio: 1 });
    await menu.getByRole('link', { name: 'Projects' }).click();
    await expect(menu).not.toBeInViewport();
  }
});

test.describe('JSONPort tour', () => {
  test.beforeEach(async ({ page }) => {
    const plays = await page.evaluate(() =>
      document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028"'),
    );
    test.skip(!plays, 'This browser has no H.264 support');
  });
  const time = (page: Page) => page.locator('#jsonport-tour video').evaluate((v: HTMLVideoElement) => v.currentTime);

  test('plays when scrolled to, switches tools and pauses', async ({ page }) => {
    const problems = await watch(page);
    await page.goto('/');
    await page.locator('#jsonport-tour').scrollIntoViewIfNeeded();
    await expect.poll(() => time(page)).toBeGreaterThan(0.3);
    const tab = page.getByRole('button', { name: /^XML/ });
    await tab.click();
    await expect(tab).toHaveAttribute('aria-current', 'true');
    await expect.poll(() => time(page)).toBeGreaterThan(12.6);
    await page.getByRole('button', { name: 'Pause' }).click();
    const stopped = await time(page);
    await page.waitForTimeout(400);
    expect(await time(page)).toBe(stopped);
    expect(problems).toEqual([]);
  });

  test('plays on phones that send no picture before playback starts', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    // iPhones behave like this, and the tests don't run on one.
    await page.addInitScript(() => {
      const played = new WeakSet<EventTarget>();
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        played.add(this);
        return play.call(this);
      };
      addEventListener('loadeddata', (event) => played.has(event.target!) || event.stopImmediatePropagation(), true);
    });
    await page.goto('/');
    const screen = page.locator('.tour-screen');
    await screen.scrollIntoViewIfNeeded();
    await expect.poll(() => time(page)).toBeGreaterThan(0.3);
    expect((await screen.boundingBox())!.width).toBeGreaterThan(350);
  });

  test('offers Play when the phone refuses to start by itself', async ({ page }) => {
    await page.addInitScript(() => {
      let tapped = false;
      addEventListener('pointerdown', () => (tapped = true), true);
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        if (tapped) return play.call(this);
        return Promise.reject(new DOMException('Not allowed', 'NotAllowedError'));
      };
    });
    await page.goto('/');
    await page.locator('#jsonport-tour').scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: 'Play', exact: true }).click();
    await expect.poll(() => time(page)).toBeGreaterThan(0.3);
  });

  test('stays still until asked when motion is reduced', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.locator('#jsonport-tour').scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await expect(page.locator('#jsonport-tour video')).toBeHidden();
    const tab = page.getByRole('button', { name: /^Diff/ });
    await tab.click();
    await expect(tab).toHaveAttribute('aria-current', 'true');
    expect(await page.locator('#jsonport-tour video').evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  });
});

test('shows the JSONPort recording large on wide screens', async ({ page }) => {
  for (const [width, height] of [[1280, 720], [1440, 900], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const box = await page.locator('.tour-screen').boundingBox();
    expect(box!.width, `at ${width}x${height}`).toBeGreaterThan(width * 0.55);
  }
});

test('keeps the JSONPort picture if the recording fails to load', async ({ page }) => {
  await page.route('**/*.mp4', (route) => route.abort());
  await page.goto('/');
  await page.locator('#jsonport-tour').scrollIntoViewIfNeeded();
  await expect(page.locator('.tour-tab').first()).toBeDisabled();
  await expect(page.locator('#jsonport-tour video')).toBeHidden();
});

test('copies the email address', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Copy email' });
  test.skip((await button.count()) === 0, 'CONTACT_EMAIL is not set');
  await button.click();
  await expect(page.getByRole('status')).toHaveText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    await button.getAttribute('data-email'),
  );
});

test('publishes no phone number or template text', () => {
  const text = files
    .filter((file) => /\.(html|xml|js|txt)$/.test(file))
    .map((file) => readFileSync(join('dist', file), 'utf8'))
    .join('\n');
  expect(text).not.toMatch(/href="tel:|\+91[\s-]?\d/);
  expect(text).not.toMatch(/Pedro|Tech Innovators|San Francisco|lorem ipsum/i);
});
