import type { NextApiResponse } from 'next'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'
import { supabaseAdmin } from '@/lib/supabase'

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const { charityId, amount } = req.body
  if (!charityId || !amount || amount < 1) return res.status(400).json({ error: 'Valid charity and amount required' })

  const db = supabaseAdmin()
  await db.from('charity_contributions').insert({
    user_id: req.user.userId,
    charity_id: charityId,
    amount: parseFloat(amount),
    contribution_date: new Date().toISOString().split('T')[0],
    source: 'manual',
  })
  // Update charity total
  await db.rpc('increment_charity_total', { charity_id: charityId, amount: parseFloat(amount) }).maybeSingle()
  return res.status(200).json({ ok: true })
}

export default withAuth(handler)
