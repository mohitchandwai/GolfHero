import type { NextApiResponse } from 'next'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'
import { supabaseAdmin } from '@/lib/supabase'
import { sendPayoutEmail } from '@/lib/email'

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'PUT') return res.status(405).end()
  const { id } = req.query as { id: string }
  const { status, adminNotes } = req.body

  const db = supabaseAdmin()
  const updates: any = { status, admin_notes: adminNotes || null }
  if (status === 'paid') updates.paid_at = new Date().toISOString()

  const { error } = await db.from('winners').update(updates).eq('id', id)
  if (error) return res.status(500).json({ error: error.message })

  if (status === 'paid') {
    const { data: winner } = await db.from('winners').select('prize_amount, users(email, name)').eq('id', id).single()
    if (winner?.users) {
      const u = winner.users as any
      sendPayoutEmail(u.email, u.name, winner.prize_amount).catch(console.error)
    }
  }

  return res.status(200).json({ ok: true })
}

export default withAuth(handler, { requireAdmin: true })
