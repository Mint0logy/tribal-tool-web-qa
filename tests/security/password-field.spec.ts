import {expect, test} from '../fixtures'

test.describe('Security', () => {
    test('checks that the password field is masked using type=password', async ({ page, logger }) => {
        await test.step('Navigate to the login page', async () => {
            logger.log('Navigating to the login page')
            await page.goto('/login')
        })
        
        await test.step('Check that the password field is masked', async () => {
            logger.log('Checking that the password field is masked')
            const passwordField = page.getByLabel(/password|hasło/i)

            await expect(passwordField).toBeVisible()
            await expect(passwordField).toHaveAttribute('type', 'password')
            logger.log('Field have correct type')
        })
    })
})