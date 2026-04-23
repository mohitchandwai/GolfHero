import type { NextApiResponse } from 'next'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'
import { supabaseAdmin } from '@/lib/supabase'

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'PUT') return res.status(405).end()
  const { name, email } = req.body
  if (!name || !email) return res.status(400).json({ error: 'Name and email required' })
  
  const db = supabaseAdmin()
  const { error } = await db.from('users').update({ name, email: email.toLowerCase() }).eq('id', req.user.userId)
  if (error) return res.status(500).json({ error: error.message })
  return res.status(200).json({ ok: true })
}

export default withAuth(handler)
