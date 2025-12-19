import * as cheerio from 'cheerio'

export async function scrapeRecipeFromUrl(url: string): Promise<string> {
  console.log(`[Scraper] Starting scrape for: ${url}`)
  const startTime = Date.now()
  
  try {
    console.log(`[Scraper] Fetching URL...`)
    const response = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.statusText}`)
    }

    console.log(`[Scraper] Response status: ${response.status}`)
    const html = await response.text()
    console.log(`[Scraper] HTML length: ${html.length} characters`)
    const $ = cheerio.load(html)

    // Remove script and style elements
    $('script, style, nav, header, footer, aside').remove()

    // Try to find recipe content in common selectors
    const selectors = [
      '[class*="recipe"]',
      '[id*="recipe"]',
      'article',
      'main',
      '.content',
      '#content',
    ]

    let content = ''

    for (const selector of selectors) {
      const element = $(selector).first()
      if (element.length > 0) {
        content = element.text()
        if (content.length > 500) {
          // Found substantial content
          break
        }
      }
    }

    // Fallback to body text if no specific recipe section found
    if (content.length < 500) {
      content = $('body').text()
    }

    // Clean up whitespace
    content = content
      .replace(/\s+/g, ' ')
      .replace(/\n+/g, '\n')
      .trim()

    const scrapeTime = Date.now() - startTime
    console.log(`[Scraper] Scraped content length: ${content.length} characters`)
    console.log(`[Scraper] Scraping completed in ${scrapeTime}ms`)
    console.log(`[Scraper] Content preview: ${content.substring(0, 200)}...`)

    return content
  } catch (error) {
    const scrapeTime = Date.now() - startTime
    console.error(`[Scraper] Scraping failed after ${scrapeTime}ms:`, error)
    throw new Error(
      `Failed to scrape URL: ${error instanceof Error ? error.message : 'Unknown error'}`
    )
  }
}

