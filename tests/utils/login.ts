import type { Page } from '@playwright/test'
import { expect, test, type TestLogger } from '../fixtures.js'

const getRequiredEnv = (name: string): string => {
  const value = process.env[name]

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`)
  }

  return value
}

export const login = async (
  page: Page,
  logger: TestLogger,
  returnTo = '/account/subscription'
): Promise<void> => {
  logger.log('Login flow started')

  try {
    const username = getRequiredEnv('TEST_USERNAME')
    const password = getRequiredEnv('TEST_PASSWORD')

    await test.step('Open the login page', async () => {
      await page.goto('/login')
    })

    await test.step('Enter login credentials', async () => {
      await page
        .getByLabel(/email|e-mail|username|nazwa użytkownika/i)
        .fill(username)

      await page.getByLabel(/hasło|password/i).fill(password)
    })

    await test.step('Submit the login form', async () => {
      await page
        .getByRole('button', { name: /zaloguj|sign in|log in/i })
        .click()
    })

    await test.step('Verify login completed', async () => {
      await expect(page).not.toHaveURL(/\/login(?:[/?#]|$)/, { timeout: 2_000 })
      await expect(page).toHaveURL(/\/account\/subscription(?:[/?#]|$)/)
    })
    
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    logger.log(`Login flow failed: ${message}`)
    throw error
  }
}