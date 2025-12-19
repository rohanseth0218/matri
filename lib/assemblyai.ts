import { AssemblyAI } from 'assemblyai'

function getClient() {
  const apiKey = process.env.ASSEMBLYAI_API_KEY

  if (!apiKey) {
    throw new Error('ASSEMBLYAI_API_KEY is not set in environment variables')
  }

  return new AssemblyAI({ apiKey })
}

export async function transcribeAudio(audioUrl: string): Promise<string> {
  try {
    console.log(`   🔑 Initializing AssemblyAI client...`)
    const client = getClient()
    
    console.log(`   📤 Submitting transcription job...`)
    console.log(`      Audio URL: ${audioUrl.substring(0, 100)}...`)
    
    // Submit transcription job
    const submitStartTime = Date.now()
    const transcript = await client.transcripts.transcribe({
      audio: audioUrl,
    })
    const submitTime = Date.now() - submitStartTime

    console.log(`   ✓ Transcription submitted in ${submitTime}ms`)
    console.log(`   🆔 Transcript ID: ${transcript.id}`)
    console.log(`   📊 Initial status: ${transcript.status}`)

    if (transcript.status === 'error') {
      console.error(`   ❌ Transcription failed immediately: ${transcript.error}`)
      throw new Error(transcript.error || 'Transcription failed')
    }

    // Wait for transcription to complete
    let result = transcript
    const maxAttempts = 120 // 6 minutes max (increased for longer videos)
    let attempts = 0
    const pollStartTime = Date.now()
    
    console.log(`   ⏳ Polling for transcription completion (max ${maxAttempts * 3}s)...`)
    
    while (result.status !== 'completed' && result.status !== 'error' && attempts < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 3000)) // Wait 3 seconds
      const pollTime = Date.now() - pollStartTime
      result = await client.transcripts.get(result.id)
      attempts++
      
      if (attempts % 10 === 0 || result.status === 'completed' || result.status === 'error') {
        console.log(`   📊 Poll ${attempts}/${maxAttempts} (${Math.floor(pollTime / 1000)}s): status="${result.status}"`)
      }
    }
    
    const totalPollTime = Date.now() - pollStartTime
    console.log(`   ✓ Polling completed after ${attempts} attempts (${Math.floor(totalPollTime / 1000)}s)`)
    console.log(`   📊 Final status: ${result.status}`)
    
    if (attempts >= maxAttempts) {
      console.error(`   ❌ Transcription timed out after ${maxAttempts} attempts (${maxAttempts * 3} seconds)`)
      throw new Error(`Transcription timed out after ${maxAttempts} attempts (${maxAttempts * 3} seconds)`)
    }

    if (result.status === 'error') {
      console.error(`   ❌ Transcription error: ${result.error}`)
      throw new Error(result.error || 'Transcription failed')
    }

    if (!result.text) {
      console.error(`   ❌ No transcription text returned`)
      throw new Error('No transcription text returned')
    }

    console.log(`   ✓ Transcription text length: ${result.text.length} characters`)
    return result.text
  } catch (error) {
    console.error(`   ❌ AssemblyAI transcription error:`, error)
    throw new Error(
      `AssemblyAI transcription failed: ${error instanceof Error ? error.message : 'Unknown error'}`
    )
  }
}

