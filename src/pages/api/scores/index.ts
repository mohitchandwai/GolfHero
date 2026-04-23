import type { NextApiRequest, NextApiResponse } from 'next'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'
import { supabaseAdmin } from '@/lib/supabase'

async function getUserScores(userId: string) {
  const db = supabaseAdmin()
  const { data } = await db.from('golf_scores').select('*')
    .eq('user_id', userId).order('date', { ascending: false }).limit(5)
  return data || []
}

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  const db = supabaseAdmin()

  if (req.method === 'GET') {
    const scores = await getUserScores(req.user.userId)
    return res.status(200).json({ scores })
  }

  if (req.method === 'POST') {
    const { score, date } = req.body
    if (!score || !date) return res.status(400).json({ error: 'Score and date required' })
    const s = parseInt(score)
    if (s < 1 || s > 45) return res.status(400).json({ error: 'Score must be between 1 and 45' })

    // Check duplicate date
    const { data: existing } = await db.from('golf_scores').select('id')
      .eq('user_id', req.user.userId).eq('date', date).single()
    if (existing) return res.status(400).json({ error: 'A score already exists for this date. Edit or delete the existing entry.' })

    // Check if user has 5 scores — if so, delete the oldest
    const currentScores = await getUserScores(req.user.userId)
    if (currentScores.length >= 5) {
      const oldest = currentScores[currentScores.length - 1]
      await db.from('golf_scores').delete().eq('id', oldest.id)
    }

    const { error } = await db.from('golf_scores').insert({
      user_id: req.user.userId, score: s, date,
    })
    if (error) return res.status(500).json({ error: error.message })

    const scores = await getUserScores(req.user.userId)
    return res.status(200).json({ scores })
  }

  return res.status(405).end()
}

export default withAuth(handler)
