import type { NextApiResponse } from 'next'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'
import { supabaseAdmin } from '@/lib/supabase'
import { runDraw } from '@/lib/draw'

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const { id } = req.query as { id: string }
  const db = supabaseAdmin()
  const { data: draw } = await db.from('draws').select('*').eq('id', id).single()
  if (!draw) return res.status(404).json({ error: 'Draw not found' })

  try {
    const result = await runDraw(id, draw.draw_mode, true)
    await db.from('draws').update({ status: 'simulated', simulation_result: result }).eq('id', id)
    return res.status(200).json(result)
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
}

export default withAuth(handler, { requireAdmin: true })
