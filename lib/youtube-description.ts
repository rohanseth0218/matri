import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

export async function getYouTubeDescription(videoUrl: string): Promise<string | null> {
  try {
    // Extract video ID from URL
    const videoIdMatch = videoUrl.match(
      /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/
    )

    if (!videoIdMatch || !videoIdMatch[1]) {
      console.error('   ❌ Invalid YouTube URL format')
      throw new Error('Invalid YouTube URL')
    }

    const videoId = videoIdMatch[1]
    console.log(`   📹 Video ID: ${videoId}`)

    // Use yt-dlp to get video description
    const cmd = `yt-dlp --get-description "${videoUrl}"`
    console.log(`   🔧 Running: yt-dlp --get-description`)
    
    try {
      const { stdout, stderr } = await execAsync(cmd, { timeout: 30000 })
      
      if (stderr) {
        console.warn(`   ⚠️  yt-dlp stderr: ${stderr.substring(0, 200)}`)
      }
      
      const description = stdout.trim()

      if (!description || description.length === 0) {
        console.log('   ⚠️  Empty description returned')
        return null
      }

      console.log(`   ✓ Description retrieved: ${description.length} chars`)
      return description
    } catch (error: any) {
      if (error.message?.includes('yt-dlp') || error.code === 127) {
        console.error('   ❌ yt-dlp not found in PATH')
        console.error('   💡 Install with: brew install yt-dlp')
        return null
      }
      if (error.code === 'ENOENT') {
        console.error('   ❌ yt-dlp command not found')
        return null
      }
      console.error(`   ❌ yt-dlp error: ${error.message}`)
      throw error
    }
  } catch (error: any) {
    console.error('   ❌ Failed to get YouTube description:', error.message)
    // If it's a 403 or any error, return null so we can try download
    if (error.message?.includes('403') || error.code === 403) {
      console.log('   ⚠️  YouTube blocked description access (403), will try download instead')
    }
    return null
  }
}

