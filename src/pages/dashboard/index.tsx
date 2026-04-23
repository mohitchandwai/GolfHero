import { GetServerSideProps } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import { getUserFromToken } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import DashboardLayout from '@/components/DashboardLayout'
import { Trophy, Target, Heart, Calendar, AlertCircle, ArrowRight, Plus } from 'lucide-react'
import { format } from 'date-fns'

export default function Dashboard({ user, scores, winnings, upcomingDraw, charityInfo }: any) {
  const hasEnoughScores = scores?.length >= 5
  const totalWon = winnings?.reduce((sum: number, w: any) => sum + (w.prize_amount || 0), 0) || 0

  return (
    <>
      <Head><title>Dashboard — GolfHero</title></Head>
      <DashboardLayout user={user}>
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-white mb-1">
            Welcome back, {user.name.split(' ')[0]}! 👋
          </h1>
          <p className="text-gray-400">Here's your GolfHero overview</p>
        </div>

        {/* Subscription alert */}
        {user.subscription_status !== 'active' && (
          <div className="mb-6 p-4 rounded-xl border border-yellow-500/30 bg-yellow-500/5 flex items-center gap-3">
            <AlertCircle size={20} className="text-yellow-500 flex-shrink-0" />
            <div className="flex-1">
              <span className="text-yellow-400 font-medium">Your subscription is inactive.</span>
              <span className="text-gray-400 text-sm ml-2">Subscribe to enter the monthly draw.</span>
            </div>
            <Link href="/dashboard/settings" className="btn-gold text-sm py-2 px-4">Subscribe Now</Link>
          </div>
        )}

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            {
              label: 'Subscription',
              value: user.subscription_status === 'active' ? user.subscription_plan?.toUpperCase() : 'Inactive',
              sub: user.subscription_end_date ? `Renews ${format(new Date(user.subscription_end_date), 'MMM d')}` : 'Not subscribed',
              icon: Calendar,
              color: user.subscription_status === 'active' ? 'green' : 'gray',
            },
            {
              label: 'Scores Entered',
              value: `${scores?.length || 0} / 5`,
              sub: hasEnoughScores ? 'Draw entry complete!' : 'Add more scores',
              icon: Target,
              color: hasEnoughScores ? 'green' : 'gold',
            },
            {
              label: 'Total Won',
              value: `£${totalWon.toFixed(2)}`,
              sub: `${winnings?.length || 0} prize(s) won`,
              icon: Trophy,
              color: 'gold',
            },
            {
              label: 'Charity Contribution',
              value: `${user.charity_percentage || 10}%`,
              sub: charityInfo?.name || 'No charity selected',
              icon: Heart,
              color: 'green',
            },
          ].map(stat => (
            <div key={stat.label} className="stat-card">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color === 'green' ? 'bg-brand-500/10' : stat.color === 'gold' ? 'bg-gold-500/10' : 'bg-gray-500/10'}`}>
                <stat.icon size={18} className={stat.color === 'green' ? 'text-brand-400' : stat.color === 'gold' ? 'text-gold-400' : 'text-gray-400'} />
              </div>
              <div className={`font-display text-2xl font-bold mb-1 ${stat.color === 'green' ? 'text-brand-400' : stat.color === 'gold' ? 'text-gold-400' : 'text-gray-400'}`}>
                {stat.value}
              </div>
              <div className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">{stat.label}</div>
              <div className="text-gray-500 text-xs">{stat.sub}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* My Scores */}
          <div className="bg-card border border-[#2a2a4a] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-bold text-white">My Draw Numbers</h2>
              <Link href="/dashboard/scores" className="text-brand-400 hover:text-brand-300 text-sm flex items-center gap-1">
                Manage <ArrowRight size={14} />
              </Link>
            </div>

            {scores?.length > 0 ? (
              <div className="space-y-3">
                {scores.map((s: any, i: number) => (
                  <div key={s.id} className="flex items-center gap-4 p-3 bg-[#0f0f1e] rounded-xl">
                    <div className="score-ball text-sm">{s.score}</div>
                    <div>
                      <div className="text-white text-sm font-medium">Score: {s.score}</div>
                      <div className="text-gray-500 text-xs">{format(new Date(s.date), 'MMM d, yyyy')}</div>
                    </div>
                    <div className="ml-auto">
                      {i === 0 && <span className="badge badge-green text-xs">Latest</span>}
                    </div>
                  </div>
                ))}
                {scores.length < 5 && (
                  <div className="p-3 rounded-xl border-2 border-dashed border-[#2a2a4a] text-center">
                    <span className="text-gray-500 text-sm">
                      Add {5 - scores.length} more score{5 - scores.length > 1 ? 's' : ''} to complete your entry
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <Target size={32} className="text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400 mb-4">No scores yet. Add your first Stableford score!</p>
                <Link href="/dashboard/scores" className="btn-primary inline-flex items-center gap-2 text-sm py-2 px-4">
                  <Plus size={14} /> Add Score
                </Link>
              </div>
            )}
          </div>

          {/* Next draw & winnings */}
          <div className="space-y-4">
            {/* Upcoming draw */}
            <div className="bg-card border border-[#2a2a4a] rounded-2xl p-6">
              <h2 className="font-display text-xl font-bold text-white mb-4">Upcoming Draw</h2>
              {upcomingDraw ? (
                <div>
                  <div className="text-gray-400 text-sm mb-2">{upcomingDraw.title}</div>
                  <div className="font-display text-2xl font-bold text-gold-400">
                    Pool: £{upcomingDraw.pool_total?.toFixed(2) || '0.00'}
                  </div>
                  <div className="mt-3">
                    {hasEnoughScores && user.subscription_status === 'active' ? (
                      <span className="badge badge-green">✓ You're entered!</span>
                    ) : (
                      <span className="badge badge-gray">Entry incomplete</span>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-gray-400 text-sm">No upcoming draw scheduled</p>
              )}
            </div>

            {/* Recent winnings */}
            <div className="bg-card border border-[#2a2a4a] rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-white">Winnings</h2>
                <Link href="/dashboard/draws" className="text-brand-400 text-sm flex items-center gap-1 hover:text-brand-300">
                  All Results <ArrowRight size={14} />
                </Link>
              </div>
              {winnings?.length > 0 ? (
                <div className="space-y-3">
                  {winnings.slice(0, 3).map((w: any) => (
                    <div key={w.id} className="flex items-center justify-between p-3 bg-[#0f0f1e] rounded-xl">
                      <div>
                        <div className="text-white text-sm font-medium">{w.match_type}</div>
                        <div className={`badge text-xs mt-1 ${w.status === 'paid' ? 'badge-green' : w.status === 'pending' ? 'badge-gray' : 'badge-gold'}`}>
                          {w.status}
                        </div>
                      </div>
                      <div className="text-gold-400 font-display font-bold">
                        £{w.prize_amount?.toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <Trophy size={28} className="text-gray-600 mx-auto mb-2" />
                  <p className="text-gray-500 text-sm">No winnings yet — keep playing!</p>
                </div>
              )}
            </div>
          </div>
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
  if (user.role === 'admin') return { redirect: { destination: '/admin', permanent: false } }

  const db = supabaseAdmin()

  const { data: scores } = await db
    .from('golf_scores')
    .select('*')
    .eq('user_id', user.id)
    .order('date', { ascending: false })
    .limit(5)

  const { data: winnings } = await db
    .from('winners')
    .select('*, draws(title, draw_month)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const { data: upcomingDraw } = await db
    .from('draws')
    .select('*')
    .eq('status', 'pending')
    .order('draw_month', { ascending: true })
    .limit(1)
    .single()

  const { data: charityInfo } = user.charity_id
    ? await db.from('charities').select('name').eq('id', user.charity_id).single()
    : { data: null }

  return {
    props: {
      user: JSON.parse(JSON.stringify(user)),
      scores: JSON.parse(JSON.stringify(scores || [])),
      winnings: JSON.parse(JSON.stringify(winnings || [])),
      upcomingDraw: JSON.parse(JSON.stringify(upcomingDraw || null)),
      charityInfo: JSON.parse(JSON.stringify(charityInfo || null)),
    },
  }
}
