import type { NextApiRequest, NextApiResponse } from 'next'
import { supabaseAdmin } from '@/lib/supabase'
import { hashPassword, signToken } from '@/lib/auth'
import { serialize } from 'cookie'
import { sendWelcomeEmail } from '@/lib/email'
import { createCheckoutSession } from '@/lib/stripe'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const { name, email, password, plan, charityId } = req.body

  if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password required' })
  if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' })

  const db = supabaseAdmin()
  const { data: existing } = await db.from('users').select('id').eq('email', email.toLowerCase()).single()
  if (existing) return res.status(400).json({ error: 'Email already registered' })

  const passwordHash = await hashPassword(password)
  const { data: user, error } = await db.from('users').insert({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password_hash: passwordHash,
    charity_id: charityId || null,
    charity_percentage: 10,
  }).select().single()

  if (error || !user) return res.status(500).json({ error: 'Failed to create account' })

  // Set auth cookie
  const token = signToken({ userId: user.id, email: user.email, role: user.role })
  res.setHeader('Set-Cookie', serialize('gh_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  }))

  // Send welcome email (non-blocking)
  sendWelcomeEmail(user.email, user.name).catch(console.error)

  // Create Stripe checkout if plan selected
  if (plan && process.env.STRIPE_SECRET_KEY && !process.env.STRIPE_SECRET_KEY.includes('your_')) {
    try {
      const session = await createCheckoutSession({
        userId: user.id,
        email: user.email,
        plan: plan as 'monthly' | 'yearly',
        successUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?subscribed=true`,
        cancelUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/settings`,
      })
      return res.status(200).json({ user, checkoutUrl: session.url })
    } catch (e) {
      console.error('Stripe error:', e)
    }
  }

  return res.status(200).json({ user })
}
