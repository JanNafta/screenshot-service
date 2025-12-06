const chromium = require('@sparticuz/chromium');
const puppeteer = require('puppeteer-core');

exports.handler = async (event) => {
    const url = event.queryStringParameters?.url;

    // CORS headers
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Content-Type': 'application/json',
    };

    // Handle preflight
    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }

    if (!url) {
        return {
            statusCode: 400,
            headers,
            body: JSON.stringify({ error: 'URL parameter is required' }),
        };
    }

    // Validate URL
    try {
        new URL(url);
    } catch {
        return {
            statusCode: 400,
            headers,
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
        await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36');

        // Navigate with timeout
        await page.goto(url, {
            waitUntil: 'networkidle2',
            timeout: 20000
        });

        // Extract meta tags
        const metaTags = await page.evaluate(() => {
            const result = {
                basic: {},
                og: {},
                twitter: {},
                other: {},
                links: {}
            };

            // Get title
            const title = document.querySelector('title');
            if (title) {
                result.basic.title = title.textContent.trim();
            }

            // Get meta tags
            document.querySelectorAll('meta').forEach(meta => {
                const name = meta.getAttribute('name');
                const property = meta.getAttribute('property');
                const content = meta.getAttribute('content');
                const charset = meta.getAttribute('charset');
                const httpEquiv = meta.getAttribute('http-equiv');

                if (charset) {
                    result.basic.charset = charset;
                    return;
                }

                if (httpEquiv && content) {
                    result.other['http-equiv:' + httpEquiv] = content;
                    return;
                }

                if (!content) return;

                const key = property || name;
                if (!key) return;

                if (key.startsWith('og:')) {
                    result.og[key] = content;
                } else if (key.startsWith('twitter:')) {
                    result.twitter[key] = content;
                } else if (['description', 'keywords', 'author', 'robots', 'viewport', 'theme-color'].includes(key.toLowerCase())) {
                    result.basic[key] = content;
                } else {
                    result.other[key] = content;
                }
            });

            // Get link tags
            document.querySelectorAll('link').forEach(link => {
                const rel = link.getAttribute('rel');
                const href = link.getAttribute('href');

                if (!rel || !href) return;

                const includeRels = ['icon', 'shortcut icon', 'apple-touch-icon', 'canonical', 'alternate', 'manifest'];
                const relLower = rel.toLowerCase();

                for (const includeRel of includeRels) {
                    if (relLower.includes(includeRel)) {
                        // Convert relative URLs to absolute
                        try {
                            result.links[rel] = new URL(href, window.location.href).href;
                        } catch {
                            result.links[rel] = href;
                        }
                        break;
                    }
                }
            });

            return result;
        });

        // Get final URL after redirects
        const finalUrl = page.url();

        await browser.close();

        // Clean up empty objects
        for (const key of Object.keys(metaTags)) {
            if (Object.keys(metaTags[key]).length === 0) {
                delete metaTags[key];
            }
        }

        // Add final URL
        metaTags._finalUrl = finalUrl;

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify(metaTags),
        };

    } catch (error) {
        if (browser) await browser.close();

        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ error: 'Failed to extract meta tags', details: error.message }),
        };
    }
};
