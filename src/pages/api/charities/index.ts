import type { NextApiRequest, NextApiResponse } from 'next'
import { supabaseAdmin } from '@/lib/supabase'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).end()
  const db = supabaseAdmin()
  const { data: charities } = await db.from('charities').select('*').eq('is_active', true).order('is_featured', { ascending: false })
  return res.status(200).json({ charities: charities || [] })
}
