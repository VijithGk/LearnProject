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
        this.viewAllBtn = page.locator('//a[contains(text(), "View all")]');

        //booking page locators
        this.eventNames = page.locator('//article[@data-testid="event-card"]//h3');
        this.eventDate = page.locator('//article[@data-testid="event-card"]//div[contains(@class,"space-y-1.5")]//div[1]//span');
        this. eventLocation = page.locator('//article[@data-testid="event-card"]//div[2]//div//div[2]//span');
        this.eventPrice = page.locator("//article[@data-testid='event-card']//p[contains(@class,'text-lg') and contains(@class,'font-bold')]");
        this.eventSeatsLeft = page.getByTestId('event-card').getByText(/\b\d+\s+seats?\s+(?:left|available)\b/i);
        this.eventType = page.locator("//article[@data-testid='event-card']//span[contains(@class, 'inline-flex')]");
        this.bookNowBtn = page.locator('//a[@id="book-now-btn"]');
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

    async eventsNavigation()
    {
        await test.step('Navigate to Events page', async() => {
            try{
                let eventsUrl = 'https://eventhub.rahulshettyacademy.com/events';

                const events = [this.eventsBtn, this.browseEvtBtn, this.exAllEvntBtn, this.viewAllBtn];
                for (const event of events) {
                    await expect(event).toBeVisible();
                    await event.click();
                    await Reusable.takeScreenshot(this.page, 'events-page');
                    await expect(this.page).toHaveURL(eventsUrl);

                    await this.homeBtn.click();
                    await Reusable.takeScreenshot(this.page, 'home-page');
                    await expect(this.page).toHaveURL('https://eventhub.rahulshettyacademy.com/');
                }
            }catch(error)
            {
                throw new Error('Failed to navigate to Events page: '+error.message);
            }
        })
    }

    async getEventDetails()
    {
        let eventNames = await this.eventNames.allTextContents();
        let eventDates = await this.eventDate.allTextContents();
        let eventLocations = await this.eventLocation.allTextContents();
        let eventPrices = await Reusable.convertDollarToNumber(await this.eventPrice.allTextContents());
        let eventSeatLeft = await Reusable.convertStringToNumber(await this.eventSeatsLeft.allTextContents());
        let eventTypes = await this.eventType.allTextContents();

        return { eventNames, eventDates, eventLocations, eventPrices, eventSeatLeft, eventTypes };
    }

    async bookFeaturedEvent(eventType, eventPrice)
    {
        await test.step('Book events from featured list', async () => {
            const eventCards = this.page.getByTestId('event-card');
            const matchingCards = [];
            const cardCount = await eventCards.count();

            for (let index = 0; index < cardCount; index++) {
                const card = eventCards.nth(index);
                if (await card.getByText(eventType, { exact: true }).count() === 0) {
                    continue;
                }

                const priceText = await card.locator('p.text-lg.font-bold').innerText();
                const currentPrice = await Reusable.convertDollarToNumber(priceText);
                if (currentPrice === Number(eventPrice)) {
                    matchingCards.push(card);
                }
            }

            if (matchingCards.length !== 1) {
                throw new Error(
                    `Expected one ${eventType} event priced at $${eventPrice}, found ${matchingCards.length}`
                );
            }

            const eventCard = matchingCards[0];
            const seatsText = await eventCard
                .getByText(/\b\d+\s+seats?\s+(?:left|available)\b/i)
                .innerText();
            const seatsAvailable = await Reusable.convertStringToNumber(seatsText);
            if (seatsAvailable <= 0) {
                throw new Error(`${eventType} event has no seats available`);
            }
            await Reusable.takeScreenshot(this.page, 'Featured Events');
            await eventCard.getByRole('link', { name: 'Book Now', exact: true }).click();
        });
    }
}
module.exports = { EventHub };