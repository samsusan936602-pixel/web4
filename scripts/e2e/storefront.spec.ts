import { expect, type Page, test } from '@playwright/test';

const cleanserPath = '/products/cerave-hydrating-cleanser-3337875597180';
const cartLine = {
  productId: 'OBF-CLN-3337875597180',
  variantId: 'OBF-3337875597180-1',
  sku: 'OBF-3337875597180',
  title: 'CeraVe Hydrating Cleanser',
  quantity: 1,
  unitPrice: 28,
  currency: 'USD',
  image: '/images/products/open-beauty-facts/cerave-hydrating-cleanser-3337875597180-front.jpg',
  selectedOptions: { Size: '236 ml' }
};

async function seedCart(page: Page) {
  await page.addInitScript((line) => {
    window.localStorage.setItem('aurelia-labs-cart-v1', JSON.stringify([line]));
  }, cartLine);
}

async function expectNoHorizontalOverflow(page: Page) {
  await expect.poll(() => page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth <= root.clientWidth + 1;
  })).toBe(true);
}

test('homepage cart to static checkout confirmation and order lookup journey works', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Add to cart' }).first().click();
  await expect(page.getByRole('complementary').filter({ hasText: 'Your routine' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(window.localStorage.getItem('aurelia-labs-cart-v1') || '[]').length)).toBeGreaterThan(0);
  await page.getByPlaceholder('Promo code').fill('AURELIA10');
  await page.locator('.cart-tools button').click({ force: true });
  await expect(page.getByText(/discount applied/i)).toBeVisible();
  await page.getByRole('link', { name: /continue to checkout/i }).click();
  await expect(page.getByRole('heading', { name: /1 items/i })).toBeVisible();
  await page.waitForTimeout(500);

  await page.getByRole('textbox', { name: 'Email' }).fill('customer@example.com');
  await page.getByRole('textbox', { name: 'First name' }).fill('Ari');
  await page.getByRole('textbox', { name: 'Last name' }).fill('Stone');
  await page.getByRole('textbox', { name: 'Address' }).fill('100 Aurelia Way');
  await page.getByRole('textbox', { name: 'City' }).fill('Los Angeles');
  await page.getByRole('textbox', { name: 'ZIP' }).fill('90001');
  await page.getByRole('textbox', { name: 'Promo code' }).fill('AURELIA10');
  await expect(page.getByRole('textbox', { name: 'Email' })).toHaveValue('customer@example.com');
  await page.getByRole('button', { name: /continue/i }).click();
  await expect(page.getByText(/shipping address/i)).toBeVisible();
  await page.getByRole('button', { name: /continue/i }).click();
  await page.getByText('Expedited').click();
  await page.getByRole('button', { name: /continue/i }).click();
  await expect(page.getByText(/payment unavailable/i)).toBeVisible();
  await page.getByRole('button', { name: /save order review/i }).click();

  await expect(page.getByRole('heading', { name: /order received/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /contact support/i })).toBeVisible();
  const savedOrder = await page.evaluate(() => JSON.parse(window.localStorage.getItem('aurelia-labs-demo-order-v1') || 'null'));
  expect(savedOrder.orderNumber).toMatch(/^AL-\d{4}-/);

  await page.goto('/orders');
  await page.getByRole('textbox', { name: /order number/i }).fill(savedOrder.orderNumber);
  await page.getByRole('textbox', { name: 'Email' }).fill(savedOrder.email);
  await page.getByRole('button', { name: /look up order/i }).click();
  await expect(page.getByText(/order review found in this browser/i)).toBeVisible();
  await expect(page.getByText(savedOrder.orderNumber)).toBeVisible();
});

