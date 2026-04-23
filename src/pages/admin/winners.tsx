import { GetServerSideProps } from 'next'
import Head from 'next/head'
import { useState } from 'react'
import { getUserFromToken } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import AdminLayout from '@/components/AdminLayout'
import { CheckCircle, XCircle, ExternalLink, DollarSign } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function AdminWinners({ user, winners: initialWinners }: any) {
  const [winners, setWinners] = useState<any[]>(initialWinners || [])
  const [filter, setFilter] = useState<string>('all')
  const [processing, setProcessing] = useState<string | null>(null)
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({})

  const filtered = filter === 'all' ? winners : winners.filter((w: any) => w.status === filter)

  const updateStatus = async (id: string, status: string) => {
    setProcessing(id)
    try {
      const res = await fetch(`/api/admin/winners/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminNotes: adminNotes[id] || '' }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success(`Winner ${status}!`)
      setWinners(winners.map((w: any) => w.id === id ? { ...w, status } : w))
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setProcessing(null)
    }
  }

  const statusColors: Record<string, string> = {
    pending: 'badge-gray',
    proof_submitted: 'badge-gold',
    approved: 'badge-green',
    rejected: 'badge-red',
    paid: 'badge-green',
  }

  return (
    <>
      <Head><title>Winners — Admin</title></Head>
      <AdminLayout user={user}>
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-3xl font-bold text-white">Winner Verification</h1>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {['all', 'pending', 'proof_submitted', 'approved', 'rejected', 'paid'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === s ? 'bg-brand-500 text-white' : 'bg-[#1a1a2e] text-gray-400 hover:text-white border border-[#2a2a4a]'}`}>
              {s.replace('_', ' ')}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 bg-card border border-[#2a2a4a] rounded-2xl">
            <p className="text-gray-400">No winners with this status</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((w: any) => (
              <div key={w.id} className="bg-card border border-[#2a2a4a] rounded-2xl p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-display text-xl font-bold text-white">{w.users?.name}</span>
                      <span className={`badge text-xs ${statusColors[w.status] || 'badge-gray'}`}>{w.status?.replace('_', ' ')}</span>
                    </div>
                    <div className="text-gray-400 text-sm">{w.users?.email} · {w.draws?.title}</div>
                  </div>
                  <div className="text-right">
                    <div className={`font-display text-2xl font-bold ${w.match_type === '5-match' ? 'text-gold-400' : 'text-brand-400'}`}>
                      £{w.prize_amount?.toFixed(2)}
                    </div>
                    <div className="text-gray-500 text-sm">{w.match_type}</div>
                  </div>
                </div>

                {w.proof_url && (
                  <div className="mb-4 p-3 bg-[#0f0f1e] rounded-xl flex items-center gap-3">
                    <div className="flex-1">
                      <div className="text-gray-400 text-xs mb-1">Proof of scores submitted</div>
                      <a href={w.proof_url} target="_blank" rel="noreferrer"
                        className="text-brand-400 text-sm hover:text-brand-300 flex items-center gap-1">
                        View Proof <ExternalLink size={12} />
                      </a>
                    </div>
                    {w.proof_submitted_at && (
                      <div className="text-gray-500 text-xs">
                        {format(new Date(w.proof_submitted_at), 'MMM d, HH:mm')}
                      </div>
                    )}
                  </div>
                )}

                {w.status === 'proof_submitted' && (
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm text-gray-400 mb-2 block">Admin Notes (optional)</label>
                      <input className="gh-input text-sm"
                        placeholder="Reason for rejection if applicable..."
                        value={adminNotes[w.id] || ''}
                        onChange={e => setAdminNotes(n => ({ ...n, [w.id]: e.target.value }))}
                      />
                    </div>
                    <div className="flex gap-3">
                      <button onClick={() => updateStatus(w.id, 'approved')} disabled={processing === w.id}
                        className="btn-primary flex items-center gap-2 text-sm py-2 px-4 disabled:opacity-60">
                        <CheckCircle size={14} /> Approve
                      </button>
                      <button onClick={() => updateStatus(w.id, 'rejected')} disabled={processing === w.id}
                        className="bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 rounded-lg px-4 py-2 text-sm flex items-center gap-2 transition-all disabled:opacity-60">
                        <XCircle size={14} /> Reject
                      </button>
                    </div>
                  </div>
                )}

                {w.status === 'approved' && (
                  <button onClick={() => updateStatus(w.id, 'paid')} disabled={processing === w.id}
                    className="btn-gold flex items-center gap-2 text-sm py-2 px-4 disabled:opacity-60">
                    <DollarSign size={14} /> Mark as Paid
                  </button>
                )}

                {w.admin_notes && (
                  <div className="mt-3 text-xs text-gray-500">Note: {w.admin_notes}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </AdminLayout>
    </>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ req }) => {
  const token = req.cookies['gh_token']
  if (!token) return { redirect: { destination: '/login', permanent: false } }
  const user = await getUserFromToken(token)
  if (!user || user.role !== 'admin') return { redirect: { destination: '/dashboard', permanent: false } }

  const db = supabaseAdmin()
  const { data: winners } = await db.from('winners')
    .select('*, users(name, email), draws(title, draw_month)')
    .order('created_at', { ascending: false })

  return {
    props: {
      user: JSON.parse(JSON.stringify(user)),
      winners: JSON.parse(JSON.stringify(winners || [])),
    },
  }
}
