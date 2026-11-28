import { expect, test } from '../fixtures'
import { login } from '../utils/login'
import { logout } from '../utils/logout'

test.use({
  storageState: {
    cookies: [],
    origins: [],
  },
})

test.describe('Security', () => {
  test('invalidates the previous session after logout', async ({ browser, page, logger }) => {
    await login(page, logger)

    const storageState = await page.context().storageState()
    const baseURL = new URL(page.url()).origin

    await test.step('Verify the saved session grants access before logout', async () => {
      const savedSession = await browser.newContext({ baseURL, storageState })
      try {
        const savedSessionPage = await savedSession.newPage()
        await savedSessionPage.goto('/account/subscription')
        await expect(savedSessionPage).toHaveURL(/\/account\/subscription(?:[/?#]|$)/)
      } finally {
        await savedSession.close()
      }
    })

    await test.step('Log out from the original session', async () => {
      await logout(page, logger)
      await expect(page).toHaveURL(/\/login(?:[/?#]|$)/)
    })

    await test.step('Verify the saved session no longer grants access', async () => {
      const savedSession = await browser.newContext({ baseURL, storageState })
      try {
        const savedSessionPage = await savedSession.newPage()
        await savedSessionPage.goto('/account/subscription')
        await expect(savedSessionPage).toHaveURL(/\/login(?:[/?#]|$)/)
      } finally {
        await savedSession.close()
      }
    })
  })
})
