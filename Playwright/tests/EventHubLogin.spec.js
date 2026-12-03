const { test } = require('@playwright/test');
const { Login } = require('../Pages/Login.js');

test.describe('EventHub Login', () => {
    let loginPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new Login(page);
    });

    test('logs in to EventHub', async ({ page }) => {
        await loginPage.navigateToLoginPage();
        await loginPage.login();
        await page.waitForTimeout(5000); // Wait for 5 seconds to observe the result
    });
});
