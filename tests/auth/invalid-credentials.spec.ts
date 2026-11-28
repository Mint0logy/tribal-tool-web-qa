import { randomUUID } from 'node:crypto'
import { expect, test } from '../fixtures'

test.use({
  storageState: {
    cookies: [],
    origins: [],
  },
})

test.describe('Authentication', () => {
  const cases = [
    { name: 'valid email and invalid password', invalidEmail: false, invalidPassword: true },
    { name: 'invalid email and valid password', invalidEmail: true, invalidPassword: false },
    { name: 'invalid email and invalid password', invalidEmail: true, invalidPassword: true },
  ]

  for (const { name, invalidEmail, invalidPassword } of cases) {
    test(`rejects login with ${name}`, async ({ page, logger }) => {
      const email = process.env.TEST_USERNAME
      const password = process.env.TEST_PASSWORD

      if (!email || !password) {
        throw new Error('TEST_USERNAME and TEST_PASSWORD are required for invalid credentials tests')
      }

      const incorrectEmail = `${randomUUID()}@example.invalid`
      const incorrectPassword = `invalid-${randomUUID()}`

      await test.step('Submit invalid credentials', async () => {
        logger.log(`Testing login with ${name}`)
        await page.goto('/login')
        await page.getByLabel(/email|e-mail|username|nazwa użytkownika/i)
          .fill(invalidEmail ? incorrectEmail : email)
        await page.getByLabel(/hasło|password/i)
          .fill(invalidPassword ? incorrectPassword : password)
        await page.getByRole('button', { name: /zaloguj|sign in|log in/i }).click()
      })

      await test.step('Verify login is rejected', async () => {
        await expect(page.getByRole('alert').filter({
          hasText: /nieprawidłowy email lub hasło|invalid (?:email|credentials)/i,
        })).toBeVisible()
        await expect(page).toHaveURL(/\/login(?:[/?#]|$)/)
      })

      await test.step('Verify the protected page remains inaccessible', async () => {
        await page.goto('/account/subscription')
        await expect(page).toHaveURL(/\/login(?:[/?#]|$)/)
      })
    })
  }
})
