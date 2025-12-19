import { NextRequest, NextResponse } from 'next/server'
import { calculateThaliCost } from '@/lib/cost-calculator'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { thaliName, numPlates } = body

    if (!thaliName || !numPlates || numPlates < 1) {
      return NextResponse.json(
        { error: 'Invalid input: thaliName and numPlates (>= 1) are required' },
        { status: 400 }
      )
    }

    const result = await calculateThaliCost(thaliName, numPlates)
    return NextResponse.json(result)
  } catch (error) {
    console.error('Cost calculation error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to calculate cost' },
      { status: 500 }
    )
  }
}

