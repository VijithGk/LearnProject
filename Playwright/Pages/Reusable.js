const { test } = require('@playwright/test');
const fs = require('node:fs/promises');
const path = require('node:path');

class Reusable {
    static async takeScreenshot(page, stepName) {
        const testInfo = test.info();
        const runFolder = path.resolve(testInfo.outputDir, '..', '..');
        const testFolder = path.join(
            runFolder,
            'screenshots',
            path.basename(testInfo.outputDir)
        );
        const safeName = stepName.replace(/[<>:"/\\|?*\x00-\x1F]/g, '-');
        const screenshotPath = path.join(testFolder, `${safeName}.png`);

        await fs.mkdir(testFolder, { recursive: true });
        await page.screenshot({ path: screenshotPath, fullPage: true });
        await testInfo.attach(stepName, {
            path: screenshotPath,
            contentType: 'image/png',
        });

        return screenshotPath;
    }
}

module.exports = { Reusable };
