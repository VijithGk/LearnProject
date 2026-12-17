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
    this.bookingID = this.page.locator('//span[@data-testid="booking-id"]').first();
    this.viewBookingsBtn = this.page.locator("//button[contains(text(), 'View My Bookings')]")
    this.expectedEventDetails = null;
    this.selectedEventCategory = null;
    this.selectedEventPrice = null;
    }

    bookingDetailField(section, field) {
        return this.page.locator(
            `//h2[normalize-space()="${section}"]/following-sibling::div[1]//div[.//span[normalize-space()="${field}"]]/span[last()]`
        );
    }

    async readBookingDetail(section, field) {
        const value = this.bookingDetailField(section, field);
        await expect(value).toHaveCount(1);
        return (await value.innerText()).trim();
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
            await Reusable.takeScreenshot(this.myBookingHomeBtn, 'my-bookings-button');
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
                for (const [index, event] of events.entries()) {
                    await expect(event).toBeVisible();
                    await event.click();
                    await expect(this.page).toHaveURL(eventsUrl);
                    await Reusable.takeScreenshot(this.page, `events-page-url-validated-${index + 1}`);

                    await this.homeBtn.click();
                    await expect(this.page).toHaveURL('https://eventhub.rahulshettyacademy.com/');
                    await Reusable.takeScreenshot(this.page, `home-page-url-validated-${index + 1}`);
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
            await this.eventsBtn.click();
            await expect(this.page).toHaveURL('https://eventhub.rahulshettyacademy.com/events');
            await expect(this.page.getByRole('heading', { name: 'Upcoming Events' })).toBeVisible();
            const eventCards = this.page.getByTestId('event-card');
            await eventCards.first().waitFor({ state: 'visible' });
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
            this.selectedEventCategory = eventType;
            this.selectedEventPrice = Number(eventPrice);
            const seatsText = await eventCard
                .getByText(/\b\d+\s+seats?\s+(?:left|available)\b/i)
                .innerText();
            const seatsAvailable = await Reusable.convertStringToNumber(seatsText);
            if (seatsAvailable <= 0) {
                throw new Error(`${eventType} event has no seats available`);
            }
            await Reusable.takeScreenshot(this.page, 'Featured Events');
            await Reusable.takeScreenshot(eventCard, 'selected-featured-event-card');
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
                const normalizeHeader = header => {
                    const normalized = header.toLowerCase().replace(/[^a-z0-9]/g, '');
                    if (/category|type/.test(normalized)) return 'Category';
                    if (/date|when/.test(normalized)) return 'Date';
                    if (/time/.test(normalized)) return 'Time';
                    if (/venue|location|place|where/.test(normalized)) return 'Venue';
                    if (/city/.test(normalized)) return 'City';
                    if (/event|title/.test(normalized)) return 'Event';
                    return header;
                };

                test.info().annotations.push({
                    type: 'Event Name',
                    description: eventName
                });

                for (const result of resultGrid) {
                    const splitValues = result.split('\n').filter(value => value.trim() !== '');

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

                this.expectedEventDetails = {
                    ...Object.fromEntries(
                        eventDetailsArr.map(({ header, value }) => [normalizeHeader(header), value])
                    ),
                    Event: eventName,
                    Category: this.selectedEventCategory
                };
                await Reusable.takeScreenshot(this.page, 'event-ticket-details');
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
                await expect(this.bookingConfiramtion).toContainText('Booking Confirmed!');
                await Reusable.takeScreenshot(this.page, 'after-booking-confirmation');
                const referenceID = await this.bookingRefId.innerText();
                if(await this.bookingRefId.isVisible()) 
                {
                    await Reusable.takeScreenshot(this.bookingRefId, 'Booking Reference ID');
                    test.info().annotations.push({
                        type: 'Booking Reference ID',
                        description: referenceID
                    });
                    //console.log("Booking is confirmed with Reference ID: "+referenceID);

                    const myBookingsURL = 'https://eventhub.rahulshettyacademy.com/bookings';

                    await expect(this.viewBookingsBtn).toBeVisible();
                    await this.viewBookingsBtn.click();
                    await expect(this.page).toHaveURL(myBookingsURL);
                    await expect(this.bookingID).toBeVisible();
                    await Reusable.takeScreenshot(this.page, 'view-my-bookings-url-validated');

                    const bookingIDHash = await Reusable.convertStringToNumber(await this.bookingID.innerText());
                    //console.log(bookingIDHash);
                    await this.page.getByRole('button', { name: 'View Details' }).first().click();
                    await expect(this.page).toHaveURL(`${myBookingsURL}/${bookingIDHash}`);
                    await expect(this.bookingDetailField('Event Details', 'Event')).toBeVisible();
                    await Reusable.takeScreenshot(this.page, 'view-booking-details-url-validated');

                    await test.step('Verify booking details', async() =>{
                        if (
                            !this.expectedEventDetails ||
                            this.selectedEventCategory === null ||
                            this.selectedEventPrice === null
                        ) {
                            throw new Error('Expected event details were not captured before booking');
                        }

                        const actualDetails = {
                            Event: await this.readBookingDetail('Event Details', 'Event'),
                            Category: await this.readBookingDetail('Event Details', 'Category'),
                            Date: await this.readBookingDetail('Event Details', 'Date'),
                            Venue: await this.readBookingDetail('Event Details', 'Venue'),
                            City: await this.readBookingDetail('Event Details', 'City'),
                            Name: await this.readBookingDetail('Customer Details', 'Name'),
                            Email: await this.readBookingDetail('Customer Details', 'Email'),
                            Phone: await this.readBookingDetail('Customer Details', 'Phone'),
                            Tickets: await this.readBookingDetail('Payment Summary', 'Tickets'),
                            'Price per ticket': await this.readBookingDetail('Payment Summary', 'Price per ticket'),
                            'Total Paid': await this.readBookingDetail('Payment Summary', 'Total Paid'),
                            'Booked on': await this.readBookingDetail('Booking Information', 'Booked on'),
                            'Booking ID': await this.readBookingDetail('Booking Information', 'Booking ID')
                        };

                        const normalizeText = value => String(value)
                            .normalize('NFKC')
                            .trim()
                            .replace(/\s+/g, ' ')
                            .toLocaleLowerCase();
                        const hasExplicitYear = value => /\b\d{4}\b/.test(String(value));
                        const normalizeDate = (value, includeYear = true) => {
                            const trimmed = String(value).trim();
                            const timestamp = Date.parse(trimmed);
                            expect(Number.isNaN(timestamp), `Invalid date value: ${value}`).toBe(false);
                            const date = new Date(timestamp);
                            const isoMatch = /^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/.exec(trimmed);
                            const year = isoMatch ? Number(isoMatch[1]) : date.getFullYear();
                            const month = isoMatch ? Number(isoMatch[2]) : date.getMonth() + 1;
                            const day = isoMatch ? Number(isoMatch[3]) : date.getDate();
                            const parts = [
                                String(month).padStart(2, '0'),
                                String(day).padStart(2, '0')
                            ];
                            if (includeYear) {
                                parts.unshift(String(year));
                            }
                            return parts.join('-');
                        };

                        for (const field of ['Event', 'Category', 'Date', 'Venue', 'City']) {
                            expect(this.expectedEventDetails[field], `Missing expected ${field}`).toBeTruthy();
                            const compareWithYear = field === 'Date'
                                && hasExplicitYear(actualDetails[field])
                                && hasExplicitYear(this.expectedEventDetails[field]);
                            const actualValue = field === 'Date'
                                ? normalizeDate(actualDetails[field], compareWithYear)
                                : normalizeText(actualDetails[field]);
                            const expectedValue = field === 'Date'
                                ? normalizeDate(this.expectedEventDetails[field], compareWithYear)
                                : normalizeText(this.expectedEventDetails[field]);
                            expect(actualValue, `${field} does not match`).toBe(expectedValue);
                        }
                        expect(normalizeText(actualDetails.Name)).toBe(normalizeText(this.testData[0].UserName));
                        expect(normalizeText(actualDetails.Email)).toBe(normalizeText(this.testData[0].UserEmail));
                        expect(actualDetails.Phone.replace(/\D/g, ''))
                            .toBe(String(this.testData[0].PhoneNumber).replace(/\D/g, ''));
                        expect(Number(actualDetails.Tickets)).toBe(ticketCount);
                        expect(await Reusable.convertDollarToNumber(actualDetails['Price per ticket']))
                            .toBe(this.selectedEventPrice);
                        expect(await Reusable.convertDollarToNumber(actualDetails['Total Paid']))
                            .toBe(ticketCount * this.selectedEventPrice);
                        expect(await Reusable.convertStringToNumber(actualDetails['Booking ID']))
                            .toBe(bookingIDHash);
                        expect(Number.isNaN(Date.parse(actualDetails['Booked on']))).toBe(false);

                        for (const [field, value] of Object.entries(actualDetails)) {
                            test.info().annotations.push({ type: `Booking ${field}`, description: value });
                        }
                        await Reusable.takeScreenshot(this.page, 'booking-details-verified');

                        const refundButton = this.page.getByTestId('check-refund-btn');
                        await expect(refundButton).toBeVisible();
                        await refundButton.click();
                        const refundMessage = ticketCount === 1
                            ? 'Eligible for refund. Single-ticket bookings qualify for a full refund.'
                            : `Not eligible for refund. Group bookings (${ticketCount} tickets) are non-refundable.`;
                        await expect(this.page.getByText(refundMessage, { exact: true })).toBeVisible();
                        await Reusable.takeScreenshot(this.page, 'refund-eligibility-checked');
                    })
                }

            })

        } catch (error) {
            throw new Error('Unable to book tickets: ' + error.message);
        }
    });
}
}
module.exports = { EventHub };