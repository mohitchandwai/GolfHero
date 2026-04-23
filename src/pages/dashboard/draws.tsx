import { GetServerSideProps } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import { getUserFromToken } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import DashboardLayout from '@/components/DashboardLayout'
import { Trophy, Upload } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function DrawsPage({ user, draws, winners }: any) {
  const [proofUrls, setProofUrls] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState<string | null>(null)

  const submitProof = async (winnerId: string) => {
    const url = proofUrls[winnerId]
    if (!url) return toast.error('Please enter proof URL')
    setSubmitting(winnerId)
    try {
      const res = await fetch(`/api/winners/${winnerId}/proof`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ proofUrl: url }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Proof submitted! Admin will review shortly.')
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSubmitting(null)
    }
  }

  return (
    <>
      <Head><title>Draw Results — GolfHero</title></Head>
      <DashboardLayout user={user}>
        <h1 className="font-display text-3xl font-bold text-white mb-6">Draw Results</h1>

        {/* My wins */}
        {winners?.length > 0 && (
          <div className="mb-8">
            <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Trophy size={18} className="text-gold-400" /> My Winnings
            </h2>
            <div className="space-y-4">
              {winners.map((w: any) => (
                <div key={w.id} className="bg-card border border-gold-500/20 rounded-2xl p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="font-display text-xl font-bold text-gold-400">{w.match_type} Winner!</div>
                      <div className="text-gray-400 text-sm">{w.draws?.title}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-display text-2xl font-bold text-white">£{w.prize_amount?.toFixed(2)}</div>
                      <span className={`badge text-xs mt-1 ${
                        w.status === 'paid' ? 'badge-green' :
                        w.status === 'approved' ? 'badge-green' :
                        w.status === 'rejected' ? 'badge-red' :
                        w.status === 'proof_submitted' ? 'badge-gold' : 'badge-gray'
                      }`}>{w.status?.replace('_', ' ')}</span>
                    </div>
                  </div>

                  {w.status === 'pending' && (
                    <div className="border-t border-[#2a2a4a] pt-4">
                      <p className="text-gray-400 text-sm mb-3">
                        <span className="text-yellow-400 font-medium">Action required:</span> Submit proof of your scores (screenshot from your golf platform).
                      </p>
                      <div className="flex gap-3">
                        <input
                          type="url" className="gh-input flex-1"
                          placeholder="Enter URL of your score screenshot"
                          value={proofUrls[w.id] || ''}
                          onChange={e => setProofUrls(p => ({ ...p, [w.id]: e.target.value }))}
                        />
                        <button
                          onClick={() => submitProof(w.id)}
                          disabled={submitting === w.id}
                          className="btn-gold flex items-center gap-2 text-sm py-2 px-4 disabled:opacity-60"
                        >
                          <Upload size={14} /> Submit
                        </button>
                      </div>
                    </div>
                  )}
                  {w.status === 'rejected' && w.admin_notes && (
                    <div className="border-t border-[#2a2a4a] pt-4">
                      <p className="text-red-400 text-sm">Rejection reason: {w.admin_notes}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All published draws */}
        <h2 className="text-white font-semibold mb-4">All Monthly Draws</h2>
        {draws?.length === 0 ? (
          <div className="text-center py-16 bg-card border border-[#2a2a4a] rounded-2xl">
            <Trophy size={40} className="text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No draws published yet. Check back soon!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {draws?.map((draw: any) => (
              <div key={draw.id} className="bg-card border border-[#2a2a4a] rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">{draw.title}</h3>
                    <p className="text-gray-400 text-sm">
                      {format(new Date(draw.draw_month), 'MMMM yyyy')} · Pool: £{draw.pool_total?.toFixed(2)}
                      {draw.jackpot_carryover > 0 && (
                        <span className="text-gold-400 ml-2">+ £{draw.jackpot_carryover?.toFixed(2)} rollover</span>
                      )}
                    </p>
                  </div>
                  <span className={`badge ${draw.status === 'published' ? 'badge-green' : 'badge-gray'}`}>
                    {draw.status}
                  </span>
                </div>

                {draw.drawn_numbers?.length > 0 && (
                  <div>
                    <p className="text-gray-500 text-xs uppercase tracking-wide mb-3">Drawn Numbers</p>
                    <div className="flex gap-3 flex-wrap">
                      {draw.drawn_numbers.map((n: number) => (
                        <div key={n} className="draw-ball" style={{ animationDuration: '4s' }}>{n}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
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
  const { data: draws } = await db.from('draws').select('*')
    .eq('status', 'published').order('draw_month', { ascending: false })

  const { data: winners } = await db.from('winners')
    .select('*, draws(title, draw_month)')
    .eq('user_id', user.id).order('created_at', { ascending: false })

  return {
    props: {
      user: JSON.parse(JSON.stringify(user)),
      draws: JSON.parse(JSON.stringify(draws || [])),
      winners: JSON.parse(JSON.stringify(winners || [])),
    },
  }
}
