import { YoutubeTranscript } from 'youtube-transcript'

export async function getYouTubeTranscript(videoUrl: string): Promise<string> {
  try {
    // Extract video ID from URL
    const videoIdMatch = videoUrl.match(
      /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/
    )

    if (!videoIdMatch || !videoIdMatch[1]) {
      throw new Error('Invalid YouTube URL')
    }

    const videoId = videoIdMatch[1]
    const transcript = await YoutubeTranscript.fetchTranscript(videoId)

    // Combine all transcript text
    return transcript.map((item) => item.text).join(' ')
  } catch (error) {
    throw new Error(
      `Failed to fetch YouTube transcript: ${error instanceof Error ? error.message : 'Unknown error'}`
    )
  }
}

