import Link from 'next/link'
import { useRouter } from 'next/router'
import { useState } from 'react'
import {
  LayoutDashboard, Users, Trophy, Heart, Award, BarChart2,
  LogOut, Menu, X, Settings, ChevronRight
} from 'lucide-react'
import toast from 'react-hot-toast'

const NAV = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/draws', label: 'Draw Management', icon: Trophy },
  { href: '/admin/winners', label: 'Winners', icon: Award },
  { href: '/admin/charities', label: 'Charities', icon: Heart },
  { href: '/admin/reports', label: 'Reports', icon: BarChart2 },
]

export default function AdminLayout({ children, user }: { children: React.ReactNode; user?: any }) {
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    toast.success('Signed out')
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-[#070712] flex">
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0f0f1e] border-r border-[#1a1a2e] flex flex-col transition-transform duration-300
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="p-6 border-b border-[#1a1a2e]">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
              <span className="text-white font-display font-bold text-lg">G</span>
            </div>
            <div>
              <div className="font-display font-bold text-white text-sm">GolfHero</div>
              <div className="badge badge-gold text-xs">Admin Panel</div>
            </div>
          </Link>
        </div>

        {user && (
          <div className="p-4 border-b border-[#1a1a2e]">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#1a1a2e]">
              <div className="w-9 h-9 rounded-full bg-gold-500/20 flex items-center justify-center">
                <span className="text-gold-400 font-bold text-sm">{user.name?.[0]?.toUpperCase()}</span>
              </div>
              <div>
                <div className="text-white text-sm font-medium">{user.name}</div>
                <div className="text-gold-400 text-xs">Administrator</div>
              </div>
            </div>
          </div>
        )}

        <nav className="flex-1 p-4 space-y-1">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}
              className={`sidebar-link ${router.pathname === href ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}>
              <Icon size={18} />
              {label}
              {router.pathname === href && <ChevronRight size={14} className="ml-auto" />}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-[#1a1a2e]">
          <Link href="/dashboard" className="sidebar-link mb-2">
            <Settings size={18} /> User View
          </Link>
          <button onClick={logout} className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10">
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      <div className="flex-1 lg:ml-64">
        <header className="sticky top-0 z-30 bg-[#0f0f1e]/90 backdrop-blur-sm border-b border-[#1a1a2e] px-6 py-4 flex items-center gap-4">
          <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden text-gray-400 hover:text-white">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <h2 className="text-white font-semibold flex-1">
            {NAV.find(n => n.href === router.pathname)?.label || 'Admin'}
          </h2>
          <span className="badge badge-gold text-xs">Admin</span>
        </header>
        <main className="p-6 page-enter">{children}</main>
      </div>
    </div>
  )
}
