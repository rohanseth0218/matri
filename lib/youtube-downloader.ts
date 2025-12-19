import { exec } from 'child_process'
import { promisify } from 'util'
import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'
import { createClient } from '@supabase/supabase-js'

const execAsync = promisify(exec)

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase credentials')
}

export async function downloadAndUploadYouTubeVideo(
  videoUrl: string
): Promise<string> {
  try {
    // Extract video ID from URL
    const videoIdMatch = videoUrl.match(
      /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/
    )

    if (!videoIdMatch || !videoIdMatch[1]) {
      throw new Error('Invalid YouTube URL')
    }

    const videoId = videoIdMatch[1]
    const tempDir = os.tmpdir()

    console.log(`   📹 Video ID: ${videoId}`)
    console.log(`   📁 Temp directory: ${tempDir}`)

    // Build yt-dlp command (same as Ripple uses)
    const outputTemplate = path.join(tempDir, `${videoId}.%(ext)s`)
    const cmd = [
      'yt-dlp',
      '-f', '"bestaudio[ext=m4a]/bestaudio[ext=webm]/bestaudio"',
      '--no-playlist',
      '-o', `"${outputTemplate}"`,
      `"${videoUrl}"`
    ].join(' ')

    console.log(`   🔧 Running yt-dlp download...`)
    const downloadStartTime = Date.now()
    
    try {
      const { stdout, stderr } = await execAsync(cmd, { timeout: 300000 }) // 5 minute timeout
      
      if (stdout) {
        console.log(`   📄 yt-dlp stdout: ${stdout.substring(0, 200)}`)
      }
      if (stderr) {
        console.warn(`   ⚠️  yt-dlp stderr: ${stderr.substring(0, 200)}`)
      }
      
      const downloadTime = Date.now() - downloadStartTime
      console.log(`   ✓ Download completed in ${downloadTime}ms`)
    } catch (error: any) {
      const downloadTime = Date.now() - downloadStartTime
      console.error(`   ❌ Download failed after ${downloadTime}ms`)
      if (error.message?.includes('yt-dlp') || error.code === 127) {
        throw new Error(
          'yt-dlp not found. Please install it: brew install yt-dlp (Mac) or pip install yt-dlp (Linux/Windows)'
        )
      }
      console.error(`   Error details: ${error.message}`)
      throw new Error(`Failed to download video: ${error.message}`)
    }

    // Find downloaded file
    const extensions = ['m4a', 'webm', 'opus', 'ogg', 'mp3', 'mp4']
    let audioFile: string | null = null
    let format = 'm4a'

    for (const ext of extensions) {
      const testPath = path.join(tempDir, `${videoId}.${ext}`)
      if (fs.existsSync(testPath)) {
        audioFile = testPath
        format = ext
        break
      }
    }

    if (!audioFile) {
      throw new Error('Audio file not found after download')
    }

    const audioBuffer = fs.readFileSync(audioFile)
    const fileSizeMB = (audioBuffer.length / 1024 / 1024).toFixed(2)
    console.log(`   ✓ Audio file found: ${format} format, ${fileSizeMB} MB`)

    // Clean up temp file
    try {
      fs.unlinkSync(audioFile)
      console.log(`   🗑️  Cleaned up temp file`)
    } catch (cleanupError) {
      console.warn(`   ⚠️  Failed to cleanup temp file: ${cleanupError}`)
    }

    // Upload to Supabase Storage
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    const fileName = `${videoId}_${Date.now()}.${format}`
    const filePath = `youtube-audio/${fileName}`
    
    // Determine content type based on format
    const contentTypeMap: Record<string, string> = {
      m4a: 'audio/mp4',
      webm: 'audio/webm',
      opus: 'audio/opus',
      ogg: 'audio/ogg',
      mp3: 'audio/mpeg',
      mp4: 'audio/mp4',
    }
    const contentType = contentTypeMap[format] || 'audio/mp4'

    console.log(`   ☁️  Uploading to Supabase Storage...`)
    console.log(`      Bucket: recipe-videos`)
    console.log(`      Path: ${filePath}`)
    console.log(`      Content type: ${contentType}`)
    
    const uploadStartTime = Date.now()
    const { error: uploadError } = await supabase.storage
      .from('recipe-videos')
      .upload(filePath, audioBuffer, {
        contentType,
        upsert: false,
      })

    if (uploadError) {
      const uploadTime = Date.now() - uploadStartTime
      console.error(`   ❌ Upload failed after ${uploadTime}ms`)
      // If bucket doesn't exist, create it
      if (uploadError.message.includes('Bucket not found')) {
        console.error('   💡 Storage bucket "recipe-videos" not found')
        console.error('   💡 Create it in Supabase Dashboard > Storage')
        throw new Error(
          'Storage bucket "recipe-videos" not found. Please create it in Supabase Dashboard > Storage'
        )
      }
      console.error(`   Error: ${uploadError.message}`)
      throw new Error(`Failed to upload video: ${uploadError.message}`)
    }

    const uploadTime = Date.now() - uploadStartTime
    console.log(`   ✓ Uploaded in ${uploadTime}ms`)

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from('recipe-videos').getPublicUrl(filePath)

    console.log(`   🔗 Public URL: ${publicUrl.substring(0, 100)}...`)
    return publicUrl
  } catch (error) {
    throw new Error(
      `Failed to download/upload YouTube video: ${error instanceof Error ? error.message : 'Unknown error'}`
    )
  }
}

