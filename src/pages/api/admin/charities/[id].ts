import type { NextApiResponse } from 'next'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'
import { supabaseAdmin } from '@/lib/supabase'

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  const { id } = req.query as { id: string }
  const db = supabaseAdmin()

  if (req.method === 'PUT') {
    const { name, description, category, website_url, is_featured, is_active } = req.body
    const { error } = await db.from('charities').update({ name, description, category, website_url, is_featured, is_active }).eq('id', id)
    if (error) return res.status(500).json({ error: error.message })
    return res.status(200).json({ ok: true })
  }

  if (req.method === 'DELETE') {
    await db.from('charities').delete().eq('id', id)
    return res.status(200).json({ ok: true })
  }

  return res.status(405).end()
}

export default withAuth(handler, { requireAdmin: true })
