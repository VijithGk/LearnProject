const { test } = require('@playwright/test');
const { Login } = require('../Pages/Login.js');
const { EventHub } = require('../Pages/EventHub.js');

test.describe('EventHub Login', () => {
    let loginPage;
    let eventHubPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new Login(page);
        eventHubPage = new EventHub(page);
    });

    test('logs in to EventHub', async ({ page }) => {
        await loginPage.navigateToLoginPage();
        await loginPage.login();
        await eventHubPage.validateHighlightsPannel();
        await eventHubPage.validateHomePageButtons();
        //await eventHubPage.eventsNavigation();
        await eventHubPage.bookFeaturedEvent('Concert', 2500);
        await eventHubPage.getTicketDetails();
        await eventHubPage.bookTickets(3);
    });
});
