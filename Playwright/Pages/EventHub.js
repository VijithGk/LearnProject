const { test, expect } = require('@playwright/test');
let ExcelReader = require('../utils/ExcelReader.js');
const { Reusable } = require('./Reusable.js');
class EventHub
{
    constructor(page)
    {
        this.page = page;
        this.testData = ExcelReader.getTestData('TestData.xlsx', 'Sheet1');
        this.homeBtn = page.getByTestId('nav-home');
        this.eventsBtn = page.getByTestId('nav-events');
        this.myBookingsBtn = page.getByTestId('nav-bookings');
        this.loginEmailText = page.getByTestId('user-email-display');
        this.logoutBtn = page.getByTestId('logout-btn');
        this.adminBtn = page.getByRole('button', { name: 'Admin', exact: true });
        this.adminNavigation = page.getByRole('navigation');
        this.adminManageEvents = this.adminNavigation.getByRole('link', { name: 'Manage Events', exact: true });
        this.adminManageBookings = this.adminNavigation.getByRole('link', { name: 'Manage Bookings', exact: true });
        
        //Event hub home page buttons
        this.browseEvtBtn = page.locator('//span[contains(text(), "Browse Events")]');
        this.myBookingHomeBtn = page.locator('//button[contains(text(), "My Bookings")]');
        this.exAllEvntBtn = page.locator('//button[contains(text(), "Explore All Events")]');
    }

    async validateHighlightsPannel()
    {
        await test.step('Validate the highlights panel buttons for visibility', async () => {
            try{
                await expect(this.homeBtn).toBeVisible();
                await expect(this.eventsBtn).toBeVisible();
                await expect(this.myBookingsBtn).toBeVisible();
                if(await this.adminBtn.isVisible())
                {
                    await expect(this.adminBtn).toBeVisible();
                    await this.adminBtn.click();
                    await expect(this.adminManageEvents).toBeVisible();
                    await expect(this.adminManageBookings).toBeVisible();
                }
                await expect(this.loginEmailText).toHaveText(this.testData[0].UserEmail);
                await expect(this.logoutBtn).toBeVisible();
                await Reusable.takeScreenshot(this.page, '03-dashboard-validation');
            }catch(error)
            {
                throw new Error("Failed to validate highlights panel: " + error.message);
            }
        });
    }

    async validateHomePageButtons()
    {
        try{
            await expect(this.browseEvtBtn).toBeVisible();
            await Reusable.takeScreenshot(this.browseEvtBtn, 'browse-button');
            await expect(this.myBookingHomeBtn).toBeVisible();
            await expect(this.exAllEvntBtn).toBeVisible();
            await Reusable.takeScreenshot(this.exAllEvntBtn, 'explore-all-events')
        }catch(error)
        {
            throw new Error('Buttons were not visible: '+error.message);
        }
    }
}
module.exports = { EventHub };