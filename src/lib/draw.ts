import { supabaseAdmin } from './supabase'

export interface DrawResult {
  drawnNumbers: number[]
  winners: {
    userId: string
    matchCount: number
    matchType: '5-match' | '4-match' | '3-match'
    prize: number
    scores: number[]
  }[]
  poolBreakdown: {
    total: number
    jackpot: number
    fourMatch: number
    threeMatch: number
  }
}

// Generate random draw numbers (1-45 range, 5 unique numbers)
export function generateRandomDraw(): number[] {
  const numbers: number[] = []
  while (numbers.length < 5) {
    const n = Math.floor(Math.random() * 45) + 1
    if (!numbers.includes(n)) numbers.push(n)
  }
  return numbers.sort((a, b) => a - b)
}

// Generate algorithmic draw based on score frequency
export async function generateAlgorithmicDraw(): Promise<number[]> {
  const db = supabaseAdmin()
  const { data: scores } = await db
    .from('golf_scores')
    .select('score')

  if (!scores || scores.length === 0) return generateRandomDraw()

  // Count frequency of each score
  const freq: Record<number, number> = {}
  scores.forEach(({ score }: { score: number }) => {
    freq[score] = (freq[score] || 0) + 1
  })

  // Weight towards more frequent scores (weighted random)
  const pool: number[] = []
  Object.entries(freq).forEach(([score, count]) => {
    for (let i = 0; i < count; i++) pool.push(parseInt(score))
  })

  const drawn: number[] = []
  while (drawn.length < 5 && pool.length > 0) {
    const idx = Math.floor(Math.random() * pool.length)
    const val = pool[idx]
    if (!drawn.includes(val)) drawn.push(val)
  }

  // Fill remaining with randoms if needed
  while (drawn.length < 5) {
    const n = Math.floor(Math.random() * 45) + 1
    if (!drawn.includes(n)) drawn.push(n)
  }

  return drawn.sort((a, b) => a - b)
}

export function countMatches(userScores: number[], drawnNumbers: number[]): number {
  return userScores.filter(s => drawnNumbers.includes(s)).length
}

export async function runDraw(
  drawId: string,
  mode: 'random' | 'algorithmic',
  simulate: boolean = false
): Promise<DrawResult> {
  const db = supabaseAdmin()

  // Generate numbers
  const drawnNumbers = mode === 'algorithmic'
    ? await generateAlgorithmicDraw()
    : generateRandomDraw()

  // Get all eligible users (active subscriptions with 5 scores)
  const { data: eligibleUsers } = await db
    .from('users')
    .select(`
      id,
      golf_scores (score, date)
    `)
    .eq('subscription_status', 'active')

  // Get pool total
  const { data: poolData } = await db
    .from('draws')
    .select('pool_total, jackpot_carryover')
    .eq('id', drawId)
    .single()

  const poolTotal = (poolData?.pool_total || 0) + (poolData?.jackpot_carryover || 0)

  const jackpotShare = poolTotal * 0.40
  const fourMatchShare = poolTotal * 0.35
  const threeMatchShare = poolTotal * 0.25

  // Find winners
  const fiveMatchWinners: typeof eligibleUsers = []
  const fourMatchWinners: typeof eligibleUsers = []
  const threeMatchWinners: typeof eligibleUsers = []

  eligibleUsers?.forEach((user: any) => {
    const scores = user.golf_scores?.map((s: any) => s.score) || []
    if (scores.length < 5) return

    const matches = countMatches(scores, drawnNumbers)
    if (matches === 5) fiveMatchWinners.push(user)
    else if (matches === 4) fourMatchWinners.push(user)
    else if (matches === 3) threeMatchWinners.push(user)
  })

  const winners: DrawResult['winners'] = []

  // 5-match: jackpot
  const jackpotPrize = fiveMatchWinners.length > 0
    ? jackpotShare / fiveMatchWinners.length
    : 0

  fiveMatchWinners?.forEach((u: any) => {
    winners.push({
      userId: u.id,
      matchCount: 5,
      matchType: '5-match',
      prize: jackpotPrize,
      scores: u.golf_scores?.map((s: any) => s.score) || [],
    })
  })

  // 4-match
  const fourPrize = fourMatchWinners.length > 0
    ? fourMatchShare / fourMatchWinners.length
    : 0
  fourMatchWinners?.forEach((u: any) => {
    winners.push({
      userId: u.id,
      matchCount: 4,
      matchType: '4-match',
      prize: fourPrize,
      scores: u.golf_scores?.map((s: any) => s.score) || [],
    })
  })

  // 3-match
  const threePrize = threeMatchWinners.length > 0
    ? threeMatchShare / threeMatchWinners.length
    : 0
  threeMatchWinners?.forEach((u: any) => {
    winners.push({
      userId: u.id,
      matchCount: 3,
      matchType: '3-match',
      prize: threePrize,
      scores: u.golf_scores?.map((s: any) => s.score) || [],
    })
  })

  if (!simulate) {
    // Save draw results
    await db.from('draws').update({
      drawn_numbers: drawnNumbers,
      status: 'published',
      published_at: new Date().toISOString(),
      jackpot_carryover: fiveMatchWinners.length === 0 ? jackpotShare : 0,
    }).eq('id', drawId)

    // Save winners
    for (const winner of winners) {
      await db.from('winners').insert({
        draw_id: drawId,
        user_id: winner.userId,
        match_type: winner.matchType,
        prize_amount: winner.prize,
        status: 'pending',
      })
    }
  }

  return {
    drawnNumbers,
    winners,
    poolBreakdown: {
      total: poolTotal,
      jackpot: jackpotShare,
      fourMatch: fourMatchShare,
      threeMatch: threeMatchShare,
    },
  }
}