test('account register recovery privacy request and logout flows work', async ({ page }) => {
  await page.goto('/account');

  await page.locator('.account-mode-tabs button', { hasText: 'register' }).click({ force: true });
  await expect(page.getByRole('heading', { name: /create account/i })).toBeVisible();
  await page.getByLabel('First name').fill('New');
  await page.getByLabel('Last name').fill('Customer');
  await page.getByRole('textbox', { name: 'Email' }).fill('new@example.com');
  await page.getByLabel('Password').fill('12345678');
  await page.getByRole('button', { name: /create account/i }).click();
  await expect(page.getByRole('heading', { name: /hello, new/i })).toBeVisible();
  await expect(page.getByText(/account saved in this browser/i)).toBeVisible();
  await page.getByRole('button', { name: /save access\/delete request/i }).click();
  await expect(page.getByText(/browser-only privacy request saved/i)).toBeVisible();
  await page.getByRole('button', { name: /log out/i }).click();

  await page.getByRole('button', { name: 'recovery' }).click();
  await page.getByRole('textbox', { name: 'Email' }).fill('new@example.com');
  await page.getByRole('button', { name: /prepare recovery email/i }).click();
  await expect(page.getByText(/recovery instructions prepared/i)).toBeVisible();
});

test('privacy center and adverse event intake expose validation and local success states', async ({ page }) => {
  await page.goto('/policies/privacy');
  await page.getByLabel(/global privacy control/i).check();
  await page.getByRole('button', { name: /save privacy choices/i }).click({ force: true });
  await expect.poll(() => page.evaluate(() => window.localStorage.getItem('aurelia-labs-privacy-consent-v1'))).toContain('gpcSignal');

  await page.goto('/policies/product-issue-reporting');
  await page.getByRole('button', { name: /save product issue report/i }).click();
  await expect(page.getByText(/lot code is required/i)).toBeVisible();
  await page.getByLabel('Lot code').fill('LOT-2026-A');
  await page.getByLabel('Date used').fill('2026-07-06');
  await page.getByLabel('Email').fill('care@example.com');
  await page.getByLabel('Description').fill('Customer reported redness after first cosmetic use.');
  await page.getByLabel(/privacy notice/i).check();
  await page.getByRole('button', { name: /save product issue report/i }).click();
  await expect(page.getByText(/product issue report saved in this browser/i)).toBeVisible();
});

test('contact and returns support routes validate and save browser-only requests', async ({ page }) => {
  await page.goto('/contact');
  await expectNoHorizontalOverflow(page);
  await page.getByRole('button', { name: /save support request/i }).click();
  await expect(page.getByText(/choose a support topic/i)).toBeVisible();
  await page.getByRole('textbox', { name: 'Email' }).fill('care@example.com');
  await page.getByLabel('Topic').selectOption('Product question');
  await page.getByLabel('Message').fill('I have a question about a product texture.');
  await page.getByLabel(/static form saves/i).check();
  await page.getByRole('button', { name: /save support request/i }).click();
  await expect(page.getByText(/support request saved in this browser/i)).toBeVisible();

  await page.goto('/returns');
  await expectNoHorizontalOverflow(page);
  await page.getByRole('button', { name: /save return request/i }).click();
  await expect(page.getByText(/order number is required/i)).toBeVisible();
  await page.getByRole('textbox', { name: /order number/i }).fill('AL-2026-1001');
  await page.getByRole('textbox', { name: 'Email' }).fill('care@example.com');
  await page.getByLabel('Reason').selectOption('Unopened item no longer needed');
  await page.getByLabel('Condition').selectOption('Unopened');
  await page.getByRole('button', { name: /save return request/i }).click();
  await expect(page.getByText(/return request saved in this browser/i)).toBeVisible();
});

test('enhanced homepage filters and routine builder update the local storefront state', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Filter', exact: true }).click();
  const filterDialog = page.getByRole('dialog', { name: /filter products/i });
  await filterDialog.getByRole('button', { name: 'Serums' }).click();
  await filterDialog.getByRole('button', { name: 'sensitive' }).click();
  await filterDialog.getByRole('button', { name: 'hydration feel' }).click();
  await filterDialog.getByRole('button', { name: 'Serum', exact: true }).click();
  await filterDialog.getByLabel(/fragrance-free only/i).check();
  await filterDialog.getByLabel(/max price/i).fill('60');
  await filterDialog.getByLabel(/sort/i).selectOption('best-match');
  await filterDialog.getByRole('button', { name: /show/i }).click();

  await expect(page).toHaveURL(/category=serums/);
  await expect(page).toHaveURL(/concern=hydration-feel/);
  await expect(page).toHaveURL(/fragranceFree=true/);
  await expect(page.getByLabel(/active filters/i)).toContainText('Fragrance-free');

  const routineBuilder = page.getByLabel('Routine builder');
  await routineBuilder.getByLabel(/skin type/i).selectOption('combination');
  await routineBuilder.getByLabel(/concern/i).selectOption('daily-buildup');
  await routineBuilder.getByRole('button', { name: /add routine to cart/i }).click();
  await expect(page.getByRole('complementary').filter({ hasText: 'Your routine' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(window.localStorage.getItem('aurelia-labs-cart-v1') || '[]').length)).toBeGreaterThanOrEqual(3);
});

