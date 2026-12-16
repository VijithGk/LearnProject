const { test, expect } = require('@playwright/test');
const ExcelReader = require('../utils/ExcelReader.js');
const { Reusable } = require('./Reusable.js');
class Login 
{
    constructor(page)
    {
        this.page = page;
        this.testData = ExcelReader.getTestData('TestData.xlsx', 'Sheet1');
        this.emailInput = page.locator('//input[@id="email"]');
        this.passwordInput = page.locator('//input[@id="password"]');
        this.submitbutton = page.locator('//button[@type="submit"]');
    }
    
    async navigateToLoginPage()
    {
        await test.step('Navigate to EventHub Login Page', async () => {
            await this.page.goto(this.testData[0].URL);
            await Reusable.takeScreenshot(this.page, '01-login-page');
        });
    }

    async login()
    {
        
        await test.step('Login to EventHub', async () => {
            try {
                await this.emailInput.fill(this.testData[0].UserEmail);
                await this.passwordInput.fill(this.testData[0].UserPassword);
                await Reusable.takeScreenshot(this.page, '01b-login-credentials-entered');
                await this.submitbutton.click();
                await Reusable.takeScreenshot(this.page, '02-after-login');
                //await expect(this.page).toHaveURL(this.testData[0].URL);
            } catch (error) {
                throw new Error(`Failed to login: ${error.message}`);
            }
        });
    }
}

module.exports = { Login };