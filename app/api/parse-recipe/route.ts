import { NextRequest, NextResponse } from 'next/server'
import { parseRecipeWithGemini } from '@/lib/gemini'
import { getYouTubeTranscript } from '@/lib/youtube'
import { scrapeRecipeFromUrl } from '@/lib/scraper'

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  console.log('═══════════════════════════════════════════════════════════')
  console.log('🚀 Recipe Parsing Started (Blog/Website)')
  console.log('═══════════════════════════════════════════════════════════')
  
  try {
    const body = await request.json()
    const { url, content } = body

    console.log(`📄 URL: ${url || 'N/A'}`)
    console.log(`📝 Content provided: ${content ? 'Yes' : 'No'}`)

    let recipeContent = content

    // If URL is provided, fetch content
    if (url && !content) {
      const isYouTube = url.includes('youtube.com') || url.includes('youtu.be')

      if (isYouTube) {
        console.error('❌ YouTube URLs should use /api/process-youtube endpoint')
        return NextResponse.json(
          {
            error:
              'YouTube URLs should use the YouTube processing endpoint. Please use the YouTube upload feature.',
          },
          { status: 400 }
        )
      } else {
        // Scrape blog/website content
        console.log('\n🌐 Scraping blog/website content...')
        const scrapeStartTime = Date.now()
        try {
          recipeContent = await scrapeRecipeFromUrl(url)
          const scrapeTime = Date.now() - scrapeStartTime
          console.log(`   ✓ Scraped in ${scrapeTime}ms`)
          console.log(`   📝 Content length: ${recipeContent.length} characters`)
          console.log(`   📝 Content preview: ${recipeContent.substring(0, 200)}...`)
        } catch (scrapeError) {
          const scrapeTime = Date.now() - scrapeStartTime
          console.error(`   ❌ Scraping failed after ${scrapeTime}ms:`, scrapeError)
          throw scrapeError
        }
      }
    }

    if (!recipeContent) {
      console.error('❌ No content to parse')
      return NextResponse.json(
        { error: 'Either url or content must be provided' },
        { status: 400 }
      )
    }

    // Parse with Gemini
    console.log('\n🤖 Parsing recipe with Gemini...')
    const parseStartTime = Date.now()
    let parsedRecipe: any
    try {
      parsedRecipe = await parseRecipeWithGemini(recipeContent)
      const parseTime = Date.now() - parseStartTime
      console.log(`   ✓ Parsed in ${parseTime}ms`)
    } catch (parseError) {
      const parseTime = Date.now() - parseStartTime
      console.error(`   ❌ Parsing failed after ${parseTime}ms:`, parseError)
      throw parseError
    }

    const totalTime = Date.now() - startTime
    console.log('\n✅ Recipe parsing completed!')
    console.log(`⏱️  Total time: ${totalTime}ms`)
    console.log('═══════════════════════════════════════════════════════════')

    return NextResponse.json(parsedRecipe)
  } catch (error) {
    const totalTime = Date.now() - startTime
    console.error('\n❌ Recipe parsing error after', totalTime, 'ms')
    console.error('Error details:', error)
    console.log('═══════════════════════════════════════════════════════════')
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to parse recipe' },
      { status: 500 }
    )
  }
}

