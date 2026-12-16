const { test } = require('@playwright/test');
const fs = require('node:fs/promises');
const path = require('node:path');

class Reusable {
    static async takeScreenshot(target, stepName) {
        const testInfo = test.info();
        const runFolder = path.resolve(testInfo.outputDir, '..', '..');
        const testFolder = path.join(runFolder, 'screenshots');
        const safeTestName = testInfo.titlePath.join('-').replace(/[<>:"/\\|?*\x00-\x1F]/g, '-');
        const safeName = stepName.replace(/[<>:"/\\|?*\x00-\x1F]/g, '-');
        const screenshotPath = path.join(
            testFolder,
            `${testInfo.project.name}-${safeTestName}-${safeName}.png`
        );

        await fs.mkdir(testFolder, { recursive: true });
        const screenshotOptions = typeof target.url === 'function'
            ? { path: screenshotPath, fullPage: true }
            : { path: screenshotPath };
        const screenshotBuffer = await target.screenshot(screenshotOptions);
        await testInfo.attach(`${safeTestName}-${safeName}.png`, {
            body: screenshotBuffer,
            contentType: 'image/png',
        });

        return screenshotPath;
    }

    static async convertDollarToNumber(dollarStrings) {
        const convert = dollarString => {
            if (typeof dollarString !== 'string') {
                throw new TypeError('Dollar value must be a string');
            }

            const numberString = dollarString.replace(/[^0-9.-]/g, '');
            const amount = Number(numberString);
            if (!Number.isFinite(amount)) {
                throw new Error(`Invalid dollar value: ${dollarString}`);
            }
            return amount;
        };

        return Array.isArray(dollarStrings)
            ? dollarStrings.map(convert)
            : convert(dollarStrings);
    }

    // static async convertStringToDate(dateString) {
    //     return new Date(dateString);
    // }

    static async convertStringToNumber(numberStrings) {
        const convert = numberString => {
            if (typeof numberString !== 'string') {
                throw new TypeError('Number value must be a string');
            }

            const cleanedString = numberString.replace(/[^0-9-]/g, '');
            const amount = Number(cleanedString);
            if (!Number.isFinite(amount)) {
                throw new Error(`Invalid number value: ${numberString}`);
            }
            return amount;
        };

        return Array.isArray(numberStrings)
            ? numberStrings.map(convert)
            : convert(numberStrings);
    }
}

module.exports = { Reusable };
