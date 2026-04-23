import type { NextApiResponse } from 'next'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'
import { supabaseAdmin } from '@/lib/supabase'

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const { name, description, category, website_url, is_featured, is_active } = req.body
  if (!name) return res.status(400).json({ error: 'Name required' })

  const db = supabaseAdmin()
  const { data: charity, error } = await db.from('charities').insert({
    name, description, category, website_url, is_featured: !!is_featured, is_active: is_active !== false,
  }).select().single()

  if (error) return res.status(500).json({ error: error.message })
  return res.status(200).json({ charity })
}

export default withAuth(handler, { requireAdmin: true })
