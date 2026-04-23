import Head from 'next/head'
import Link from 'next/link'
import { CheckCircle } from 'lucide-react'

export default function SubscriptionSuccess() {
  return (
    <>
      <Head><title>Subscribed! — GolfHero</title></Head>
      <div className="min-h-screen bg-hero-gradient flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-brand-500/10 flex items-center justify-center mx-auto mb-6 glow-green">
            <CheckCircle size={40} className="text-brand-400" />
          </div>
          <h1 className="font-display text-4xl font-bold text-white mb-4">You're subscribed!</h1>
          <p className="text-gray-400 mb-8">Welcome to GolfHero. Start entering your scores to be entered in the next monthly draw.</p>
          <Link href="/dashboard/scores" className="btn-primary inline-flex items-center gap-2 py-3 px-8">
            Add Your Scores →
          </Link>
        </div>
      </div>
    </>
  )
}
