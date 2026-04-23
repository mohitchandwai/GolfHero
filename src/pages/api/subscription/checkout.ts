import type { NextApiResponse } from 'next'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'
import { supabaseAdmin } from '@/lib/supabase'
import { createCheckoutSession } from '@/lib/stripe'

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const { plan } = req.body
  if (!['monthly', 'yearly'].includes(plan)) return res.status(400).json({ error: 'Invalid plan' })

  const db = supabaseAdmin()
  const { data: user } = await db.from('users').select('email').eq('id', req.user.userId).single()
  if (!user) return res.status(404).json({ error: 'User not found' })

  const session = await createCheckoutSession({
    userId: req.user.userId,
    email: user.email,
    plan,
    successUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?subscribed=true`,
    cancelUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/settings`,
  })

  return res.status(200).json({ url: session.url })
}

export default withAuth(handler)
