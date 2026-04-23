import { GetServerSideProps } from 'next'
import Head from 'next/head'
import { useState } from 'react'
import { getUserFromToken } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import DashboardLayout from '@/components/DashboardLayout'
import { Plus, Trash2, Edit2, Save, X, Info } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function ScoresPage({ user, initialScores }: any) {
  const [scores, setScores] = useState<any[]>(initialScores || [])
  const [showAdd, setShowAdd] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({ score: '', date: '' })
  const [editForm, setEditForm] = useState({ score: '', date: '' })
  const [loading, setLoading] = useState(false)

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    const s = parseInt(form.score)
    if (s < 1 || s > 45) return toast.error('Score must be between 1 and 45')
    setLoading(true)
    try {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ score: s, date: form.date }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Score added!')
      setScores(data.scores)
      setForm({ score: '', date: '' })
      setShowAdd(false)
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = async (id: string) => {
    const s = parseInt(editForm.score)
    if (s < 1 || s > 45) return toast.error('Score must be between 1 and 45')
    setLoading(true)
    try {
      const res = await fetch(`/api/scores/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ score: s, date: editForm.date }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Score updated!')
      setScores(data.scores)
      setEditId(null)
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this score?')) return
    setLoading(true)
    try {
      const res = await fetch(`/api/scores/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Score deleted')
      setScores(data.scores)
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Head><title>My Scores — GolfHero</title></Head>
      <DashboardLayout user={user}>
        <div className="max-w-2xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="font-display text-3xl font-bold text-white">My Scores</h1>
              <p className="text-gray-400 mt-1">Your 5 scores are your draw entry numbers</p>
            </div>
            {scores.length < 5 && !showAdd && (
              <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
                <Plus size={16} /> Add Score
              </button>
            )}
          </div>

          {/* Info banner */}
          <div className="p-4 rounded-xl border border-brand-500/20 bg-brand-500/5 flex items-start gap-3 mb-6">
            <Info size={18} className="text-brand-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              <strong className="text-brand-400">How it works:</strong> Enter your last 5 Stableford scores (1–45). These become your 5 draw numbers each month. Only one score per date is allowed. New scores replace the oldest when you have 5.
            </div>
          </div>

          {/* Add form */}
          {showAdd && (
            <div className="bg-card border border-brand-500/30 rounded-2xl p-6 mb-6">
              <h3 className="text-white font-semibold mb-4">Add New Score</h3>
              <form onSubmit={handleAdd} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Stableford Score (1–45)</label>
                    <input
                      type="number" min="1" max="45" className="gh-input"
                      placeholder="e.g. 28" value={form.score}
                      onChange={e => setForm(f => ({ ...f, score: e.target.value }))} required
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Date Played</label>
                    <input
                      type="date" className="gh-input" value={form.date}
                      max={new Date().toISOString().split('T')[0]}
                      onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 text-sm py-2 px-4 disabled:opacity-60">
                    <Save size={14} /> Save Score
                  </button>
                  <button type="button" onClick={() => setShowAdd(false)} className="btn-outline text-sm py-2 px-4">
                    <X size={14} className="inline mr-1" /> Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Scores list */}
          <div className="space-y-3">
            {scores.length === 0 ? (
              <div className="text-center py-16 bg-card border border-[#2a2a4a] rounded-2xl">
                <div className="text-6xl mb-4">🏌️</div>
                <h3 className="font-display text-xl text-white mb-2">No scores yet</h3>
                <p className="text-gray-400 mb-6">Add your Stableford scores to enter the monthly draw</p>
                <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2 mx-auto text-sm py-2 px-4">
                  <Plus size={16} /> Add First Score
                </button>
              </div>
            ) : (
              scores.map((s: any, i: number) => (
                <div key={s.id} className="bg-card border border-[#2a2a4a] rounded-xl p-4">
                  {editId === s.id ? (
                    <div className="flex items-center gap-4">
                      <input
                        type="number" min="1" max="45" className="gh-input w-28"
                        value={editForm.score}
                        onChange={e => setEditForm(f => ({ ...f, score: e.target.value }))}
                      />
                      <input
                        type="date" className="gh-input flex-1"
                        value={editForm.date}
                        max={new Date().toISOString().split('T')[0]}
                        onChange={e => setEditForm(f => ({ ...f, date: e.target.value }))}
                      />
                      <button onClick={() => handleEdit(s.id)} disabled={loading}
                        className="btn-primary text-sm py-2 px-3 flex items-center gap-1 disabled:opacity-60">
                        <Save size={14} />
                      </button>
                      <button onClick={() => setEditId(null)} className="btn-outline text-sm py-2 px-3">
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4">
                      <div className="score-ball">{s.score}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-white font-semibold">Score: {s.score}</span>
                          {i === 0 && <span className="badge badge-green text-xs">Most Recent</span>}
                        </div>
                        <div className="text-gray-500 text-sm">{format(new Date(s.date), 'EEEE, MMMM d, yyyy')}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => { setEditId(s.id); setEditForm({ score: String(s.score), date: s.date }) }}
                          className="w-8 h-8 rounded-lg bg-[#2a2a4a] hover:bg-brand-500/20 flex items-center justify-center text-gray-400 hover:text-brand-400 transition-all"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(s.id)}
                          className="w-8 h-8 rounded-lg bg-[#2a2a4a] hover:bg-red-500/20 flex items-center justify-center text-gray-400 hover:text-red-400 transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {scores.length > 0 && scores.length < 5 && (
            <div className="mt-4 p-4 rounded-xl border border-dashed border-[#2a2a4a] text-center">
              <p className="text-gray-500 text-sm">
                {5 - scores.length} more score{5 - scores.length > 1 ? 's' : ''} needed to complete your draw entry
              </p>
            </div>
          )}

          {scores.length >= 5 && (
            <div className="mt-4 p-4 rounded-xl border border-brand-500/30 bg-brand-500/5 text-center">
              <p className="text-brand-400 font-semibold">✓ Your draw entry is complete!</p>
              <p className="text-gray-400 text-sm mt-1">You're entered in the next monthly draw with numbers: {scores.map((s: any) => s.score).join(', ')}</p>
            </div>
          )}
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
  const { data: scores } = await db
    .from('golf_scores').select('*').eq('user_id', user.id)
    .order('date', { ascending: false }).limit(5)

  return {
    props: {
      user: JSON.parse(JSON.stringify(user)),
      initialScores: JSON.parse(JSON.stringify(scores || [])),
    },
  }
}
