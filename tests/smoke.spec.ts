import { test, expect } from '@playwright/test'

/**
 * Smoke tests for the Bucktown Bulls Youth Baseball static site.
 *
 * The site is a faithful static copy of the club's WordPress site, with the
 * theme's demo content removed and the FFC footer standard, six policy pages
 * and a cookie notice added.
 */

const PAGES = [
  { path: '/', h1: /That’s Bucktown/i },
  { path: '/about-us/', h1: /About Us/i },
  { path: '/events/', h1: /Events/i },
  { path: '/contact/', h1: /Contact/i },
  { path: '/blog/', h1: /Our Blog/i },
  {
    path: '/2025/05/27/why-every-student-athlete-should-serve-their-community/',
    h1: /Student-Athlete/i,
  },
]

const POLICIES = [
  { path: '/privacy-policy/', title: /Privacy Policy/i },
  { path: '/cookie-policy/', title: /Cookie Policy/i },
  { path: '/terms-of-service/', title: /Terms of Service/i },
  { path: '/donation-policy/', title: /Donation Policy/i },
  { path: '/vulnerability-disclosure-policy/', title: /Vulnerability Disclosure Policy/i },
  { path: '/security-acknowledgements/', title: /Security Acknowledgements/i },
]

test.describe('Site pages', () => {
  for (const p of PAGES) {
    test(`${p.path} renders with the club name and its heading`, async ({ page }) => {
      await page.goto(p.path)
      await expect(page).toHaveTitle(/Bucktown Bulls Youth Baseball/i)
      await expect(page.getByRole('heading', { name: p.h1, level: 1 })).toBeVisible()
    })
  }

  test('home page describes youth baseball in Buckeye, AZ', async ({ page }) => {
    await page.goto('/')
    // The hero text fades in via the theme's entrance animation, so assert on
    // the rendered text rather than on visibility at load.
    await expect(page.locator('body')).toContainText('Based in Buckeye, AZ')
  })

  test('contact page has an email link', async ({ page }) => {
    await page.goto('/contact/')
    await expect(
      page.locator('a[href^="mailto:info@bucktownbullsbaseball.org"]').first()
    ).toBeVisible()
  })

  test('no theme demo content is published', async ({ page }) => {
    for (const p of PAGES) {
      await page.goto(p.path)
      const body = (await page.locator('body').innerText()).toLowerCase()
      for (const demo of ['lorem ipsum', 'runclub', 'running club', 'denpasar', 'john doe']) {
        expect(body, `${p.path} contains "${demo}"`).not.toContain(demo)
      }
    }
  })

  test('home page has no console errors on load', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    await page.goto('/')
    expect(errors).toEqual([])
  })
})

test.describe('FFC footer standard', () => {
  test('footer says "Supported by" Free For Charity and never "A project of"', async ({ page }) => {
    await page.goto('/')
    const footer = page.locator('footer.ffc-footer')
    await expect(footer).toContainText('Supported by Free For Charity')
    await expect(footer).not.toContainText('A project of')
    await expect(footer.getByRole('link', { name: 'Supported Charity Login' })).toHaveAttribute(
      'href',
      'https://freeforcharity.org/hub/'
    )
  })

  test('footer links all six policy pages', async ({ page }) => {
    await page.goto('/')
    const links = page.locator('footer.ffc-footer .ffc-footer__links a')
    await expect(links).toHaveCount(7)
  })

  test('cookie notice appears and stays dismissed', async ({ page }) => {
    await page.goto('/')
    const notice = page.locator('#ffc-cookie')
    await expect(notice).toBeVisible()
    await page.locator('#ffc-cookie-ok').click()
    await expect(notice).toBeHidden()
    await page.goto('/about-us/')
    await expect(page.locator('#ffc-cookie')).toBeHidden()
  })
})

test.describe('Policy pages', () => {
  for (const p of POLICIES) {
    test(`${p.path} renders`, async ({ page }) => {
      await page.goto(p.path)
      await expect(page).toHaveTitle(p.title)
      await expect(page.getByRole('heading', { name: p.title, level: 1 })).toBeVisible()
      await expect(page.locator('footer.ffc-footer')).toBeVisible()
    })
  }
})
