import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
})

export const PLANS = {
  monthly: {
    id: process.env.STRIPE_MONTHLY_PRICE_ID || 'price_monthly',
    name: 'Monthly',
    price: 9.99,
    interval: 'month',
    charityMin: 0.999, // 10% of 9.99
    poolContribution: 3.0,
  },
  yearly: {
    id: process.env.STRIPE_YEARLY_PRICE_ID || 'price_yearly',
    name: 'Yearly',
    price: 99.99,
    interval: 'year',
    charityMin: 9.999, // 10% of 99.99
    poolContribution: 30.0,
  },
}

export async function createCheckoutSession({
  userId,
  email,
  plan,
  successUrl,
  cancelUrl,
}: {
  userId: string
  email: string
  plan: 'monthly' | 'yearly'
  successUrl: string
  cancelUrl: string
}) {
  const planDetails = PLANS[plan]

  const session = await stripe.checkout.sessions.create({
    customer_email: email,
    client_reference_id: userId,
    payment_method_types: ['card'],
    mode: 'subscription',
    line_items: [
      {
        price: planDetails.id,
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: {
      userId,
      plan,
    },
  })

  return session
}

export async function createPortalSession(customerId: string, returnUrl: string) {
  return stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  })
}
