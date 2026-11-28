import { expect, test } from '@playwright/test';

// Core journey (PRODUCT.md): runs against the candidate release and the live site. Each run creates its own
// sheet, so reruns never collide. Sheet creation is limited per address, so keep sheet creation to one per run.
test('organiser creates a sheet; a parent signs up, swaps and cancels; the organiser sees the list', async ({ page, request }) => {
  const title = `Journey check ${Date.now()}`;

  // G1: create a sheet with two slots.
  await page.goto('/');
  await page.getByLabel('What is it for?').fill(title);
  await page.getByLabel('Date').fill('2030-03-14');
  await page.getByLabel('Slot 1 name').fill('Bake stall');
  await page.getByLabel('Slot 1 places').fill('2');
  await page.getByLabel('Slot 2 name').fill('Tidy up');
  await page.getByLabel('Slot 2 places').fill('1');
  await page.getByRole('button', { name: 'Create sheet' }).click();
  await expect(page.getByText('Organiser view', { exact: true })).toBeVisible();
  const organiserUrl = page.url().split('?')[0]!;
  const shareUrl = await page.getByLabel('Share link for parents').inputValue();
  expect(organiserUrl).toMatch(/\/m\/[a-z0-9]+\/[\w-]{40,}/);

  // G2: a parent claims a place.
  await page.goto(shareUrl);
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
  await page.getByLabel('Your name for Bake stall').fill('Amira');
  await page.getByLabel('Your name for Bake stall').press('Enter');
  await expect(page.getByRole('heading', { name: /Amira, you’re down for Bake stall/ })).toBeVisible();
  const myUrl = page.url();
  await page.goto(shareUrl);
  await expect(page.getByText('1 of 2 places left')).toBeVisible();
  await expect(page.getByText('Amira', { exact: true })).toBeVisible();

  // G6: calendar file.
  const ics = await request.get(`${shareUrl}/calendar.ics`);
  expect(ics.headers()['content-type']).toContain('text/calendar');
  expect(await ics.text()).toContain('DTSTART;VALUE=DATE:20300314');

  // G4: swap, then cancel.
  await page.goto(myUrl);
  await page.getByLabel('Move to').selectOption({ label: 'Tidy up (1 left)' });
  await page.getByRole('button', { name: 'Swap to this slot' }).click();
  await expect(page.getByRole('heading', { name: /you’re down for Tidy up/ })).toBeVisible();

  // G3: the now-full slot cannot be claimed again (no sign-up form is offered).
  await page.goto(shareUrl);
  await expect(page.getByLabel('Your name for Tidy up')).toHaveCount(0);

  // G5: the organiser sees Amira under Tidy up and a wrong key shows nothing.
  await page.goto(organiserUrl);
  await expect(page.getByRole('button', { name: 'Remove Amira from Tidy up' })).toBeVisible();
  const wrong = await (await request.get(organiserUrl.replace(/[\w-]{40,}$/, 'x'.repeat(43)))).text();
  expect(wrong).toContain('doesn’t lead anywhere');
  expect(wrong).not.toContain('Amira');

  await page.goto(myUrl);
  await page.getByRole('button', { name: /give up my place/ }).click();
  await expect(page.getByText('Your place has been given up')).toBeVisible();
  await expect(page.getByText('Amira', { exact: true })).toHaveCount(0);
  await expect(page.getByText('3 places still open')).toBeVisible();

  // Health of the running release.
  const health = await request.get('/api/health');
  expect(health.status()).toBe(200);
  expect(await health.json()).toMatchObject({ status: 'ok', commit: expect.stringMatching(/\S/) });
});
