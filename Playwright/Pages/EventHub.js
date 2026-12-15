const { test, expect } = require('@playwright/test');
let ExcelReader = require('../utils/ExcelReader.js');
const { Reusable } = require('./Reusable.js');
const { error } = require('node:console');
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
        this.eventLocation = page.locator('//article[@data-testid="event-card"]//div[2]//div//div[2]//span');
        this.eventPrice = page.locator("//article[@data-testid='event-card']//p[contains(@class,'text-lg') and contains(@class,'font-bold')]");
        this.eventSeatsLeft = page.getByTestId('event-card').getByText(/\b\d+\s+seats?\s+(?:left|available)\b/i);
        this.eventType = page.locator("//article[@data-testid='event-card']//span[contains(@class, 'inline-flex')]");
        this.bookNowBtn = page.locator('//a[@id="book-now-btn"]');

        //ticket page locators
        this.ticketCount = this.page.locator('#ticket-count');
        this.incrementTicket = this.page.locator('#ticket-count + button');
        this.decrementTicket = this.page.locator('#ticket-count')
            .locator('xpath=preceding-sibling::button');

        // Customer details
        this.customerName = this.page.locator('#customerName');
        this.customerEmail = this.page.getByTestId('customer-email');
        this.customerPhone = this.page.locator('#phone');

    // Booking
    this.confirmBooking = this.page.locator('#confirm-booking');
    //after booking
    this.bookingConfiramtion = this.page.locator('//h3[contains(text(), "Booking Confirmed!")]');
    this.bookingRefId = this.page.locator('//span[contains(@class, "booking-ref")]');
    this.bookingID = this.page.locator('//span[@data-testid="booking-id"]')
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

    async getTicketDetails() 
    {
        await test.step('Record the ticket details', async () => {
            const eventDetails = this.page.locator('(//div[contains(@class, "lg:col-span-2 space-y-6")]//div)[2]');
            const eventGrid = this.page.locator("((//div[contains(@class, 'lg:col-span-2 space-y-6')]//div)[2]//div[3])[1]//div//div");

            try {
                const eventName = await eventDetails.locator('h1').innerText();

                let resultGrid = await eventGrid.allInnerTexts();
                let eventDetailsArr = [];

                test.info().annotations.push({
                    type: 'Event Name',
                    description: eventName
                });

                for (const result of resultGrid) {
                    const combinedText = result.split(',').join(' ');
                    const splitValues = combinedText.split('\n').filter(value => value.trim() !== '');

                    const header = splitValues[0].trim();
                    const value = splitValues.slice(1).join(' ').trim();

                    eventDetailsArr.push({
                        header,
                        value
                    });

                    test.info().annotations.push({
                        type: header,
                        description: value
                    });
                }

                //console.log('Event Details:', eventDetailsArr);

            } catch (error) {
                throw new Error('Unable to record the ticket details: ' + error.message);
            }
        });
    }

   async bookTickets(ticketCount) {
    await test.step('Ticket Booking', async () => {
        try {
            if (!Number.isInteger(ticketCount) || ticketCount < 1 || ticketCount > 8) {
                throw new Error('Ticket count must be between 1 and 8');
            }

            let currentCount = Number(await this.ticketCount.innerText());
            
            while (currentCount < ticketCount) {
                await this.incrementTicket.click();
                currentCount = Number(await this.ticketCount.innerText());
            }

            while (currentCount > ticketCount) {
                await this.decrementTicket.click();
                currentCount = Number(await this.ticketCount.innerText());
            }

            await this.customerName.fill(this.testData[0].UserName);
            await this.customerEmail.fill(this.testData[0].UserEmail);
            await this.customerPhone.fill(this.testData[0].PhoneNumber);
            await Reusable.takeScreenshot(this.page, 'Details are Entered');

            if(await this.confirmBooking.isVisible())
            {
                await this.confirmBooking.click();
                await Reusable.takeScreenshot(this.page, 'Ticked is booked');
            }
            

            await test.step('After Booking confirmation', async() =>{
                const referenceID = await this.bookingRefId.innerText();
                await expect(this.bookingConfiramtion).toContainText('Booking Confirmed!');
                if(await this.bookingRefId.isVisible()) 
                {
                    await Reusable.takeScreenshot(this.page, 'Booking Reference ID');
                    test.info().annotations.push({
                        type: 'Booking Reference ID',
                        description: referenceID
                    });
                    //console.log("Booking is confirmed with Reference ID: "+referenceID);
                    const viewBookingsBtn = await this.page.locator("//button[contains(text(), 'View My Bookings')]");
                    const myBookingsURL = 'https://eventhub.rahulshettyacademy.com/bookings';

                    if(viewBookingsBtn.isVisible())
                    {
                        viewBookingsBtn.click();
                        await expect(this.page).toHaveURL(myBookingsURL);
                    }

                    const bookingIDHash = await Reusable.convertStringToNumber(await this.bookingID.innerText());
                    await this.page.locator("//button[contains(text(), 'View Details')]").click();
                    console.log(bookingIDHash);
                    await expect(this.page).toHaveURL(`${myBookingsURL}/${bookingIDHash}`);

                    
                }

            })


        } catch (error) {
            throw new Error('Unable to book tickets: ' + error.message);
        }
    });
}
}
module.exports = { EventHub };