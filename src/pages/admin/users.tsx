import { GetServerSideProps } from 'next'
import Head from 'next/head'
import { useState } from 'react'
import { getUserFromToken } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import AdminLayout from '@/components/AdminLayout'
import { Search, Edit2, Save, X } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function AdminUsers({ user, initialUsers }: any) {
  const [users, setUsers] = useState<any[]>(initialUsers || [])
  const [search, setSearch] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<any>({})
  const [saving, setSaving] = useState(false)

  const filtered = users.filter((u: any) =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  )

  const startEdit = (u: any) => {
    setEditId(u.id)
    setEditForm({ name: u.name, subscription_status: u.subscription_status, subscription_plan: u.subscription_plan })
  }

  const saveEdit = async (id: string) => {
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('User updated')
      setUsers(users.map((u: any) => u.id === id ? { ...u, ...editForm } : u))
      setEditId(null)
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Head><title>Users — Admin</title></Head>
      <AdminLayout user={user}>
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-3xl font-bold text-white">Users</h1>
          <span className="badge badge-gray">{users.length} total</span>
        </div>

        <div className="relative mb-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input className="gh-input pl-9" placeholder="Search by name or email..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="bg-card border border-[#2a2a4a] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="gh-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Status</th>
                  <th>Plan</th>
                  <th>Scores</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u: any) => (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-500/20 flex items-center justify-center flex-shrink-0">
                          <span className="text-brand-400 text-xs font-bold">{u.name?.[0]?.toUpperCase()}</span>
                        </div>
                        {editId === u.id ? (
                          <input className="gh-input py-1 text-sm w-40"
                            value={editForm.name} onChange={e => setEditForm((f: any) => ({ ...f, name: e.target.value }))} />
                        ) : (
                          <div>
                            <div className="text-white text-sm font-medium">{u.name}</div>
                            <div className="text-gray-500 text-xs">{u.email}</div>
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      {editId === u.id ? (
                        <select className="gh-input py-1 text-sm w-32"
                          value={editForm.subscription_status}
                          onChange={e => setEditForm((f: any) => ({ ...f, subscription_status: e.target.value }))}>
                          <option value="active">active</option>
                          <option value="inactive">inactive</option>
                          <option value="cancelled">cancelled</option>
                          <option value="lapsed">lapsed</option>
                        </select>
                      ) : (
                        <span className={`badge text-xs ${u.subscription_status === 'active' ? 'badge-green' : 'badge-gray'}`}>
                          {u.subscription_status}
                        </span>
                      )}
                    </td>
                    <td>
                      <span className="text-gray-300 text-sm capitalize">{u.subscription_plan || '—'}</span>
                    </td>
                    <td>
                      <span className="text-gray-300 text-sm">{u.score_count || 0} / 5</span>
                    </td>
                    <td>
                      <span className="text-gray-400 text-sm">
                        {u.created_at ? format(new Date(u.created_at), 'MMM d, yyyy') : '—'}
                      </span>
                    </td>
                    <td>
                      {editId === u.id ? (
                        <div className="flex gap-2">
                          <button onClick={() => saveEdit(u.id)} disabled={saving}
                            className="btn-primary text-xs py-1 px-3 flex items-center gap-1 disabled:opacity-60">
                            <Save size={12} />
                          </button>
                          <button onClick={() => setEditId(null)} className="btn-outline text-xs py-1 px-3">
                            <X size={12} />
                          </button>
                        </div>
                      ) : (
                        <button onClick={() => startEdit(u)}
                          className="w-8 h-8 rounded-lg bg-[#2a2a4a] hover:bg-brand-500/20 flex items-center justify-center text-gray-400 hover:text-brand-400 transition-all">
                          <Edit2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
  const { data: allUsers } = await db.from('users').select(`
    id, name, email, subscription_status, subscription_plan, created_at,
    golf_scores(count)
  `).neq('role', 'admin').order('created_at', { ascending: false })

  const usersWithCount = allUsers?.map((u: any) => ({
    ...u,
    score_count: u.golf_scores?.[0]?.count || 0,
    golf_scores: undefined,
  })) || []

  return {
    props: {
      user: JSON.parse(JSON.stringify(user)),
      initialUsers: JSON.parse(JSON.stringify(usersWithCount)),
    },
  }
}
