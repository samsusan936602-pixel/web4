import fs from 'node:fs';
import path from 'node:path';
import { expect, type Page, test } from '@playwright/test';

const screenshotDir = path.join(process.cwd(), 'output', 'launch-readiness');
const dateStamp = '2026-07-07';
const cleanserPath = '/products/cerave-hydrating-cleanser-3337875597180';
const blockedCopy = [
  'backend pending',
  'demo account',
  'demo checkout',
  'demo order',
  'supplier feed',
  'sourcePageUrl',
  'sourceDomain',
  'candidateStatus',
  'reviewNote'
];

const pages = [
  '/',
  '/categories/cleansers',
  cleanserPath,
  '/checkout',
  '/account',
  '/orders',
  '/help',
  '/contact',
  '/returns',
  '/policies/privacy',
  '/policies/terms',
  '/policies/returns'
];

const viewports = [
  { name: 'desktop', width: 1440, height: 1000 },
  { name: 'mobile', width: 390, height: 844 }
];

async function seedCart(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem('aurelia-labs-cart-v1', JSON.stringify([{
      productId: 'OBF-CLN-3337875597180',
      variantId: 'OBF-3337875597180-1',
      sku: 'OBF-3337875597180',
      title: 'CeraVe Hydrating Cleanser',
      quantity: 1,
      unitPrice: 28,
      currency: 'USD',
      image: '/images/products/real/cerave-hydrating-cleanser-3337875597180-front.png',
      selectedOptions: { Size: '236 ml' }
    }]));
  });
}

async function assertNoHorizontalOverflow(page: Page) {
  await expect.poll(() => page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth <= root.clientWidth + 1;
  })).toBe(true);
}

