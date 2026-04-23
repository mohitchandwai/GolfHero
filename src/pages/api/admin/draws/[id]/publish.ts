import type { NextApiResponse } from 'next'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'
import { supabaseAdmin } from '@/lib/supabase'
import { runDraw } from '@/lib/draw'
import { sendDrawResultEmail } from '@/lib/email'

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const { id } = req.query as { id: string }
  const db = supabaseAdmin()
  const { data: draw } = await db.from('draws').select('*').eq('id', id).single()
  if (!draw) return res.status(404).json({ error: 'Draw not found' })
  if (draw.status === 'published') return res.status(400).json({ error: 'Already published' })

  try {
    const result = await runDraw(id, draw.draw_mode, false)
    for (const winner of result.winners) {
      const { data: u } = await db.from('users').select('email, name').eq('id', winner.userId).single()
      if (u) sendDrawResultEmail(u.email, u.name, { match: winner.matchType, prize: winner.prize }).catch(console.error)
    }
    return res.status(200).json({ drawnNumbers: result.drawnNumbers, winners: result.winners.length })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
}

export default withAuth(handler, { requireAdmin: true })
