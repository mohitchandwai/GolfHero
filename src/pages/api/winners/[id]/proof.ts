import type { NextApiResponse } from 'next'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'
import { supabaseAdmin } from '@/lib/supabase'

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const { id } = req.query as { id: string }
  const { proofUrl } = req.body
  if (!proofUrl) return res.status(400).json({ error: 'Proof URL required' })

  const db = supabaseAdmin()
  const { data: winner } = await db.from('winners').select('user_id, status').eq('id', id).single()
  if (!winner || winner.user_id !== req.user.userId) return res.status(403).json({ error: 'Forbidden' })
  if (winner.status !== 'pending') return res.status(400).json({ error: 'Proof already submitted' })

  await db.from('winners').update({
    proof_url: proofUrl,
    status: 'proof_submitted',
    proof_submitted_at: new Date().toISOString(),
  }).eq('id', id)

  return res.status(200).json({ ok: true })
}

export default withAuth(handler)
