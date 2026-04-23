import type { NextApiResponse } from 'next'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'
import { supabaseAdmin } from '@/lib/supabase'
import { comparePassword, hashPassword } from '@/lib/auth'

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'PUT') return res.status(405).end()
  const { currentPassword, newPassword } = req.body
  if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Both passwords required' })
  if (newPassword.length < 8) return res.status(400).json({ error: 'New password must be at least 8 characters' })

  const db = supabaseAdmin()
  const { data: user } = await db.from('users').select('password_hash').eq('id', req.user.userId).single()
  if (!user) return res.status(404).json({ error: 'User not found' })

  const valid = await comparePassword(currentPassword, user.password_hash)
  if (!valid) return res.status(400).json({ error: 'Current password is incorrect' })

  const newHash = await hashPassword(newPassword)
  await db.from('users').update({ password_hash: newHash }).eq('id', req.user.userId)
  return res.status(200).json({ ok: true })
}

export default withAuth(handler)
