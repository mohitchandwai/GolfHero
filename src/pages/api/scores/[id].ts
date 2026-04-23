import type { NextApiResponse } from 'next'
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
  const { id } = req.query as { id: string }

  // Verify ownership
  const { data: score } = await db.from('golf_scores').select('user_id').eq('id', id).single()
  if (!score || score.user_id !== req.user.userId) return res.status(403).json({ error: 'Forbidden' })

  if (req.method === 'PUT') {
    const { score: newScore, date } = req.body
    const s = parseInt(newScore)
    if (s < 1 || s > 45) return res.status(400).json({ error: 'Score must be between 1 and 45' })

    // Check duplicate date (excluding current)
    const { data: dup } = await db.from('golf_scores').select('id')
      .eq('user_id', req.user.userId).eq('date', date).neq('id', id).single()
    if (dup) return res.status(400).json({ error: 'A score already exists for this date' })

    const { error } = await db.from('golf_scores').update({ score: s, date }).eq('id', id)
    if (error) return res.status(500).json({ error: error.message })

    const scores = await getUserScores(req.user.userId)
    return res.status(200).json({ scores })
  }

  if (req.method === 'DELETE') {
    await db.from('golf_scores').delete().eq('id', id)
    const scores = await getUserScores(req.user.userId)
    return res.status(200).json({ scores })
  }

  return res.status(405).end()
}

export default withAuth(handler)
