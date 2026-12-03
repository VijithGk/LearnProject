import { test, expect } from '@playwright/test';
import { TestData } from '../TestData/TestData.xls';
class Login 
{
    constructor(page)
    {
        this.page = page;
        this.testData = TestData.getTestData('LoginData.xlsx', 'TestData');
        this.emailInput = page.locator('//input[@id="email"]');
        this.passwordInput = page.locator('//input[@id="password"]');
        this.submitbutton = page.locator('//button[@type="submit"]');
    }
    
    async navigateToLoginPage()
    {
        await test.step('Navigate to EventHub Login Page', async () => {
            await this.page.goto(this.testData[0].URL);
        });
    }

    async login()
    {
        
        await test.step('Login to EventHub', async () => {
            try {
                await this.emailInput.fill(this.testData[0].Email);
                await this.passwordInput.fill(this.testData[0].Password);
                await this.submitbutton.click();
                await expect(this.page).toHaveURL(this.testData[0].URL);
            } catch (error) {
                throw new Error(`Failed to login: ${error.message}`);
            }
        });
    }
}

module.exports = { Login };