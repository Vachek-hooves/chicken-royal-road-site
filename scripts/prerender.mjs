// Prerenders the built SPA into dist/index.html so crawlers and AI tools that
// don't execute JavaScript still see the full page content. The original
// script/link tags are preserved, so the app still hydrates and stays fully
// interactive for real visitors — this only changes what's in the initial
// HTML response.

import { preview } from 'vite'
import puppeteer from 'puppeteer'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'

const DIST_INDEX = path.resolve('dist/index.html')
const PORT = 4173

async function run() {
  const previewServer = await preview({
    configFile: path.resolve('vite.config.js'),
    preview: { port: PORT },
  })
  const url = previewServer.resolvedUrls.local[0]

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  })
  try {
    const page = await browser.newPage()
    // Keep Google Analytics from counting every build as a visit.
    await page.setRequestInterception(true)
    page.on('request', (request) => {
      if (/googletagmanager\.com|google-analytics\.com/.test(request.url())) request.abort()
      else request.continue()
    })
    // Firestore keeps a long-lived connection open, so networkidle never
    // fires — wait for the page to load and React to mount instead.
    await page.goto(url, { waitUntil: 'load', timeout: 30000 })
    await page.waitForSelector('.hero__title', { timeout: 15000 })
    // Give the Testimonials section's Firestore read time to resolve.
    await new Promise((resolve) => setTimeout(resolve, 2000))

    const html = await page.content()
    await writeFile(DIST_INDEX, html)
    console.log(`Prerendered content written to ${DIST_INDEX}`)
  } finally {
    await browser.close()
    await new Promise((resolve) => previewServer.httpServer.close(resolve))
  }
}

run().catch((error) => {
  console.error('Prerender failed:', error)
  process.exit(1)
})
