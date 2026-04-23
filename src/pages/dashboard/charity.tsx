import { GetServerSideProps } from 'next'
import Head from 'next/head'
import { useState } from 'react'
import { getUserFromToken } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import DashboardLayout from '@/components/DashboardLayout'
import { Heart, ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'

export default function CharityPage({ user, charities, myCharity, contributions }: any) {
  const [selectedCharity, setSelectedCharity] = useState(user.charity_id || '')
  const [percentage, setPercentage] = useState(user.charity_percentage || 10)
  const [donationAmount, setDonationAmount] = useState('')
  const [saving, setSaving] = useState(false)
  const [donating, setDonating] = useState(false)

  const totalContributed = contributions?.reduce((sum: number, c: any) => sum + (c.amount || 0), 0) || 0

  const saveCharity = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/user/charity', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ charityId: selectedCharity, percentage }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Charity settings saved!')
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const makeDonation = async () => {
    const amount = parseFloat(donationAmount)
    if (!amount || amount < 1) return toast.error('Enter a valid donation amount')
    setDonating(true)
    try {
      const res = await fetch('/api/user/donate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ charityId: selectedCharity, amount }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success(`£${amount.toFixed(2)} donation recorded!`)
      setDonationAmount('')
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setDonating(false)
    }
  }

  return (
    <>
      <Head><title>My Charity — GolfHero</title></Head>
      <DashboardLayout user={user}>
        <h1 className="font-display text-3xl font-bold text-white mb-2">My Charity</h1>
        <p className="text-gray-400 mb-8">Manage your charitable giving — a minimum of 10% of your subscription goes to your chosen charity.</p>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* My impact */}
            {myCharity && (
              <div className="bg-card border border-brand-500/20 rounded-2xl p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 rounded-xl bg-brand-500/10 flex items-center justify-center flex-shrink-0">
                    <Heart size={24} className="text-brand-400" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-white">{myCharity.name}</h2>
                    <div className="badge badge-green text-xs mt-1">{myCharity.category}</div>
                  </div>
                </div>
                <p className="text-gray-400 text-sm mb-4">{myCharity.description}</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#0f0f1e] rounded-xl p-4 text-center">
                    <div className="font-display text-2xl font-bold text-brand-400">£{totalContributed.toFixed(2)}</div>
                    <div className="text-gray-500 text-xs mt-1">Your total contribution</div>
                  </div>
                  <div className="bg-[#0f0f1e] rounded-xl p-4 text-center">
                    <div className="font-display text-2xl font-bold text-white">{percentage}%</div>
                    <div className="text-gray-500 text-xs mt-1">Of your subscription</div>
                  </div>
                </div>
                {myCharity.website_url && (
                  <a href={myCharity.website_url} target="_blank" rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-2 text-brand-400 hover:text-brand-300 text-sm">
                    Visit charity website <ExternalLink size={14} />
                  </a>
                )}
              </div>
            )}

            {/* Change charity */}
            <div className="bg-card border border-[#2a2a4a] rounded-2xl p-6">
              <h3 className="font-display text-xl font-bold text-white mb-4">Update Charity Settings</h3>

              <div className="mb-4">
                <label className="text-sm text-gray-400 mb-2 block">Choose Charity</label>
                <select
                  className="gh-input"
                  value={selectedCharity}
                  onChange={e => setSelectedCharity(e.target.value)}
                >
                  <option value="">Select a charity...</option>
                  {charities?.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name} — {c.category}</option>
                  ))}
                </select>
              </div>

              <div className="mb-6">
                <label className="text-sm text-gray-400 mb-2 block">
                  Contribution Percentage: <span className="text-brand-400 font-bold">{percentage}%</span>
                </label>
                <input
                  type="range" min="10" max="100" step="5"
                  value={percentage}
                  onChange={e => setPercentage(parseInt(e.target.value))}
                  className="w-full accent-brand-500"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>10% (minimum)</span>
                  <span>100%</span>
                </div>
              </div>

              <button onClick={saveCharity} disabled={saving || !selectedCharity}
                className="btn-primary py-2 px-6 disabled:opacity-60">
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>

            {/* Independent donation */}
            <div className="bg-card border border-[#2a2a4a] rounded-2xl p-6">
              <h3 className="font-display text-xl font-bold text-white mb-2">Make an Additional Donation</h3>
              <p className="text-gray-400 text-sm mb-4">Donate directly to your chosen charity, independent of your subscription.</p>
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">£</span>
                  <input
                    type="number" min="1" step="0.01" className="gh-input pl-7"
                    placeholder="0.00" value={donationAmount}
                    onChange={e => setDonationAmount(e.target.value)}
                  />
                </div>
                <button onClick={makeDonation} disabled={donating || !selectedCharity}
                  className="btn-primary flex items-center gap-2 text-sm py-2 px-4 disabled:opacity-60">
                  <Heart size={14} /> Donate
                </button>
              </div>
            </div>
          </div>

          {/* Contribution history */}
          <div className="bg-card border border-[#2a2a4a] rounded-2xl p-6 h-fit">
            <h3 className="font-display text-lg font-bold text-white mb-4">Contribution History</h3>
            {contributions?.length > 0 ? (
              <div className="space-y-3">
                {contributions.slice(0, 10).map((c: any) => (
                  <div key={c.id} className="flex items-center justify-between py-2 border-b border-[#1a1a2e] last:border-0">
                    <div>
                      <div className="text-white text-sm font-medium">£{c.amount?.toFixed(2)}</div>
                      <div className="text-gray-500 text-xs">{c.contribution_date}</div>
                    </div>
                    <span className={`badge text-xs ${c.source === 'manual' ? 'badge-gold' : 'badge-green'}`}>
                      {c.source}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center py-4">No contributions yet</p>
            )}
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

  const db = supabaseAdmin()
  const { data: charities } = await db.from('charities').select('*').eq('is_active', true)
  const { data: myCharity } = user.charity_id
    ? await db.from('charities').select('*').eq('id', user.charity_id).single()
    : { data: null }
  const { data: contributions } = await db.from('charity_contributions')
    .select('*').eq('user_id', user.id).order('contribution_date', { ascending: false })

  return {
    props: {
      user: JSON.parse(JSON.stringify(user)),
      charities: JSON.parse(JSON.stringify(charities || [])),
      myCharity: JSON.parse(JSON.stringify(myCharity || null)),
      contributions: JSON.parse(JSON.stringify(contributions || [])),
    },
  }
}
