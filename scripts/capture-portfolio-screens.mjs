#!/usr/bin/env node
/**
 * Capture desktop + mobile JPEGs for portfolio mockups.
 * Usage: node scripts/capture-portfolio-screens.mjs <url> <outDir>
 */
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'

import puppeteer from 'puppeteer-core'

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
].filter(Boolean)

function resolveChrome() {
  for (const candidate of CHROME_CANDIDATES) {
    return candidate
  }
  throw new Error('Set CHROME_PATH or install Google Chrome.')
}

async function capture() {
  const url = process.argv[2]
  const outDir = process.argv[3]
  if (!url || !outDir) {
    console.error(
      'Usage: node scripts/capture-portfolio-screens.mjs <url> <outDir>',
    )
    process.exit(1)
  }

  await mkdir(outDir, { recursive: true })
  const desktopPath = path.join(outDir, 'desktop.png')
  const mobilePath = path.join(outDir, 'mobile.png')

  const browser = await puppeteer.launch({
    executablePath: resolveChrome(),
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  })

  const page = await browser.newPage()

  async function waitForHero() {
    await page
      .waitForFunction(
        () => {
          const heading = document.querySelector('h1')
          const hasHeading = Boolean((heading?.textContent ?? '').trim())
          const heroImg = Math.max(
            0,
            ...[...document.images].map((img) => img.naturalWidth),
          )
          return hasHeading && heroImg > 500
        },
        { timeout: 30_000 },
      )
      .catch(() => {})
    await page
      .waitForFunction(() => {
        const h1 = document.querySelector('h1')
        if (!h1) return false
        const r = h1.getBoundingClientRect()
        if (r.height < 20) return false
        const x = Math.min(Math.max(r.left + 24, 8), window.innerWidth - 8)
        const y = Math.min(Math.max(r.top + r.height / 2, 8), window.innerHeight - 8)
        const hit = document.elementFromPoint(x, y)
        return Boolean(hit && (hit === h1 || h1.contains(hit)))
      }, { timeout: 12_000 })
      .catch(() => {})
    await new Promise((r) => setTimeout(r, 600))
  }

  await page.setViewport({ width: 1800, height: 1280, deviceScaleFactor: 2 })
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 90_000 })
  await waitForHero()
  await page.screenshot({
    path: desktopPath,
    type: 'png',
    fullPage: false,
  })

  await page.setViewport({
    width: 390,
    height: 844,
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  })
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 90_000 })
  await waitForHero()
  const headlineSize = await page.evaluate(async () => {
    await document.fonts.ready
    const h1 = document.querySelector('h1')
    if (!h1) return 0
    const natural = Number.parseFloat(getComputedStyle(h1).fontSize)
    const max = h1.parentElement?.clientWidth ?? h1.clientWidth
    if (h1.scrollWidth <= max + 4) return natural
    h1.style.whiteSpace = 'nowrap'
    h1.style.lineHeight = '0.92'
    let size = natural
    h1.style.fontSize = `${size}px`
    while (size > 22 && h1.scrollWidth > max) {
      size -= 1
      h1.style.fontSize = `${size}px`
    }
    return size
  })
  console.log('mobile headline px', headlineSize)
  await page.screenshot({
    path: mobilePath,
    type: 'png',
    fullPage: false,
  })

  await browser.close()
  console.log('Wrote', desktopPath)
  console.log('Wrote', mobilePath)
}

capture().catch((error) => {
  console.error(error)
  process.exit(1)
})