import { GetServerSideProps } from 'next'
import Head from 'next/head'
import { useState } from 'react'
import { getUserFromToken } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import AdminLayout from '@/components/AdminLayout'
import { Plus, Edit2, Trash2, Save, X, Star } from 'lucide-react'
import toast from 'react-hot-toast'

const emptyCharity = { name: '', description: '', category: '', website_url: '', is_featured: false, is_active: true }

export default function AdminCharities({ user, charities: initialCharities }: any) {
  const [charities, setCharities] = useState<any[]>(initialCharities || [])
  const [showCreate, setShowCreate] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<any>(emptyCharity)
  const [editForm, setEditForm] = useState<any>({})
  const [saving, setSaving] = useState(false)

  const createCharity = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/admin/charities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Charity created!')
      setCharities([data.charity, ...charities])
      setShowCreate(false)
      setForm(emptyCharity)
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const updateCharity = async (id: string) => {
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/charities/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Charity updated!')
      setCharities(charities.map((c: any) => c.id === id ? { ...c, ...editForm } : c))
      setEditId(null)
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const deleteCharity = async (id: string) => {
    if (!confirm('Delete this charity? This may affect users who selected it.')) return
    try {
      const res = await fetch(`/api/admin/charities/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      toast.success('Charity deleted')
      setCharities(charities.filter((c: any) => c.id !== id))
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  return (
    <>
      <Head><title>Charities — Admin</title></Head>
      <AdminLayout user={user}>
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-3xl font-bold text-white">Charities</h1>
          <button onClick={() => setShowCreate(!showCreate)} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
            <Plus size={16} /> Add Charity
          </button>
        </div>

        {showCreate && (
          <div className="bg-card border border-brand-500/30 rounded-2xl p-6 mb-6">
            <h3 className="font-display text-xl font-bold text-white mb-4">Add New Charity</h3>
            <form onSubmit={createCharity} className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Charity Name</label>
                <input className="gh-input" value={form.name}
                  onChange={e => setForm((f: any) => ({ ...f, name: e.target.value }))} required />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Category</label>
                <input className="gh-input" placeholder="e.g. Health, Youth Sport"
                  value={form.category} onChange={e => setForm((f: any) => ({ ...f, category: e.target.value }))} />
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm text-gray-400 mb-2 block">Description</label>
                <textarea className="gh-input" rows={2} value={form.description}
                  onChange={e => setForm((f: any) => ({ ...f, description: e.target.value }))} />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Website URL</label>
                <input type="url" className="gh-input" placeholder="https://..."
                  value={form.website_url} onChange={e => setForm((f: any) => ({ ...f, website_url: e.target.value }))} />
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_featured}
                    onChange={e => setForm((f: any) => ({ ...f, is_featured: e.target.checked }))}
                    className="accent-brand-500" />
                  <span className="text-gray-300 text-sm">Featured</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_active}
                    onChange={e => setForm((f: any) => ({ ...f, is_active: e.target.checked }))}
                    className="accent-brand-500" />
                  <span className="text-gray-300 text-sm">Active</span>
                </label>
              </div>
              <div className="sm:col-span-2 flex gap-3">
                <button type="submit" disabled={saving} className="btn-primary py-2 px-6 disabled:opacity-60">
                  {saving ? 'Saving...' : 'Create Charity'}
                </button>
                <button type="button" onClick={() => setShowCreate(false)} className="btn-outline py-2 px-4">Cancel</button>
              </div>
            </form>
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {charities.map((charity: any) => (
            <div key={charity.id} className="bg-card border border-[#2a2a4a] rounded-2xl p-5">
              {editId === charity.id ? (
                <div className="space-y-3">
                  <input className="gh-input text-sm" value={editForm.name}
                    onChange={e => setEditForm((f: any) => ({ ...f, name: e.target.value }))} placeholder="Name" />
                  <input className="gh-input text-sm" value={editForm.category}
                    onChange={e => setEditForm((f: any) => ({ ...f, category: e.target.value }))} placeholder="Category" />
                  <textarea className="gh-input text-sm" rows={2} value={editForm.description}
                    onChange={e => setEditForm((f: any) => ({ ...f, description: e.target.value }))} placeholder="Description" />
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1 text-xs text-gray-300 cursor-pointer">
                      <input type="checkbox" checked={editForm.is_featured}
                        onChange={e => setEditForm((f: any) => ({ ...f, is_featured: e.target.checked }))} className="accent-brand-500" />
                      Featured
                    </label>
                    <label className="flex items-center gap-1 text-xs text-gray-300 cursor-pointer">
                      <input type="checkbox" checked={editForm.is_active}
                        onChange={e => setEditForm((f: any) => ({ ...f, is_active: e.target.checked }))} className="accent-brand-500" />
                      Active
                    </label>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => updateCharity(charity.id)} disabled={saving}
                      className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1 disabled:opacity-60">
                      <Save size={12} /> Save
                    </button>
                    <button onClick={() => setEditId(null)} className="btn-outline text-xs py-1.5 px-3">
                      <X size={12} />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-white font-semibold text-sm">{charity.name}</span>
                        {charity.is_featured && <Star size={12} className="text-gold-400" />}
                      </div>
                      <span className="badge badge-gray text-xs mt-1">{charity.category}</span>
                    </div>
                    <span className={`badge text-xs ${charity.is_active ? 'badge-green' : 'badge-red'}`}>
                      {charity.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-gray-400 text-xs line-clamp-2 mb-4">{charity.description}</p>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditId(charity.id); setEditForm({ ...charity }) }}
                      className="btn-outline text-xs py-1.5 px-3 flex items-center gap-1 flex-1">
                      <Edit2 size={12} /> Edit
                    </button>
                    <button onClick={() => deleteCharity(charity.id)}
                      className="text-xs py-1.5 px-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all flex items-center gap-1">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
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
  const { data: charities } = await db.from('charities').select('*').order('created_at', { ascending: false })
  return {
    props: {
      user: JSON.parse(JSON.stringify(user)),
      charities: JSON.parse(JSON.stringify(charities || [])),
    },
  }
}
