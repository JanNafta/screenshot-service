const chromium = require('@sparticuz/chromium');
const puppeteer = require('puppeteer-core');

exports.handler = async (event) => {
    const url = event.queryStringParameters?.url;

    // CORS headers
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
    };

    // Handle preflight
    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }

    if (!url) {
        return {
            statusCode: 400,
            headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify({ error: 'URL parameter is required' }),
        };
    }

    // Validate URL
    try {
        new URL(url);
    } catch {
        return {
            statusCode: 400,
            headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify({ error: 'Invalid URL format' }),
        };
    }

    let browser = null;

    try {
        browser = await puppeteer.launch({
            args: chromium.args,
            defaultViewport: { width: 1200, height: 630 },
            executablePath: await chromium.executablePath(),
            headless: chromium.headless,
        });

        const page = await browser.newPage();

        // Set user agent
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

        // Navigate with timeout
        await page.goto(url, {
            waitUntil: 'networkidle2',
            timeout: 15000
        });

        // Take screenshot
        const screenshot = await page.screenshot({
            type: 'jpeg',
            quality: 80,
            clip: { x: 0, y: 0, width: 1200, height: 630 }
        });

        await browser.close();

        return {
            statusCode: 200,
            headers: {
                ...headers,
                'Content-Type': 'image/jpeg',
                'Cache-Control': 'public, max-age=86400', // Cache 24h
            },
            body: screenshot.toString('base64'),
            isBase64Encoded: true,
        };

    } catch (error) {
        if (browser) await browser.close();

        return {
            statusCode: 500,
            headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify({ error: 'Failed to capture screenshot', details: error.message }),
        };
    }
};
