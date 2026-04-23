import { GetServerSideProps } from 'next'
import Head from 'next/head'
import { useState } from 'react'
import { getUserFromToken } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import AdminLayout from '@/components/AdminLayout'
import { Plus, Play, Eye, CheckCircle, Zap } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function AdminDraws({ user, draws, activeSubscribers }: any) {
  const [drawsList, setDrawsList] = useState<any[]>(draws || [])
  const [showCreate, setShowCreate] = useState(false)
  const [createForm, setCreateForm] = useState({ title: '', drawMonth: '', drawMode: 'random', poolTotal: '' })
  const [simulationResult, setSimulationResult] = useState<any>(null)
  const [running, setRunning] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)

  const createDraw = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreating(true)
    try {
      const res = await fetch('/api/admin/draws', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createForm),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Draw created!')
      setDrawsList([data.draw, ...drawsList])
      setShowCreate(false)
      setCreateForm({ title: '', drawMonth: '', drawMode: 'random', poolTotal: '' })
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setCreating(false)
    }
  }

  const simulate = async (drawId: string, mode: string) => {
    setRunning(drawId + '-sim')
    try {
      const res = await fetch(`/api/admin/draws/${drawId}/simulate`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setSimulationResult({ drawId, ...data })
      toast.success('Simulation complete!')
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setRunning(null)
    }
  }

  const publish = async (drawId: string) => {
    if (!confirm('Publish this draw? This will notify all winners and cannot be undone.')) return
    setRunning(drawId + '-pub')
    try {
      const res = await fetch(`/api/admin/draws/${drawId}/publish`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Draw published!')
      setDrawsList(drawsList.map((d: any) => d.id === drawId ? { ...d, status: 'published', drawn_numbers: data.drawnNumbers } : d))
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setRunning(null)
    }
  }

  return (
    <>
      <Head><title>Draw Management — Admin</title></Head>
      <AdminLayout user={user}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">Draw Management</h1>
            <p className="text-gray-400 text-sm mt-1">{activeSubscribers} eligible subscribers</p>
          </div>
          <button onClick={() => setShowCreate(!showCreate)} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
            <Plus size={16} /> New Draw
          </button>
        </div>

        {/* Create form */}
        {showCreate && (
          <div className="bg-card border border-brand-500/30 rounded-2xl p-6 mb-6">
            <h3 className="font-display text-xl font-bold text-white mb-4">Create New Draw</h3>
            <form onSubmit={createDraw} className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Draw Title</label>
                <input className="gh-input" placeholder="e.g. November 2026 Draw"
                  value={createForm.title} onChange={e => setCreateForm(f => ({ ...f, title: e.target.value }))} required />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Draw Month</label>
                <input type="date" className="gh-input" value={createForm.drawMonth}
                  onChange={e => setCreateForm(f => ({ ...f, drawMonth: e.target.value }))} required />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Draw Mode</label>
                <select className="gh-input" value={createForm.drawMode}
                  onChange={e => setCreateForm(f => ({ ...f, drawMode: e.target.value }))}>
                  <option value="random">Random (Lottery-style)</option>
                  <option value="algorithmic">Algorithmic (Score-weighted)</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Prize Pool Total (£)</label>
                <input type="number" min="0" step="0.01" className="gh-input" placeholder="0.00"
                  value={createForm.poolTotal} onChange={e => setCreateForm(f => ({ ...f, poolTotal: e.target.value }))} required />
              </div>
              <div className="sm:col-span-2 flex gap-3">
                <button type="submit" disabled={creating} className="btn-primary py-2 px-6 disabled:opacity-60">
                  {creating ? 'Creating...' : 'Create Draw'}
                </button>
                <button type="button" onClick={() => setShowCreate(false)} className="btn-outline py-2 px-4">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Simulation result */}
        {simulationResult && (
          <div className="bg-card border border-gold-500/30 rounded-2xl p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-bold text-white flex items-center gap-2">
                <Eye size={18} className="text-gold-400" /> Simulation Preview
              </h3>
              <button onClick={() => setSimulationResult(null)} className="text-gray-500 hover:text-white text-xs">Clear</button>
            </div>
            <div className="flex gap-3 mb-4">
              {simulationResult.drawnNumbers?.map((n: number) => (
                <div key={n} className="draw-ball" style={{ animationDuration: '4s' }}>{n}</div>
              ))}
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="bg-[#0f0f1e] rounded-xl p-4 text-center">
                <div className="font-display text-2xl font-bold text-gold-400">
                  {simulationResult.winners?.filter((w: any) => w.matchType === '5-match').length}
                </div>
                <div className="text-gray-500 text-xs mt-1">5-Match Winners</div>
              </div>
              <div className="bg-[#0f0f1e] rounded-xl p-4 text-center">
                <div className="font-display text-2xl font-bold text-brand-400">
                  {simulationResult.winners?.filter((w: any) => w.matchType === '4-match').length}
                </div>
                <div className="text-gray-500 text-xs mt-1">4-Match Winners</div>
              </div>
              <div className="bg-[#0f0f1e] rounded-xl p-4 text-center">
                <div className="font-display text-2xl font-bold text-gray-400">
                  {simulationResult.winners?.filter((w: any) => w.matchType === '3-match').length}
                </div>
                <div className="text-gray-500 text-xs mt-1">3-Match Winners</div>
              </div>
            </div>
          </div>
        )}

        {/* Draws list */}
        <div className="space-y-4">
          {drawsList.length === 0 ? (
            <div className="text-center py-16 bg-card border border-[#2a2a4a] rounded-2xl">
              <p className="text-gray-400">No draws yet. Create the first draw!</p>
            </div>
          ) : (
            drawsList.map((draw: any) => (
              <div key={draw.id} className="bg-card border border-[#2a2a4a] rounded-2xl p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">{draw.title}</h3>
                    <p className="text-gray-400 text-sm mt-1">
                      {draw.draw_month ? format(new Date(draw.draw_month), 'MMMM yyyy') : '—'} · 
                      Pool: <span className="text-brand-400">£{draw.pool_total?.toFixed(2)}</span> · 
                      Mode: <span className="text-gold-400 capitalize">{draw.draw_mode}</span>
                      {draw.jackpot_carryover > 0 && <span className="text-gold-400"> + £{draw.jackpot_carryover?.toFixed(2)} rollover</span>}
                    </p>
                  </div>
                  <span className={`badge ${draw.status === 'published' ? 'badge-green' : draw.status === 'simulated' ? 'badge-gold' : 'badge-gray'}`}>
                    {draw.status}
                  </span>
                </div>

                {draw.drawn_numbers?.length > 0 && (
                  <div className="flex gap-2 mb-4">
                    {draw.drawn_numbers.map((n: number) => (
                      <div key={n} className="draw-ball text-sm w-10 h-10" style={{ animationDuration: '5s' }}>{n}</div>
                    ))}
                  </div>
                )}

                {draw.status !== 'published' && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => simulate(draw.id, draw.draw_mode)}
                      disabled={running === draw.id + '-sim'}
                      className="btn-outline flex items-center gap-2 text-sm py-2 px-4 disabled:opacity-60"
                    >
                      <Eye size={14} /> {running === draw.id + '-sim' ? 'Simulating...' : 'Simulate'}
                    </button>
                    <button
                      onClick={() => publish(draw.id)}
                      disabled={running === draw.id + '-pub'}
                      className="btn-gold flex items-center gap-2 text-sm py-2 px-4 disabled:opacity-60"
                    >
                      <CheckCircle size={14} /> {running === draw.id + '-pub' ? 'Publishing...' : 'Publish Draw'}
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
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
  const { data: draws } = await db.from('draws').select('*').order('created_at', { ascending: false })
  const { count: activeSubscribers } = await db.from('users').select('*', { count: 'exact', head: true }).eq('subscription_status', 'active')

  return {
    props: {
      user: JSON.parse(JSON.stringify(user)),
      draws: JSON.parse(JSON.stringify(draws || [])),
      activeSubscribers: activeSubscribers || 0,
    },
  }
}
