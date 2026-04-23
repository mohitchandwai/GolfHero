import Link from 'next/link'
import { useRouter } from 'next/router'
import { useState } from 'react'
import { 
  LayoutDashboard, Target, Trophy, Heart, Settings, LogOut, 
  Menu, X, ChevronRight 
} from 'lucide-react'
import toast from 'react-hot-toast'

const NAV = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/scores', label: 'My Scores', icon: Target },
  { href: '/dashboard/draws', label: 'Draw Results', icon: Trophy },
  { href: '/dashboard/charity', label: 'My Charity', icon: Heart },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
]

export default function DashboardLayout({ children, user }: { children: React.ReactNode, user?: any }) {
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    toast.success('Signed out')
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-[#070712] flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0f0f1e] border-r border-[#1a1a2e] flex flex-col transition-transform duration-300 
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        {/* Logo */}
        <div className="p-6 border-b border-[#1a1a2e]">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
              <span className="text-white font-display font-bold text-lg">G</span>
            </div>
            <span className="font-display font-bold text-xl text-white">GolfHero</span>
          </Link>
        </div>

        {/* User info */}
        {user && (
          <div className="p-4 border-b border-[#1a1a2e]">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#1a1a2e]">
              <div className="w-10 h-10 rounded-full bg-brand-500/20 flex items-center justify-center flex-shrink-0">
                <span className="text-brand-400 font-bold text-sm">{user.name?.[0]?.toUpperCase()}</span>
              </div>
              <div className="min-w-0">
                <div className="text-white text-sm font-medium truncate">{user.name}</div>
                <div className={`badge text-xs mt-0.5 ${user.subscription_status === 'active' ? 'badge-green' : 'badge-gray'}`}>
                  {user.subscription_status || 'inactive'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Nav */}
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
          <button onClick={logout} className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10">
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 lg:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-[#0f0f1e]/90 backdrop-blur-sm border-b border-[#1a1a2e] px-6 py-4 flex items-center gap-4">
          <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden text-gray-400 hover:text-white">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="flex-1">
            <h2 className="text-white font-semibold">
              {NAV.find(n => n.href === router.pathname)?.label || 'Dashboard'}
            </h2>
          </div>
        </header>

        <main className="p-6 page-enter">
          {children}
        </main>
      </div>
    </div>
  )
}
