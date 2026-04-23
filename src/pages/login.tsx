import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/router'
import toast from 'react-hot-toast'
import { Eye, EyeOff, ArrowLeft } from 'lucide-react'

export default function Login() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Login failed')

      toast.success('Welcome back!')
      if (data.user.role === 'admin') {
        router.push('/admin')
      } else {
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
      <Head><title>Sign In — GolfHero</title></Head>
      <div className="min-h-screen bg-hero-gradient flex items-center justify-center p-4">
        <div className="orb w-[400px] h-[400px] bg-brand-500 top-[-100px] left-[-100px]" />
        <div className="orb w-[300px] h-[300px] bg-gold-500 bottom-[-100px] right-[-100px]" />

        <div className="w-full max-w-md relative">
          <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors text-sm">
            <ArrowLeft size={16} /> Back to home
          </Link>

          <div className="bg-card border border-[#2a2a4a] rounded-2xl p-8">
            <div className="flex items-center gap-2 mb-8">
              <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
                <span className="text-white font-display font-bold text-lg">G</span>
              </div>
              <span className="font-display font-bold text-xl text-white">GolfHero</span>
            </div>

            <h1 className="font-display text-3xl font-bold text-white mb-2">Welcome back</h1>
            <p className="text-gray-400 mb-8">Sign in to your account</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Email address</label>
                <input
                  type="email"
                  className="gh-input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  required
                />
              </div>

              <div>
                <label className="text-sm text-gray-400 mb-2 block">Password</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    className="gh-input pr-10"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                  >
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3 text-base disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p className="text-center text-gray-400 text-sm mt-8">
              Don't have an account?{' '}
              <Link href="/signup" className="text-brand-400 hover:text-brand-300 font-medium">
                Join GolfHero
              </Link>
            </p>

            {/* Demo credentials */}
            <div className="mt-6 p-4 bg-[#0f0f1e] rounded-xl border border-[#2a2a4a]">
              <p className="text-xs text-gray-500 text-center mb-2 font-semibold uppercase tracking-wide">Demo Credentials</p>
              <p className="text-xs text-gray-400 text-center">Admin: admin@golfhero.com / Admin@123</p>
              <p className="text-xs text-gray-500 text-center mt-1">(Create a user account via Sign Up)</p>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
