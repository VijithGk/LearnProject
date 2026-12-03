const{ test, expect } = require('@playwright/test');
const { Login } = require('../Pages/Login.js');
const { TestData } = require('../TestData/TestData.xls');

test.describe('EventHub Login', () => {
    let loginPage;
    let testData;

    test.beforeEach(async ({ page }) => {
        loginPage = new Login(page);
        testData = TestData.getTestData('LoginData.xlsx', 'TestData');
    })

    test.step('Navigate to EventHub Login Page', async () => {
        await loginPage.navigateToLoginPage();
    });

    test.step('Login to EventHub', async () => {
        await loginPage.login();
    });
});
