import { test, expect } from '@playwright/test'
test('member preview is isolated, survives reload and rejects staff actions', async ({
  page,
  browser,
  baseURL,
}) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Men helping/ })).toBeVisible()
  await page.getByRole('button', { name: 'Explore demo' }).click()
  await expect(page.getByRole('heading', { name: /Welcome, Aditya/ })).toBeVisible()
  await page.getByRole('button', { name: 'Add goal' }).click()
  await page.getByLabel('What will you work on?').fill('Private visitor example')
  await page.getByRole('button', { name: 'Save goal' }).click()
  await expect(page.getByText('Private visitor example')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Private visitor example')).toBeVisible()
  for (const [action, payload] of [
    ['demo', { handle: 'admin' }],
    ['register', {}],
    ['setting', { name: 'Community' }],
    ['report', { kind: 'post', id: 1, reason: 'example' }],
  ] as const) {
    const res = await page.request.post('/api', { headers: { Origin: baseURL! }, data: { action, payload } })
    expect(res.status()).toBe(403)
  }
  const other = await browser.newPage({ baseURL })
  await other.goto('/')
  await other.getByRole('button', { name: 'Explore demo' }).click()
  await expect(other.getByRole('heading', { name: /Welcome/ })).toBeVisible()
  await expect(other.getByText('Private visitor example')).toHaveCount(0)
  await other.close()
  await page.getByRole('button', { name: 'End demo' }).click()
  await expect(page.getByRole('button', { name: 'Explore demo' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Explore demo' })).toBeVisible()
})
test('mobile layout and public navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Toggle navigation' }).click()
  await page.getByRole('navigation').getByText('Courses').click()
  await expect(page.getByRole('heading', { name: 'Courses', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Explore', exact: true }).click()
  await expect(page.getByText('Support & care')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
})
test('member can join a challenge and save an opportunity across reloads', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Explore demo' }).click()
  await expect(page.getByRole('heading', { name: /Welcome/ })).toBeVisible()
  await page.goto('/#challenges')
  await page.getByText(/21-Day Communication/).click()
  await page.getByRole('button', { name: 'Join challenge' }).click()
  await page.getByRole('checkbox', { name: /simulation/ }).check()
  await page.getByRole('button', { name: 'Confirm enrolment' }).click()
  await page.getByRole('button', { name: 'Mark complete', exact: true }).first().click()
  await expect(page.getByText('1 of 21 complete')).toBeVisible()
  await page.goto('/#opportunities')
  await page.getByRole('button', { name: 'Save', exact: true }).first().click()
  await expect(page.getByRole('button', { name: 'Unsave' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Unsave' })).toBeVisible()
  await page.locator('aside').getByRole('link', { name: 'My Growth' }).click()
  await expect(page.getByText('1 of 21 complete')).toBeVisible()
  await expect(page.getByText(/Associate product manager/)).toBeVisible()
})
