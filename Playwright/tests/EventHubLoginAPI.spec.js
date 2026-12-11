const { test, expect } = require('@playwright/test');
const ExcelReader = require('../utils/ExcelReader.js');

test('Create and login a User via API using Excel data', async ({ request }) => {
    const testData = ExcelReader.getTestData('API TestData.xlsx', 'Sheet1');
    const credentials = testData[0];

    const registerResponse = await request.post(credentials.URL, {
        data: {
            email: credentials.UserEmail,
            password: credentials.UserPassword,
        }
    });
    const registerBody = await registerResponse.json();
    console.log(registerBody);
    if (registerResponse.status() === 400) {
        expect(registerBody.error).toBe('Email already registered');
    } else {
        expect(registerResponse.status()).toBe(200);
    }

    const loginResponse = await request.post(
        'https://api.eventhub.rahulshettyacademy.com/api/auth/login',
        {
            data: {
                email: credentials.UserEmail,
                password: credentials.UserPassword,
            }
        }
    );
    const loginBody = await loginResponse.json();
    console.log(loginBody);
    expect(loginResponse.status()).toBe(200);
    expect(loginBody.success).toBe(true);
    expect(loginBody.token).toBeTruthy();

    const loginToAuthUserResponse = await request.get('https://api.eventhub.rahulshettyacademy.com/api/auth/me',
        {
            headers: {
                Authorization: `Bearer ${loginBody.token}`,
            },
            data: {
                email: credentials.UserEmail,
                password: credentials.UserPassword,
            }
        }
    );
    const loginToAuthUserBody = await loginToAuthUserResponse.json();
    expect(loginToAuthUserResponse.status()).toBe(200);
    expect(loginToAuthUserBody.success).toBe(true);
    console.log(loginToAuthUserBody);
    console.log('User logged in successfully via API and token is valid.');
});
