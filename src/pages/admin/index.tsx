import { GetServerSideProps } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import { getUserFromToken } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import AdminLayout from '@/components/AdminLayout'
import { Users, Trophy, Heart, Award, TrendingUp, ArrowRight } from 'lucide-react'

export default function AdminDashboard({ user, stats }: any) {
  return (
    <>
      <Head><title>Admin — GolfHero</title></Head>
      <AdminLayout user={user}>
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-white">Admin Overview</h1>
          <p className="text-gray-400 mt-1">Platform health at a glance</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'green', href: '/admin/users' },
            { label: 'Active Subscribers', value: stats.activeSubscribers, icon: TrendingUp, color: 'green', href: '/admin/users' },
            { label: 'Prize Pool (Current)', value: `£${(stats.currentPool || 0).toFixed(2)}`, icon: Trophy, color: 'gold', href: '/admin/draws' },
            { label: 'Total Charity Given', value: `£${(stats.totalCharity || 0).toFixed(2)}`, icon: Heart, color: 'green', href: '/admin/charities' },
          ].map(s => (
            <Link key={s.label} href={s.href} className="stat-card block group">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${s.color === 'gold' ? 'bg-gold-500/10' : 'bg-brand-500/10'}`}>
                <s.icon size={18} className={s.color === 'gold' ? 'text-gold-400' : 'text-brand-400'} />
              </div>
              <div className={`font-display text-2xl font-bold mb-1 ${s.color === 'gold' ? 'text-gold-400' : 'text-brand-400'}`}>
                {s.value}
              </div>
              <div className="text-gray-500 text-xs uppercase tracking-wide font-medium">{s.label}</div>
              <ArrowRight size={14} className="text-gray-600 group-hover:text-brand-400 mt-2 transition-colors" />
            </Link>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Pending actions */}
          <div className="bg-card border border-[#2a2a4a] rounded-2xl p-6">
            <h2 className="font-display text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Award size={18} className="text-gold-400" /> Pending Actions
            </h2>
            <div className="space-y-3">
              {stats.pendingWinners > 0 && (
                <Link href="/admin/winners" className="flex items-center justify-between p-3 bg-yellow-500/5 border border-yellow-500/20 rounded-xl hover:border-yellow-500/40 transition-colors">
                  <div>
                    <div className="text-white font-medium">Winner Verifications</div>
                    <div className="text-gray-400 text-sm">Proof submissions awaiting review</div>
                  </div>
                  <span className="badge badge-gold">{stats.pendingWinners}</span>
                </Link>
              )}
              {stats.pendingDraws > 0 && (
                <Link href="/admin/draws" className="flex items-center justify-between p-3 bg-brand-500/5 border border-brand-500/20 rounded-xl hover:border-brand-500/40 transition-colors">
                  <div>
                    <div className="text-white font-medium">Draws to Run</div>
                    <div className="text-gray-400 text-sm">Monthly draws ready to execute</div>
                  </div>
                  <span className="badge badge-green">{stats.pendingDraws}</span>
                </Link>
              )}
              {stats.pendingWinners === 0 && stats.pendingDraws === 0 && (
                <p className="text-gray-500 text-sm text-center py-4">No pending actions 🎉</p>
              )}
            </div>
          </div>

          {/* Quick actions */}
          <div className="bg-card border border-[#2a2a4a] rounded-2xl p-6">
            <h2 className="font-display text-xl font-bold text-white mb-4">Quick Actions</h2>
            <div className="space-y-3">
              {[
                { label: 'Create New Draw', href: '/admin/draws', icon: Trophy },
                { label: 'Review Winners', href: '/admin/winners', icon: Award },
                { label: 'Manage Charities', href: '/admin/charities', icon: Heart },
                { label: 'View Reports', href: '/admin/reports', icon: TrendingUp },
              ].map(action => (
                <Link key={action.label} href={action.href}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#1a1a2e] transition-colors group">
                  <div className="w-8 h-8 rounded-lg bg-brand-500/10 flex items-center justify-center">
                    <action.icon size={16} className="text-brand-400" />
                  </div>
                  <span className="text-gray-300 group-hover:text-white transition-colors">{action.label}</span>
                  <ArrowRight size={14} className="ml-auto text-gray-600 group-hover:text-brand-400 transition-colors" />
                </Link>
              ))}
            </div>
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

  const [
    { count: totalUsers },
    { count: activeSubscribers },
    { data: poolData },
    { data: charityData },
    { count: pendingWinners },
    { count: pendingDraws },
  ] = await Promise.all([
    db.from('users').select('*', { count: 'exact', head: true }).neq('role', 'admin'),
    db.from('users').select('*', { count: 'exact', head: true }).eq('subscription_status', 'active'),
    db.from('draws').select('pool_total').eq('status', 'pending').order('draw_month', { ascending: false }).limit(1).single(),
    db.from('charity_contributions').select('amount'),
    db.from('winners').select('*', { count: 'exact', head: true }).eq('status', 'proof_submitted'),
    db.from('draws').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
  ])

  const totalCharity = charityData?.reduce((sum: number, c: any) => sum + (c.amount || 0), 0) || 0

  return {
    props: {
      user: JSON.parse(JSON.stringify(user)),
      stats: {
        totalUsers: totalUsers || 0,
        activeSubscribers: activeSubscribers || 0,
        currentPool: poolData?.pool_total || 0,
        totalCharity,
        pendingWinners: pendingWinners || 0,
        pendingDraws: pendingDraws || 0,
      },
    },
  }
}
