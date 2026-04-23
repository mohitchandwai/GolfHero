import type { NextApiResponse } from 'next'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'
import { supabaseAdmin } from '@/lib/supabase'

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const { title, drawMonth, drawMode, poolTotal } = req.body

  const db = supabaseAdmin()
  const { data: draw, error } = await db.from('draws').insert({
    title,
    draw_month: drawMonth,
    draw_mode: drawMode || 'random',
    pool_total: parseFloat(poolTotal) || 0,
    status: 'pending',
  }).select().single()

  if (error) return res.status(500).json({ error: error.message })
  return res.status(200).json({ draw })
}

export default withAuth(handler, { requireAdmin: true })