async function assertVisibleImagesLoaded(page: Page) {
  const unloaded = await page.evaluate(async () => {
    const visible = (element: Element) => {
      const rect = element.getBoundingClientRect();
      const style = window.getComputedStyle(element);
      return rect.width > 1 && rect.height > 1 && style.visibility !== 'hidden' && style.display !== 'none';
    };
    const failures: string[] = [];
    for (const image of Array.from(document.images).filter(visible)) {
      if (!image.naturalWidth || !image.naturalHeight) failures.push(image.currentSrc || image.src || image.alt);
    }
    const backgrounds = Array.from(document.querySelectorAll<HTMLElement>('*'))
      .filter(visible)
      .map((element) => window.getComputedStyle(element).backgroundImage)
      .filter((value) => value && value !== 'none' && value.includes('url('))
      .map((value) => value.replace(/^url\(["']?/, '').replace(/["']?\)$/, ''));
    await Promise.all(backgrounds.map((src) => new Promise<void>((resolve) => {
      const image = new Image();
      image.onload = () => resolve();
      image.onerror = () => {
        failures.push(src);
        resolve();
      };
      image.src = src;
    })));
    return failures;
  });
  expect(unloaded).toEqual([]);
}

async function assertNoBlockedCopy(page: Page) {
  const bodyText = await page.locator('body').innerText();
  for (const phrase of blockedCopy) {
    expect(bodyText.toLowerCase()).not.toContain(phrase.toLowerCase());
  }
}

async function assertNoObviousTextOverlap(page: Page) {
  const overlaps = await page.evaluate(() => {
    const topVisible = (element: HTMLElement) => {
      const rect = element.getBoundingClientRect();
      const x = Math.min(Math.max(rect.left + rect.width / 2, 0), window.innerWidth - 1);
      const y = Math.min(Math.max(rect.top + rect.height / 2, 0), window.innerHeight - 1);
      const top = document.elementFromPoint(x, y);
      return Boolean(top && (top === element || element.contains(top) || top.contains(element)));
    };
    const elements = Array.from(document.querySelectorAll<HTMLElement>('h1,h2,h3,p,strong,a'))
      .filter((element) => {
        const rect = element.getBoundingClientRect();
        const style = window.getComputedStyle(element);
        return rect.width > 2 && rect.height > 2 && style.display !== 'none' && style.visibility !== 'hidden' && topVisible(element);
      });
    const failures: string[] = [];
    for (let i = 0; i < elements.length; i += 1) {
      for (let j = i + 1; j < elements.length; j += 1) {
        const a = elements[i];
        const b = elements[j];
        if (a.contains(b) || b.contains(a)) continue;
        const ar = a.getBoundingClientRect();
        const br = b.getBoundingClientRect();
        const x = Math.max(0, Math.min(ar.right, br.right) - Math.max(ar.left, br.left));
        const y = Math.max(0, Math.min(ar.bottom, br.bottom) - Math.max(ar.top, br.top));
        if (x * y > 24) failures.push(`${a.tagName}:${a.textContent?.trim().slice(0, 30)} / ${b.tagName}:${b.textContent?.trim().slice(0, 30)}`);
      }
    }
    return failures.slice(0, 5);
  });
  expect(overlaps).toEqual([]);
}

async function assertFocusableControl(page: Page) {
  const controls = page.locator('a[href],button,input,select,textarea').filter({ visible: true });
  await expect(controls.first()).toBeVisible();
  await controls.first().focus();
  await expect(controls.first()).toBeFocused();
}

async function assertPageReady(page: Page) {
  await assertNoHorizontalOverflow(page);
  await assertVisibleImagesLoaded(page);
  await assertNoBlockedCopy(page);
  await assertNoObviousTextOverlap(page);
  await assertFocusableControl(page);
}

test.describe('static launch readiness visual gate', () => {
  test.beforeAll(() => {
    fs.mkdirSync(screenshotDir, { recursive: true });
  });

  for (const viewport of viewports) {
    for (const route of pages) {
      test(`${viewport.name} ${route} is launch-ready`, async ({ page }) => {
        await seedCart(page);
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(route);
        await assertPageReady(page);
      });
    }
  }

  test('cart drawer open state is launch-ready', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Add to cart' }).first().click();
    await expect(page.getByRole('complementary').filter({ hasText: 'Your routine' })).toBeVisible();
    await assertPageReady(page);
  });

  test('home product shelf keeps editorial card rhythm', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('/');
    await assertPageReady(page);
    const rhythm = await page.evaluate(() => {
      const firstCard = document.querySelector<HTMLElement>('.formula-wall-grid .product-card');
      const firstImage = firstCard?.querySelector<HTMLElement>('.card-media');
      const firstTitle = firstCard?.querySelector<HTMLElement>('h3');
      const firstDescription = firstCard?.querySelector<HTMLElement>('p');
      const railCard = document.querySelector<HTMLElement>('.protocol-track .protocol-line');
      if (!firstCard || !firstImage || !firstTitle || !firstDescription || !railCard) return null;
      const imageRect = firstImage.getBoundingClientRect();
      const railRect = railCard.getBoundingClientRect();
      const trackStyle = window.getComputedStyle(railCard.parentElement as HTMLElement);
      const titleStyle = window.getComputedStyle(firstTitle);
      const descriptionStyle = window.getComputedStyle(firstDescription);
      return {
        imageRatio: Number((imageRect.width / imageRect.height).toFixed(2)),
        titleClamp: titleStyle.webkitLineClamp,
        descriptionClamp: descriptionStyle.webkitLineClamp,
        railWidth: Math.round(railRect.width),
        railHeight: Math.round(railRect.height),
        railOverflowX: trackStyle.overflowX
      };
    });
    expect(rhythm).toMatchObject({
      titleClamp: '2',
      descriptionClamp: '2'
    });
    expect(rhythm?.imageRatio).toBeGreaterThan(0.75);
    expect(rhythm?.imageRatio).toBeLessThan(0.95);
    expect(rhythm?.railWidth).toBeGreaterThanOrEqual(220);
    expect(rhythm?.railHeight).toBeGreaterThanOrEqual(420);
    expect(rhythm?.railHeight).toBeLessThanOrEqual(660);
    expect(rhythm?.railOverflowX).toBe('hidden');
  });

  test('required launch screenshots are saved', async ({ page }) => {
    test.setTimeout(240_000);
    const shots = [
      ['/', 'home-desktop', { width: 1440, height: 1000 }],
      ['/', 'home-mobile', { width: 390, height: 844 }],
      ['/account', 'account-desktop', { width: 1440, height: 1000 }],
      ['/checkout', 'checkout-mobile', { width: 390, height: 844 }],
      ['/policies/privacy', 'policy-privacy-desktop', { width: 1440, height: 1000 }],
      ['/categories/cleansers', 'category-cleansers-desktop', { width: 1440, height: 1000 }],
      [cleanserPath, 'pdp-desktop', { width: 1440, height: 1000 }],
      ['/orders', 'orders-desktop', { width: 1440, height: 1000 }],
      ['/help', 'help-desktop', { width: 1440, height: 1000 }],
      ['/contact', 'contact-desktop', { width: 1440, height: 1000 }],
      ['/returns', 'returns-desktop', { width: 1440, height: 1000 }],
      ['/policies/terms', 'policy-terms-desktop', { width: 1440, height: 1000 }],
      ['/policies/returns', 'policy-returns-desktop', { width: 1440, height: 1000 }]
    ] as const;
    for (const [route, name, viewport] of shots) {
      await seedCart(page);
      await page.setViewportSize(viewport);
      await page.goto(route);
      await assertPageReady(page);
      await page.screenshot({ path: path.join(screenshotDir, `${dateStamp}-${name}.png`), fullPage: true });
    }
  });
});
