import { GetServerSideProps } from 'next'
import Head from 'next/head'
import { getUserFromToken } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import AdminLayout from '@/components/AdminLayout'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'

export default function AdminReports({ user, stats, monthlyData, charityData }: any) {
  const customTooltipStyle = {
    backgroundColor: '#1a1a2e',
    border: '1px solid #2a2a4a',
    borderRadius: '8px',
    color: '#e5e7eb',
  }

  return (
    <>
      <Head><title>Reports — Admin</title></Head>
      <AdminLayout user={user}>
        <h1 className="font-display text-3xl font-bold text-white mb-8">Reports & Analytics</h1>

        {/* Summary stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Users', value: stats.totalUsers },
            { label: 'Active Subscribers', value: stats.activeSubscribers },
            { label: 'Total Prize Pool', value: `£${(stats.totalPrizePool || 0).toFixed(2)}` },
            { label: 'Total Charity Given', value: `£${(stats.totalCharity || 0).toFixed(2)}` },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div className="font-display text-3xl font-bold text-brand-400 mb-1">{s.value}</div>
              <div className="text-gray-500 text-xs uppercase tracking-wide font-medium">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          {/* Prize pool by draw */}
          <div className="bg-card border border-[#2a2a4a] rounded-2xl p-6">
            <h2 className="font-display text-xl font-bold text-white mb-4">Prize Pool by Draw</h2>
            {monthlyData?.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a4a" />
                  <XAxis dataKey="month" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} tickFormatter={(v) => `£${v}`} />
                  <Tooltip contentStyle={customTooltipStyle} formatter={(v: any) => [`£${v}`, 'Pool']} />
                  <Bar dataKey="pool" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-gray-500">No draw data yet</div>
            )}
          </div>

          {/* Charity contributions */}
          <div className="bg-card border border-[#2a2a4a] rounded-2xl p-6">
            <h2 className="font-display text-xl font-bold text-white mb-4">Charity Contributions</h2>
            {charityData?.length > 0 ? (
              <div className="space-y-3">
                {charityData.map((c: any) => (
                  <div key={c.name} className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-gray-300 text-sm">{c.name}</span>
                        <span className="text-brand-400 font-semibold text-sm">£{c.total?.toFixed(2)}</span>
                      </div>
                      <div className="h-2 bg-[#1a1a2e] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-brand-500 rounded-full"
                          style={{ width: `${Math.min((c.total / stats.totalCharity) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-gray-500">No contributions yet</div>
            )}
          </div>
        </div>

        {/* Draw statistics */}
        <div className="bg-card border border-[#2a2a4a] rounded-2xl p-6">
          <h2 className="font-display text-xl font-bold text-white mb-4">Draw Statistics</h2>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Total Draws Run', value: stats.totalDraws },
              { label: 'Total Winners', value: stats.totalWinners },
              { label: 'Total Prizes Paid', value: `£${(stats.totalPaid || 0).toFixed(2)}` },
            ].map(s => (
              <div key={s.label} className="bg-[#0f0f1e] rounded-xl p-4 text-center">
                <div className="font-display text-2xl font-bold text-gold-400 mb-1">{s.value}</div>
                <div className="text-gray-500 text-xs">{s.label}</div>
              </div>
            ))}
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
    { data: allDraws },
    { data: allWinners },
    { data: allContributions },
    { data: charityList },
  ] = await Promise.all([
    db.from('users').select('*', { count: 'exact', head: true }).neq('role', 'admin'),
    db.from('users').select('*', { count: 'exact', head: true }).eq('subscription_status', 'active'),
    db.from('draws').select('*').eq('status', 'published').order('draw_month'),
    db.from('winners').select('prize_amount, status'),
    db.from('charity_contributions').select('amount, charity_id'),
    db.from('charities').select('id, name'),
  ])

  const totalPrizePool = allDraws?.reduce((sum: number, d: any) => sum + (d.pool_total || 0), 0) || 0
  const totalCharity = allContributions?.reduce((sum: number, c: any) => sum + (c.amount || 0), 0) || 0
  const totalPaid = allWinners?.filter((w: any) => w.status === 'paid').reduce((sum: number, w: any) => sum + (w.prize_amount || 0), 0) || 0

  const monthlyData = allDraws?.map((d: any) => ({
    month: d.draw_month?.slice(0, 7),
    pool: d.pool_total || 0,
  })) || []

  const charityData = charityList?.map((c: any) => ({
    name: c.name,
    total: allContributions?.filter((co: any) => co.charity_id === c.id).reduce((sum: number, co: any) => sum + (co.amount || 0), 0) || 0,
  })).filter((c: any) => c.total > 0).sort((a: any, b: any) => b.total - a.total) || []

  return {
    props: {
      user: JSON.parse(JSON.stringify(user)),
      stats: {
        totalUsers: totalUsers || 0,
        activeSubscribers: activeSubscribers || 0,
        totalPrizePool,
        totalCharity,
        totalDraws: allDraws?.length || 0,
        totalWinners: allWinners?.length || 0,
        totalPaid,
      },
      monthlyData,
      charityData,
    },
  }
}
