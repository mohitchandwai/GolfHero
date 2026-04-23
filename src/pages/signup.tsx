import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/router'
import toast from 'react-hot-toast'
import { ArrowLeft, Eye, EyeOff, CheckCircle } from 'lucide-react'

const PLANS = [
  { id: 'monthly', label: 'Monthly', price: '£9.99/mo', desc: 'Billed monthly' },
  { id: 'yearly', label: 'Yearly', price: '£99.99/yr', desc: 'Save £19.89 — best value', badge: 'Popular' },
]

export default function Signup() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    plan: 'monthly',
    charityId: '',
  })
  const [charities, setCharities] = useState<any[]>([])

  const loadCharities = async () => {
    try {
      const res = await fetch('/api/charities')
      const data = await res.json()
      setCharities(data.charities || [])
    } catch {}
  }

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault()
    if (form.password.length < 8) return toast.error('Password must be at least 8 characters')
    loadCharities()
    setStep(2)
  }

  const handleStep2 = (e: React.FormEvent) => {
    e.preventDefault()
    setStep(3)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Signup failed')

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl
      } else {
        toast.success('Account created! Please subscribe to activate.')
        router.push('/dashboard')
      }
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Head><title>Join GolfHero</title></Head>
      <div className="min-h-screen bg-hero-gradient flex items-center justify-center p-4">
        <div className="orb w-[400px] h-[400px] bg-brand-500 top-[-100px] right-[-100px]" />

        <div className="w-full max-w-lg relative">
          <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors text-sm">
            <ArrowLeft size={16} /> Back
          </Link>

          {/* Progress */}
          <div className="flex items-center gap-2 mb-8">
            {[1, 2, 3].map(s => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step >= s ? 'bg-brand-500 text-white' : 'bg-[#1a1a2e] text-gray-500 border border-[#2a2a4a]'}`}>
                  {step > s ? <CheckCircle size={16} /> : s}
                </div>
                {s < 3 && <div className={`flex-1 h-px w-16 ${step > s ? 'bg-brand-500' : 'bg-[#2a2a4a]'}`} />}
              </div>
            ))}
            <span className="text-gray-400 text-sm ml-2">
              {step === 1 ? 'Your details' : step === 2 ? 'Choose plan' : 'Pick charity'}
            </span>
          </div>

          <div className="bg-card border border-[#2a2a4a] rounded-2xl p-8">
            {/* STEP 1 */}
            {step === 1 && (
              <>
                <h1 className="font-display text-3xl font-bold text-white mb-2">Create account</h1>
                <p className="text-gray-400 mb-8">Join thousands of golfers making an impact</p>
                <form onSubmit={handleStep1} className="space-y-5">
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Full name</label>
                    <input className="gh-input" placeholder="John Smith" value={form.name}
                      onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Email address</label>
                    <input type="email" className="gh-input" placeholder="you@example.com" value={form.email}
                      onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Password</label>
                    <div className="relative">
                      <input type={showPw ? 'text' : 'password'} className="gh-input pr-10"
                        placeholder="Min. 8 characters" value={form.password}
                        onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
                      <button type="button" onClick={() => setShowPw(!showPw)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                        {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <button type="submit" className="btn-primary w-full py-3">Continue →</button>
                </form>
                <p className="text-center text-gray-400 text-sm mt-6">
                  Already a member?{' '}
                  <Link href="/login" className="text-brand-400 hover:text-brand-300">Sign In</Link>
                </p>
              </>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <>
                <h1 className="font-display text-3xl font-bold text-white mb-2">Choose your plan</h1>
                <p className="text-gray-400 mb-8">Both plans include full draw access and charity giving</p>
                <form onSubmit={handleStep2} className="space-y-4">
                  {PLANS.map(plan => (
                    <label key={plan.id} className={`block p-5 rounded-xl border-2 cursor-pointer transition-all ${form.plan === plan.id ? 'border-brand-500 bg-brand-500/5' : 'border-[#2a2a4a] hover:border-[#3a3a5a]'}`}>
                      <input type="radio" name="plan" value={plan.id} checked={form.plan === plan.id}
                        onChange={e => setForm(f => ({ ...f, plan: e.target.value }))} className="sr-only" />
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-white font-semibold">{plan.label}</span>
                            {plan.badge && <span className="badge badge-gold text-xs">{plan.badge}</span>}
                          </div>
                          <div className="text-gray-400 text-sm mt-0.5">{plan.desc}</div>
                        </div>
                        <div className="font-display text-xl font-bold text-brand-400">{plan.price}</div>
                      </div>
                    </label>
                  ))}
                  <div className="flex gap-3 mt-6">
                    <button type="button" onClick={() => setStep(1)} className="btn-outline flex-1 py-3">← Back</button>
                    <button type="submit" className="btn-primary flex-1 py-3">Continue →</button>
                  </div>
                </form>
              </>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <>
                <h1 className="font-display text-3xl font-bold text-white mb-2">Choose your charity</h1>
                <p className="text-gray-400 mb-8">10% of your subscription goes here. You can change this later.</p>
                <form onSubmit={handleSubmit} className="space-y-3">
                  {charities.length === 0 ? (
                    <div className="space-y-3">
                      {[1,2,3].map(i => (
                        <div key={i} className="h-16 rounded-xl shimmer" />
                      ))}
                    </div>
                  ) : (
                    charities.map((charity: any) => (
                      <label key={charity.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${form.charityId === charity.id ? 'border-brand-500 bg-brand-500/5' : 'border-[#2a2a4a] hover:border-[#3a3a5a]'}`}>
                        <input type="radio" name="charity" value={charity.id} checked={form.charityId === charity.id}
                          onChange={e => setForm(f => ({ ...f, charityId: e.target.value }))} className="sr-only" />
                        <div className="w-10 h-10 rounded-lg bg-brand-500/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-brand-400 text-xl">🫶</span>
                        </div>
                        <div>
                          <div className="text-white font-medium">{charity.name}</div>
                          <div className="text-gray-400 text-xs">{charity.category}</div>
                        </div>
                      </label>
                    ))
                  )}
                  <div className="flex gap-3 mt-6">
                    <button type="button" onClick={() => setStep(2)} className="btn-outline flex-1 py-3">← Back</button>
                    <button type="submit" disabled={loading || !form.charityId} className="btn-gold flex-1 py-3 disabled:opacity-60">
                      {loading ? 'Creating...' : 'Create & Subscribe →'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
