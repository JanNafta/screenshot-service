<div align="center">

# :camera: Screenshot Service

**Serverless screenshot & meta tag extraction API powered by Puppeteer**

[![Netlify](https://img.shields.io/badge/Netlify-Serverless-00C7B7?style=flat-square&logo=netlify&logoColor=white)](https://www.netlify.com/)
[![Puppeteer](https://img.shields.io/badge/Puppeteer-Headless_Chrome-40B5A4?style=flat-square&logo=puppeteer&logoColor=white)](https://pptr.dev/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue?style=flat-square)](https://opensource.org/licenses/ISC)
[![Status](https://img.shields.io/badge/Status-Archived-red?style=flat-square)](#-status-archived)

</div>

---

## :thinking: What is this?

A lightweight, serverless API that captures website screenshots and extracts meta tags from any URL. Send a request with a URL, get back a JPEG screenshot or structured JSON with all the page's metadata. Built to run on Netlify Functions with zero infrastructure to manage.

---

## :sparkles: Features

- **Screenshot Capture** -- Takes 1200x630 JPEG screenshots of any public URL (perfect for OG image previews)
- **Meta Tag Extraction** -- Pulls structured metadata: Open Graph, Twitter Cards, basic SEO tags, link relations, and more
- **Redirect Tracking** -- Reports the final URL after any redirect chains
- **CORS Enabled** -- Fully open CORS headers, callable from any frontend
- **URL Validation** -- Validates input URLs before launching the browser
- **24h Cache Headers** -- Responses include `Cache-Control: public, max-age=86400` for efficient caching
- **Preflight Support** -- Handles `OPTIONS` requests for cross-origin compatibility

---

## :building_construction: Tech Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Runtime** | Netlify Functions | Serverless execution environment |
| **Browser** | Puppeteer Core + @sparticuz/chromium | Headless Chrome for screenshots & DOM access |
| **Bundler** | esbuild (via Netlify) | Fast function bundling with external module support |
| **Frontend** | Static HTML | Minimal landing page served from `public/` |

---

## :rocket: Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Netlify CLI](https://docs.netlify.com/cli/get-started/) (`npm install -g netlify-cli`)

### Installation

```bash
git clone https://github.com/JanNafta/screenshot-service.git
cd screenshot-service
npm install
```

### Local Development

```bash
netlify dev
```

The service will be available at `http://localhost:8888`.

### API Endpoints

#### Screenshot

```
GET /.netlify/functions/screenshot?url=https://example.com
```

Returns a **JPEG image** (1200x630px, quality 80) of the target page.

#### Meta Tags

```
GET /.netlify/functions/metatags?url=https://example.com
```

Returns **JSON** with structured metadata:

```json
{
  "basic": { "title": "Example", "description": "...", "charset": "utf-8" },
  "og": { "og:title": "...", "og:image": "..." },
  "twitter": { "twitter:card": "summary_large_image" },
  "links": { "canonical": "https://example.com", "icon": "..." },
  "_finalUrl": "https://example.com/"
}
```

### Deploy to Netlify

```bash
netlify deploy --prod
```

Or connect the repo to Netlify for automatic deploys on push.

---

## :file_folder: Project Structure

```
screenshot-service/
├── netlify/
│   └── functions/
│       ├── screenshot.js      # Screenshot capture endpoint
│       └── metatags.js        # Meta tag extraction endpoint
├── public/
│   └── index.html             # Landing page
├── netlify.toml               # Netlify config (build, CORS, bundler)
├── package.json               # Dependencies
└── .gitignore
```

---

## :warning: Status: Archived

This project is **archived** and no longer maintained. It was originally built as a quick serverless utility for capturing website screenshots and extracting metadata on the fly.

**Why archived?** The functionality has been fully superseded by Playwright-based MCP (Model Context Protocol) tools, which provide richer browser automation, accessibility tree snapshots, and direct integration with AI agent workflows -- making a standalone screenshot API unnecessary.

---

## :bust_in_silhouette: Author

**Jan Nafta**, performance marketer and user acquisition consultant. Founder of [Digital Nafta](https://digitalnafta.com).

- GitHub: [@JanNafta](https://github.com/JanNafta)
