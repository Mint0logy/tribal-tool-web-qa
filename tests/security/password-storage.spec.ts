import { expect, test } from '../fixtures'
import { login } from '../utils/login'

test.describe('Security', () => {
  test('does not store the password in the browser after login', async ({
    page,
    logger,
  }) => {
    await login(page, logger)

    await test.step('Verify the password is not exposed in the URL', async () => {
      const password = process.env.TEST_PASSWORD
      expect(password).toBeTruthy()
      expect(page.url()).not.toContain(password!)
    })

    await test.step('Verify the password is not stored in browser storage or cookies', async () => {
      const password = process.env.TEST_PASSWORD!

      const browserData = await page.evaluate(() => ({
        localStorage: JSON.stringify(localStorage),
        sessionStorage: JSON.stringify(sessionStorage),
      }))
      const cookies = await page.context().cookies()

      expect(browserData.localStorage).not.toContain(password)
      expect(browserData.sessionStorage).not.toContain(password)

      for (const cookie of cookies) {
        expect(cookie.value).not.toContain(password)
      }

      logger.log('Password was not found in browser storage or cookies')
    })
  })
})
