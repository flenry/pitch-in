import { expect, test } from '@playwright/test';
import { expectAccessible, expectHouseTypeface } from './a11y';

// Core journey (PRODUCT.md): runs against the candidate release and the live site. Each run creates its own
// sheet, so reruns never collide. Sheet creation is limited per address, so keep sheet creation to one per run.
test('organiser creates a sheet; a parent signs up, swaps and cancels; the organiser sees the list', async ({ page, request, browser }) => {
  const title = `Journey check ${Date.now()}`;

  // G1: create a sheet with two slots (the form starts with Bake stall ×2 and Tidy up ×1).
  await page.goto('/');
  await expectHouseTypeface(page);
  await expectAccessible(page, 'create');
  await page.getByLabel('Title').fill(title);
  await page.getByLabel('Date').fill('2030-03-14');
  await page.getByLabel('Slot 1 name').fill('Bake stall');
  await page.getByLabel('Slot 2 name').fill('Tidy up');
  await expect(page.getByRole('group', { name: 'Slot 1 places' }).locator('output')).toHaveText('2');
  await expect(page.getByRole('group', { name: 'Slot 2 places' }).locator('output')).toHaveText('1');
  await page.getByRole('button', { name: 'Create Sheet' }).click();
  await expect(page.getByText('Organiser view', { exact: true })).toBeVisible();
  const organiserUrl = page.url().split('?')[0]!;
  const shareUrl = (await page.locator('[data-link="Share link for parents"]').textContent())!.trim();
  expect(organiserUrl).toMatch(/\/m\/[a-z0-9]+\/[\w-]{40,}/);
  await expectAccessible(page, 'organiser');

  // G2: a parent claims a place.
  await page.goto(shareUrl);
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
  await expectAccessible(page, 'share');
  await page.getByRole('link', { name: 'Sign up for Bake stall' }).click();
  await expectAccessible(page, 'join');
  await page.getByLabel('Your name').fill('   ');
  await page.getByRole('button', { name: 'Sign Up' }).click();
  await expect(page.getByText('Please type your name')).toBeVisible();
  await expectAccessible(page, 'join with error');
  await page.getByLabel('Your name').fill('Amira');
  await page.getByRole('button', { name: 'Sign Up' }).click();
  await expect(page.getByText('Amira, you’re down for')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Bake stall' })).toBeVisible();
  await expectAccessible(page, 'my place');
  const myUrl = page.url().split('?')[0]!;
  await page.goto(shareUrl);
  await expect(page.getByText('1 of 2 open')).toBeVisible();
  await expect(page.getByText('Amira', { exact: true })).toBeVisible();

  // G2 without JavaScript (first-release scope): a second parent signs up with plain HTML forms.
  // Regression: a no-referrer policy made browsers post `Origin: null`, which Next.js rejected with HTTP 500.
  const noScript = await browser.newContext({ javaScriptEnabled: false, baseURL: new URL(shareUrl).origin });
  const plain = await noScript.newPage();
  await plain.goto(shareUrl);
  await plain.getByRole('link', { name: 'Sign up for Bake stall' }).click();
  await plain.getByLabel('Your name').fill('Ben');
  await plain.getByRole('button', { name: 'Sign Up' }).click();
  await expect(plain.getByText('Ben, you’re down for')).toBeVisible();
  const benUrl = plain.url().split('?')[0]!;

  // G6: calendar file.
  const ics = await request.get(`${shareUrl}/calendar.ics`);
  expect(ics.headers()['content-type']).toContain('text/calendar');
  expect(await ics.text()).toContain('DTSTART;VALUE=DATE:20300314');

  // G4: swap.
  await page.goto(myUrl);
  await page.getByLabel('Move to').selectOption({ label: 'Tidy up (1 open)' });
  await page.getByRole('button', { name: 'Swap' }).click();
  await expect(page.getByRole('heading', { name: 'Tidy up' })).toBeVisible();

  // G3: the now-full slot offers no sign-up.
  await page.goto(shareUrl);
  await expect(page.getByRole('link', { name: 'Sign up for Tidy up' })).toHaveCount(0);

  // G5: the organiser sees Amira under Tidy up, and a wrong key shows nothing.
  await page.goto(organiserUrl);
  await expect(page.getByRole('button', { name: 'Remove Amira from Tidy up' })).toBeVisible();
  const wrong = await (await request.get(organiserUrl.replace(/[\w-]{40,}$/, 'x'.repeat(43)))).text();
  expect(wrong).toContain('doesn’t lead anywhere');
  expect(wrong).not.toContain('Amira');

  // G4: cancel.
  await page.goto(myUrl);
  await page.getByRole('button', { name: 'I Can’t Make It' }).click();
  await expect(page.getByText('Your place has been given up')).toBeVisible();
  await expect(page.getByText('Amira', { exact: true })).toHaveCount(0);
  await plain.goto(benUrl);
  await plain.getByRole('button', { name: 'I Can’t Make It' }).click();
  await expect(plain.getByText('Your place has been given up')).toBeVisible();
  // A retired private link shows the not-found page as plain HTML (no JavaScript) with HTTP 404.
  const retired = await plain.goto(benUrl);
  expect(retired?.status()).toBe(404);
  await expect(plain.getByText('This link doesn’t lead anywhere.')).toBeVisible();
  await noScript.close();
  await page.reload();
  await expect(page.getByText('3 places still open')).toBeVisible();

  const health = await request.get('/api/health');
  expect(health.status()).toBe(200);
  expect(await health.json()).toMatchObject({ status: 'ok', commit: expect.stringMatching(/\S/) });
});
