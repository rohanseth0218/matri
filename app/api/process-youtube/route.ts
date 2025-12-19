import { NextRequest, NextResponse } from 'next/server'
import { downloadAndUploadYouTubeVideo } from '@/lib/youtube-downloader'
import { transcribeAudio } from '@/lib/assemblyai'
import { parseRecipeWithGemini } from '@/lib/gemini'
import { getYouTubeDescription } from '@/lib/youtube-description'

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  console.log('═══════════════════════════════════════════════════════════')
  console.log('🚀 YouTube Recipe Processing Started')
  console.log('═══════════════════════════════════════════════════════════')
  
  try {
    const body = await request.json()
    const { url } = body

    console.log(`📹 Video URL: ${url}`)

    if (!url) {
      console.error('❌ Error: URL is required')
      return NextResponse.json({ error: 'URL is required' }, { status: 400 })
    }

    const isYouTube = url.includes('youtube.com') || url.includes('youtu.be')

    if (!isYouTube) {
      console.error('❌ Error: Only YouTube URLs are supported')
      return NextResponse.json(
        { error: 'Only YouTube URLs are supported' },
        { status: 400 }
      )
    }

    // Step 1: Try to get recipe from video description first
    console.log('\n📋 Step 1: Checking YouTube video description...')
    let description: string | null = null
    try {
      const descStartTime = Date.now()
      description = await getYouTubeDescription(url)
      const descTime = Date.now() - descStartTime
      console.log(`   ✓ Description fetched in ${descTime}ms`)
      if (description) {
        console.log(`   📝 Description length: ${description.length} characters`)
        console.log(`   📝 Description preview: ${description.substring(0, 200)}...`)
      } else {
        console.log('   ⚠ No description found')
      }
    } catch (descError) {
      console.error('   ❌ Could not fetch description:', descError)
      console.log('   → Will try download instead')
    }

    if (description && description.trim().length > 100) {
      // Description exists and seems substantial, try parsing it
      console.log('\n🤖 Step 2: Parsing description with Gemini...')
      console.log(`   Description length: ${description.length} chars`)
      const parseStartTime = Date.now()
      try {
        const parsedRecipe = await parseRecipeWithGemini(description)
        const parseTime = Date.now() - parseStartTime
        
        console.log(`   ✓ Parsed in ${parseTime}ms`)
        console.log('   📊 Parsed recipe result:')
        console.log(`      - Name: ${parsedRecipe.name || 'N/A'}`)
        console.log(`      - Category: ${parsedRecipe.category || 'N/A'}`)
        console.log(`      - Ingredients: ${parsedRecipe.ingredients?.length || 0}`)
        console.log(`      - Steps: ${parsedRecipe.steps?.length || 0}`)
        console.log(`      - Prep time: ${parsedRecipe.prep_time_minutes || 'N/A'} minutes`)
        console.log(`      - Output: ${parsedRecipe.output_quantity || 'N/A'} ${parsedRecipe.output_unit || 'N/A'}`)
        
        if (parsedRecipe.ingredients && parsedRecipe.ingredients.length > 0) {
          console.log('   📝 Sample ingredients:', parsedRecipe.ingredients.slice(0, 3).map(i => `${i.name}: ${i.quantity}${i.unit}`).join(', '))
        }
        
        // Check if we got a valid recipe (has ingredients and steps)
        if (parsedRecipe.ingredients && parsedRecipe.ingredients.length > 0 && parsedRecipe.steps && parsedRecipe.steps.length > 0) {
          const totalTime = Date.now() - startTime
          console.log('\n✅ Successfully parsed recipe from description!')
          console.log(`⏱️  Total time: ${totalTime}ms`)
          console.log('═══════════════════════════════════════════════════════════')
          return NextResponse.json({
            ...parsedRecipe,
            source: 'youtube_description',
          })
        } else {
          console.log(`\n⚠️  Description parsed but incomplete recipe found:`)
          console.log(`   - Ingredients: ${parsedRecipe.ingredients?.length || 0} (need > 0)`)
          console.log(`   - Steps: ${parsedRecipe.steps?.length || 0} (need > 0)`)
          console.log('   → Falling back to transcription...')
        }
      } catch (parseError) {
        const parseTime = Date.now() - parseStartTime
        console.error(`   ❌ Failed to parse description after ${parseTime}ms:`, parseError)
        console.log('   → Falling back to transcription...')
        // Fall through to download/transcribe flow
      }
    } else {
      console.log(`\n⚠️  No description found or description too short`)
      console.log(`   Description length: ${description?.length || 0} chars (need > 100)`)
      console.log('   → Proceeding to download...')
    }

    // Step 2: Fallback - Download and upload video to Supabase Storage
    console.log('\n⬇️  Step 3: Downloading YouTube video...')
    const downloadStartTime = Date.now()
    let audioUrl: string
    try {
      audioUrl = await downloadAndUploadYouTubeVideo(url)
      const downloadTime = Date.now() - downloadStartTime
      console.log(`   ✓ Downloaded and uploaded in ${downloadTime}ms`)
      console.log(`   🔗 Audio URL: ${audioUrl.substring(0, 100)}...`)
    } catch (downloadError) {
      const downloadTime = Date.now() - downloadStartTime
      console.error(`   ❌ Download failed after ${downloadTime}ms:`, downloadError)
      throw downloadError
    }

    // Step 3: Transcribe with AssemblyAI
    console.log('\n🎤 Step 4: Transcribing audio with AssemblyAI...')
    const transcribeStartTime = Date.now()
    let transcription: string
    try {
      transcription = await transcribeAudio(audioUrl)
      const transcribeTime = Date.now() - transcribeStartTime
      console.log(`   ✓ Transcription completed in ${transcribeTime}ms`)
      console.log(`   📝 Transcription length: ${transcription.length} characters`)
      console.log(`   📝 Transcription preview: ${transcription.substring(0, 200)}...`)
    } catch (transcribeError) {
      const transcribeTime = Date.now() - transcribeStartTime
      console.error(`   ❌ Transcription failed after ${transcribeTime}ms:`, transcribeError)
      throw transcribeError
    }

    // Step 4: Parse with Gemini
    console.log('\n🤖 Step 5: Parsing transcription with Gemini...')
    const parseStartTime = Date.now()
    let parsedRecipe: any
    try {
      parsedRecipe = await parseRecipeWithGemini(transcription)
      const parseTime = Date.now() - parseStartTime
      console.log(`   ✓ Parsed in ${parseTime}ms`)
      console.log('   📊 Parsed recipe result:')
      console.log(`      - Name: ${parsedRecipe.name || 'N/A'}`)
      console.log(`      - Category: ${parsedRecipe.category || 'N/A'}`)
      console.log(`      - Ingredients: ${parsedRecipe.ingredients?.length || 0}`)
      console.log(`      - Steps: ${parsedRecipe.steps?.length || 0}`)
      console.log(`      - Prep time: ${parsedRecipe.prep_time_minutes || 'N/A'} minutes`)
      console.log(`      - Output: ${parsedRecipe.output_quantity || 'N/A'} ${parsedRecipe.output_unit || 'N/A'}`)
      
      if (parsedRecipe.ingredients && parsedRecipe.ingredients.length > 0) {
        console.log('   📝 Sample ingredients:', parsedRecipe.ingredients.slice(0, 3).map((i: any) => `${i.name}: ${i.quantity}${i.unit}`).join(', '))
      }
    } catch (parseError) {
      const parseTime = Date.now() - parseStartTime
      console.error(`   ❌ Parsing failed after ${parseTime}ms:`, parseError)
      throw parseError
    }

    const totalTime = Date.now() - startTime
    console.log('\n✅ Successfully processed YouTube video!')
    console.log(`⏱️  Total time: ${totalTime}ms`)
    console.log('═══════════════════════════════════════════════════════════')

    return NextResponse.json({
      ...parsedRecipe,
      source: 'youtube_transcription',
      transcription, // Include transcription in response for debugging
    })
  } catch (error) {
    const totalTime = Date.now() - startTime
    console.error('\n❌ YouTube processing error after', totalTime, 'ms')
    console.error('Error details:', error)
    console.log('═══════════════════════════════════════════════════════════')
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to process YouTube video',
      },
      { status: 500 }
    )
  }
}