test('PDP complete routine and category enhanced filters remain interactive', async ({ page }) => {
  await page.goto(cleanserPath);
  await expect(page.getByRole('heading', { name: /why it is in the edit/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: /pairs well with/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: /complete the routine/i })).toBeVisible();
  await page.getByRole('button', { name: /add complete routine/i }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(window.localStorage.getItem('aurelia-labs-cart-v1') || '[]').length)).toBeGreaterThanOrEqual(3);

  await page.goto('/categories/cleansers');
  await page.getByLabel('Sort').selectOption('routine-order');
  await page.getByLabel('Skin type').selectOption('normal');
  await page.getByLabel('Concern').selectOption('daily-buildup');
  await page.getByLabel('Max price').fill('35');
  await expect(page).toHaveURL(/sort=routine-order/);
  await expect(page).toHaveURL(/skinType=normal/);
  await page.getByRole('button', { name: /quick view/i }).first().click();
  await expect(page.getByRole('dialog', { name: /quick view/i })).toBeVisible();
});

test('guide and ingredient content routes connect education back to shopping', async ({ page }) => {
  await page.goto('/guides');
  await expect(page.getByRole('heading', { name: /routine and category notes/i })).toBeVisible();
  await page.getByRole('link', { name: /The cleanse, layer, moisturize routine/i }).click();
  await expect(page).toHaveURL(/\/guides\/cleanse-layer-moisturize/);
  await expect(page.getByRole('heading', { name: 'The cleanse, layer, moisturize routine' })).toBeVisible();
  await expect(page.locator('.editorial-chip-row').getByRole('link', { name: 'Cleansers' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Glycerin/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /CeraVe Hydrating Cleanser/i })).toBeVisible();

  await page.goto('/ingredients');
  await expect(page.getByRole('heading', { name: /INCI signals/i })).toBeVisible();
  await page.getByRole('link', { name: /Glycerin/i }).first().click();
  await expect(page).toHaveURL(/\/ingredients\/glycerin/);
  await expect(page.getByRole('heading', { name: 'Glycerin' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Build for a hydrated skin feel/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /CeraVe Hydrating Cleanser/i })).toBeVisible();
});

test('desktop discovery pages avoid horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const path of ['/', cleanserPath, '/categories/cleansers', '/guides', '/guides/cleanse-layer-moisturize', '/ingredients', '/ingredients/glycerin']) {
    await page.goto(path);
    await expectNoHorizontalOverflow(page);
  }
});

test('PDP sticky add-to-cart, category quick view, and mobile reduced-motion states render', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'AURELIA LABS' })).toBeVisible();
  await expect(page.getByText(/an edited beauty shop for thoughtful routines/i)).toBeVisible();
  await expect(page.getByRole('contentinfo').getByRole('link', { name: /ingredient standards/i })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.goto(cleanserPath);

  await expect(page.getByText(/ingredient snapshot/i)).toBeVisible();
  await expect(page.getByText(/^Brand$/i)).toBeVisible();
  await expect(page.getByText(/complete the routine/i)).toBeVisible();
  await expect(page.getByText('Directions', { exact: true })).toBeVisible();
  await expect(page.getByText(/batch traceability/i)).toBeVisible();
  await expect(page.getByLabel(/sticky add to cart/i)).toBeVisible();
  await page.getByLabel(/sticky add to cart/i).getByRole('button', { name: /add/i }).click({ force: true });
  await expect(page.getByLabel(/sticky add to cart/i).getByText(/added to cart/i)).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.goto('/categories/cleansers');
  await expectNoHorizontalOverflow(page);
  await page.getByRole('button', { name: /quick view/i }).first().click();
  await expect(page.getByRole('dialog', { name: /quick view/i })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: /quick view/i })).toHaveCount(0);
});
