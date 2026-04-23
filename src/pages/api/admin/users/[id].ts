import type { NextApiResponse } from 'next'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'
import { supabaseAdmin } from '@/lib/supabase'

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'PUT') return res.status(405).end()
  const { id } = req.query as { id: string }
  const { name, subscription_status, subscription_plan } = req.body

  const db = supabaseAdmin()
  const { error } = await db.from('users').update({ name, subscription_status, subscription_plan }).eq('id', id)
  if (error) return res.status(500).json({ error: error.message })
  return res.status(200).json({ ok: true })
}

export default withAuth(handler, { requireAdmin: true })
