const { test } = require('@playwright/test');
const { Login } = require('../Pages/Login.js');
const { EventHub } = require('../Pages/EventHub.js');

test.describe('EventHub Login', () => {
    let loginPage;
    let EventHubPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new Login(page);
        EventHubPage = new EventHub(page);
    });

    test('logs in to EventHub', async ({ page }) => {
        await loginPage.navigateToLoginPage();
        await loginPage.login();
        await EventHubPage.validateHighlightsPannel();
    });
});
