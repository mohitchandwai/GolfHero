import type { NextApiResponse } from 'next'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'
import { supabaseAdmin } from '@/lib/supabase'

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'PUT') return res.status(405).end()
  const { charityId, percentage } = req.body
  const p = parseFloat(percentage)
  if (p < 10 || p > 100) return res.status(400).json({ error: 'Percentage must be between 10 and 100' })

  const db = supabaseAdmin()
  await db.from('users').update({ charity_id: charityId, charity_percentage: p }).eq('id', req.user.userId)
  return res.status(200).json({ ok: true })
}

export default withAuth(handler)
