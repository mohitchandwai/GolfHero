import type { NextApiResponse } from 'next'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'
import { supabaseAdmin } from '@/lib/supabase'
import { createPortalSession } from '@/lib/stripe'

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()

  const db = supabaseAdmin()
  const { data: user } = await db.from('users').select('stripe_customer_id').eq('id', req.user.userId).single()
  if (!user?.stripe_customer_id) return res.status(400).json({ error: 'No billing account found' })

  const session = await createPortalSession(
    user.stripe_customer_id,
    `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/settings`
  )
  return res.status(200).json({ url: session.url })
}

export default withAuth(handler)
