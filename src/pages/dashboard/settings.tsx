import { GetServerSideProps } from 'next'
import Head from 'next/head'
import { useState } from 'react'
import { getUserFromToken } from '@/lib/auth'
import DashboardLayout from '@/components/DashboardLayout'
import { User, CreditCard, Lock, ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'
import { PLANS } from '@/lib/stripe'

export default function SettingsPage({ user }: any) {
  const [profile, setProfile] = useState({ name: user.name, email: user.email })
  const [passwords, setPasswords] = useState({ current: '', newPw: '', confirm: '' })
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPw, setSavingPw] = useState(false)
  const [subscribing, setSubscribing] = useState(false)

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Profile updated!')
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSavingProfile(false)
    }
  }

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (passwords.newPw !== passwords.confirm) return toast.error('Passwords do not match')
    if (passwords.newPw.length < 8) return toast.error('Password must be at least 8 characters')
    setSavingPw(true)
    try {
      const res = await fetch('/api/user/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: passwords.current, newPassword: passwords.newPw }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Password changed!')
      setPasswords({ current: '', newPw: '', confirm: '' })
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSavingPw(false)
    }
  }

  const subscribe = async (plan: 'monthly' | 'yearly') => {
    setSubscribing(true)
    try {
      const res = await fetch('/api/subscription/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      window.location.href = data.url
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSubscribing(false)
    }
  }

  const manageSubscription = async () => {
    try {
      const res = await fetch('/api/subscription/portal', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      window.location.href = data.url
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  return (
    <>
      <Head><title>Settings — GolfHero</title></Head>
      <DashboardLayout user={user}>
        <h1 className="font-display text-3xl font-bold text-white mb-8">Settings</h1>

        <div className="max-w-2xl space-y-6">
          {/* Profile */}
          <div className="bg-card border border-[#2a2a4a] rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <User size={20} className="text-brand-400" />
              <h2 className="font-display text-xl font-bold text-white">Profile</h2>
            </div>
            <form onSubmit={saveProfile} className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Full Name</label>
                <input className="gh-input" value={profile.name}
                  onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Email Address</label>
                <input type="email" className="gh-input" value={profile.email}
                  onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} required />
              </div>
              <button type="submit" disabled={savingProfile} className="btn-primary py-2 px-6 disabled:opacity-60">
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </div>

          {/* Subscription */}
          <div className="bg-card border border-[#2a2a4a] rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <CreditCard size={20} className="text-brand-400" />
              <h2 className="font-display text-xl font-bold text-white">Subscription</h2>
            </div>

            {user.subscription_status === 'active' ? (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="badge badge-green">Active</span>
                  <span className="text-white font-medium capitalize">{user.subscription_plan} Plan</span>
                </div>
                <button onClick={manageSubscription}
                  className="btn-outline flex items-center gap-2 text-sm py-2 px-4">
                  <ExternalLink size={14} /> Manage Billing (Stripe)
                </button>
              </div>
            ) : (
              <div>
                <p className="text-gray-400 text-sm mb-4">You don't have an active subscription. Subscribe to enter monthly draws!</p>
                <div className="grid sm:grid-cols-2 gap-4">
                  {(['monthly', 'yearly'] as const).map(plan => (
                    <div key={plan} className="border border-[#2a2a4a] rounded-xl p-4">
                      <div className="text-white font-semibold capitalize mb-1">{plan}</div>
                      <div className="font-display text-xl font-bold text-brand-400 mb-3">
                        {plan === 'monthly' ? '£9.99/mo' : '£99.99/yr'}
                      </div>
                      <button
                        onClick={() => subscribe(plan)}
                        disabled={subscribing}
                        className={`w-full text-sm py-2 px-4 disabled:opacity-60 ${plan === 'yearly' ? 'btn-gold' : 'btn-primary'}`}
                      >
                        Subscribe {plan === 'yearly' ? '(Best Value)' : ''}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Change Password */}
          <div className="bg-card border border-[#2a2a4a] rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <Lock size={20} className="text-brand-400" />
              <h2 className="font-display text-xl font-bold text-white">Change Password</h2>
            </div>
            <form onSubmit={changePassword} className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Current Password</label>
                <input type="password" className="gh-input" value={passwords.current}
                  onChange={e => setPasswords(p => ({ ...p, current: e.target.value }))} required />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">New Password</label>
                <input type="password" className="gh-input" value={passwords.newPw}
                  onChange={e => setPasswords(p => ({ ...p, newPw: e.target.value }))} required />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Confirm New Password</label>
                <input type="password" className="gh-input" value={passwords.confirm}
                  onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))} required />
              </div>
              <button type="submit" disabled={savingPw} className="btn-primary py-2 px-6 disabled:opacity-60">
                {savingPw ? 'Updating...' : 'Change Password'}
              </button>
            </form>
          </div>
        </div>
      </DashboardLayout>
    </>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ req }) => {
  const token = req.cookies['gh_token']
  if (!token) return { redirect: { destination: '/login', permanent: false } }
  const user = await getUserFromToken(token)
  if (!user) return { redirect: { destination: '/login', permanent: false } }
  return { props: { user: JSON.parse(JSON.stringify(user)) } }
}
