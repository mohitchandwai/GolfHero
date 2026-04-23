import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Heart, Trophy, Target, ChevronRight, Star, Users, Zap, ArrowRight, CheckCircle } from 'lucide-react'

const NAV_LINKS = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Charities', href: '/charities' },
  { label: 'Prize Draw', href: '#draw' },
]

export default function Home() {
  const [scrolled, setScrolled] = useState(false)
  const [poolCount, setPoolCount] = useState(0)
  const [memberCount, setMemberCount] = useState(0)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    // Animate counters
    const poolTarget = 24850
    const memberTarget = 3412
    const duration = 2000
    const steps = 60
    let step = 0
    const interval = setInterval(() => {
      step++
      const progress = step / steps
      const ease = 1 - Math.pow(1 - progress, 3)
      setPoolCount(Math.floor(ease * poolTarget))
      setMemberCount(Math.floor(ease * memberTarget))
      if (step >= steps) clearInterval(interval)
    }, duration / steps)
    return () => clearInterval(interval)
  }, [])

  return (
    <>
      <Head>
        <title>GolfHero — Where Every Swing Changes Lives</title>
        <meta name="description" content="Track your golf scores, win monthly prizes, and support causes you care about." />
      </Head>

      {/* NAVIGATION */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-card border-b border-[#2a2a4a]' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
              <span className="text-white font-display font-bold text-lg">G</span>
            </div>
            <span className="font-display font-bold text-xl text-white">GolfHero</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map(link => (
              <Link key={link.label} href={link.href}
                className="text-gray-400 hover:text-white text-sm font-medium transition-colors">
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-outline text-sm py-2 px-4">Sign In</Link>
            <Link href="/signup" className="btn-primary text-sm py-2 px-4">Join Now</Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative min-h-screen bg-hero-gradient flex items-center overflow-hidden">
        {/* Orbs */}
        <div className="orb w-[600px] h-[600px] bg-brand-500 top-[-200px] left-[-200px]" />
        <div className="orb w-[400px] h-[400px] bg-gold-500 bottom-[-100px] right-[-100px]" />
        <div className="orb w-[300px] h-[300px] bg-brand-600 top-[30%] right-[20%]" />

        {/* Floating balls */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[12, 24, 37, 8, 43, 19].map((n, i) => (
            <div
              key={n}
              className="draw-ball absolute opacity-30"
              style={{
                left: `${10 + i * 15}%`,
                top: `${20 + (i % 3) * 25}%`,
                animationDelay: `${i * 0.8}s`,
                animationDuration: `${3 + i * 0.5}s`,
              }}
            >
              {n}
            </div>
          ))}
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-32 pt-40 grid lg:grid-cols-2 gap-16 items-center">
          <div className="page-enter">
            <div className="inline-flex items-center gap-2 badge badge-green mb-6">
              <Heart size={12} />
              <span>Changing lives through golf</span>
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-black text-white leading-[1.05] mb-6">
              Golf meets{' '}
              <span className="text-brand-400">Purpose.</span>
              {' '}Win meets{' '}
              <span className="text-gold-400">Giving.</span>
            </h1>
            <p className="text-gray-400 text-xl leading-relaxed mb-10 max-w-xl">
              Track your Stableford scores, enter the monthly prize draw automatically, and support a charity you believe in — all with one subscription.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link href="/signup" className="btn-gold text-lg py-4 px-8 inline-flex items-center gap-2">
                Start Playing <ArrowRight size={18} />
              </Link>
              <Link href="#how-it-works" className="btn-outline text-lg py-4 px-8 inline-flex items-center gap-2">
                See How It Works <ChevronRight size={18} />
              </Link>
            </div>

            <div className="mt-12 flex items-center gap-8">
              <div>
                <div className="font-display text-3xl font-bold text-white">£{poolCount.toLocaleString()}</div>
                <div className="text-gray-500 text-sm mt-1">Prize Pool This Month</div>
              </div>
              <div className="w-px h-12 bg-[#2a2a4a]" />
              <div>
                <div className="font-display text-3xl font-bold text-white">{memberCount.toLocaleString()}</div>
                <div className="text-gray-500 text-sm mt-1">Active Members</div>
              </div>
              <div className="w-px h-12 bg-[#2a2a4a]" />
              <div>
                <div className="font-display text-3xl font-bold text-white">5</div>
                <div className="text-gray-500 text-sm mt-1">Charities Supported</div>
              </div>
            </div>
          </div>

          {/* Hero card */}
          <div className="relative">
            <div className="gradient-border rounded-2xl p-1">
              <div className="bg-[#1a1a2e] rounded-2xl p-8">
                <div className="text-center mb-6">
                  <div className="badge badge-gold mb-3 mx-auto w-fit">
                    <Trophy size={12} className="mr-1" />
                    November Draw Results
                  </div>
                  <p className="text-gray-400 text-sm">Drawn numbers this month</p>
                </div>

                <div className="flex justify-center gap-3 mb-8">
                  {[7, 14, 22, 31, 38].map((n, i) => (
                    <div
                      key={n}
                      className="draw-ball"
                      style={{ animationDelay: `${i * 0.3}s`, animationDuration: '3s' }}
                    >
                      {n}
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  {[
                    { match: '5 Match 🏆', prize: '£9,940', winner: 'James T.', color: 'gold' },
                    { match: '4 Match', prize: '£4,235', winner: 'Sarah M.', color: 'green' },
                    { match: '3 Match', prize: '£2,140', winner: '8 Winners', color: 'gray' },
                  ].map(row => (
                    <div key={row.match} className="flex items-center justify-between bg-[#0f0f1e] rounded-lg p-3">
                      <div>
                        <div className="text-white text-sm font-semibold">{row.match}</div>
                        <div className="text-gray-500 text-xs">{row.winner}</div>
                      </div>
                      <div className={`font-display font-bold text-lg ${row.color === 'gold' ? 'text-gold-400' : row.color === 'green' ? 'text-brand-400' : 'text-gray-400'}`}>
                        {row.prize}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-6 border-t border-[#2a2a4a] flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-brand-500/20 flex items-center justify-center">
                    <Heart size={14} className="text-brand-400" />
                  </div>
                  <div>
                    <div className="text-white text-sm font-medium">£2,485 donated to charities</div>
                    <div className="text-gray-500 text-xs">10% of every subscription</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-24 bg-[#070712]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
              Simple. Rewarding. <span className="text-brand-400">Meaningful.</span>
            </h2>
            <p className="text-gray-400 text-xl max-w-2xl mx-auto">
              Three steps between you and changing lives — yours included.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: <Target size={28} className="text-brand-400" />,
                title: 'Subscribe & Set Up',
                desc: 'Choose monthly or yearly. Pick your charity. Your subscription fuels the prize pool and supports a cause you care about.',
                accent: 'brand',
              },
              {
                step: '02',
                icon: <Zap size={28} className="text-gold-400" />,
                title: 'Enter Your Scores',
                desc: "Log your last 5 Stableford scores (1-45). Each score is a number in your draw entry. Your 5 scores become your 5 draw numbers.",
                accent: 'gold',
              },
              {
                step: '03',
                icon: <Trophy size={28} className="text-brand-400" />,
                title: 'Win the Draw',
                desc: "Every month we draw 5 numbers. Match 3, 4, or all 5 of your scores and win a share of the prize pool — automatically.",
                accent: 'brand',
              },
            ].map((item) => (
              <div key={item.step} className="bg-card rounded-2xl p-8 bg-card-hover border border-[#2a2a4a]">
                <div className={`text-6xl font-display font-black mb-6 ${item.accent === 'gold' ? 'text-gold-500/20' : 'text-brand-500/20'}`}>
                  {item.step}
                </div>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${item.accent === 'gold' ? 'bg-gold-500/10' : 'bg-brand-500/10'}`}>
                  {item.icon}
                </div>
                <h3 className="font-display text-xl font-bold text-white mb-3">{item.title}</h3>
                <p className="text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CHARITY SECTION */}
      <section className="py-24 bg-hero-gradient relative overflow-hidden">
        <div className="orb w-[500px] h-[500px] bg-brand-500 top-0 right-[-200px] opacity-5" />
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="badge badge-green mb-6">
                <Heart size={12} className="mr-1" />
                100% of charity contributions reach charities
              </div>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-6">
                Your game.<br />
                <span className="text-brand-400">Their future.</span>
              </h2>
              <p className="text-gray-400 text-lg leading-relaxed mb-8">
                A minimum of 10% of every subscription goes directly to your chosen charity. You can increase this percentage anytime — the more you give, the more impact you make.
              </p>
              <ul className="space-y-4 mb-10">
                {[
                  '10% minimum charity contribution from every subscription',
                  'Choose from our vetted charity partners',
                  'Increase your contribution anytime',
                  'Make independent donations outside your subscription',
                  'See your real-time impact in your dashboard',
                ].map(item => (
                  <li key={item} className="flex items-start gap-3 text-gray-300">
                    <CheckCircle size={18} className="text-brand-400 mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link href="/charities" className="btn-primary inline-flex items-center gap-2">
                Browse Charities <ArrowRight size={16} />
              </Link>
            </div>

            <div className="space-y-4">
              {[
                { name: 'Golf Foundation', raised: '£12,440', category: 'Youth Sport', featured: true },
                { name: 'Macmillan Cancer Support', raised: '£8,920', category: 'Health', featured: false },
                { name: 'British Heart Foundation', raised: '£6,340', category: 'Health', featured: false },
                { name: 'MIND Mental Health', raised: '£4,180', category: 'Mental Health', featured: false },
              ].map(charity => (
                <div key={charity.name} className="bg-card border border-[#2a2a4a] rounded-xl p-5 flex items-center gap-4 bg-card-hover">
                  <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center flex-shrink-0">
                    <Heart size={20} className="text-brand-400" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-semibold">{charity.name}</span>
                      {charity.featured && <span className="badge badge-gold text-xs">Featured</span>}
                    </div>
                    <div className="text-gray-500 text-sm">{charity.category}</div>
                  </div>
                  <div className="text-brand-400 font-display font-bold">{charity.raised}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PRIZE DRAW SECTION */}
      <section id="draw" className="py-24 bg-[#070712]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
              The Monthly <span className="text-gold-400">Prize Draw</span>
            </h2>
            <p className="text-gray-400 text-xl max-w-2xl mx-auto">
              Every subscriber who enters 5 scores is automatically entered. No tickets. No extra steps.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {[
              { match: '5 Number Match', share: '40%', label: 'Jackpot', color: 'gold', rollover: true, icon: '🏆' },
              { match: '4 Number Match', share: '35%', label: 'Major Prize', color: 'green', rollover: false, icon: '🥇' },
              { match: '3 Number Match', share: '25%', label: 'Prize', color: 'gray', rollover: false, icon: '🎯' },
            ].map(tier => (
              <div key={tier.match} className={`rounded-2xl p-8 text-center border ${tier.color === 'gold' ? 'border-gold-500/30 bg-gold-500/5 glow-gold' : tier.color === 'green' ? 'border-brand-500/30 bg-brand-500/5' : 'border-[#2a2a4a] bg-[#1a1a2e]'}`}>
                <div className="text-5xl mb-4">{tier.icon}</div>
                <h3 className="font-display text-xl font-bold text-white mb-2">{tier.match}</h3>
                <div className={`text-5xl font-display font-black mb-2 ${tier.color === 'gold' ? 'text-gold-400' : tier.color === 'green' ? 'text-brand-400' : 'text-gray-400'}`}>
                  {tier.share}
                </div>
                <div className="text-gray-400 text-sm mb-4">of the prize pool</div>
                {tier.rollover && (
                  <span className="badge badge-gold text-xs">Jackpot rolls over if unclaimed!</span>
                )}
              </div>
            ))}
          </div>

          <div className="bg-card border border-[#2a2a4a] rounded-2xl p-8 text-center max-w-2xl mx-auto">
            <Users size={32} className="text-brand-400 mx-auto mb-4" />
            <h3 className="font-display text-2xl font-bold text-white mb-3">
              Pool grows with every subscriber
            </h3>
            <p className="text-gray-400 mb-6">
              A fixed portion of each subscription feeds the prize pool. The more members we have, the bigger everyone wins.
            </p>
            <Link href="/signup" className="btn-gold inline-flex items-center gap-2">
              Join & Enter the Draw <Trophy size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="py-24 bg-hero-gradient">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
              Simple <span className="text-brand-400">Pricing</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {[
              {
                plan: 'Monthly',
                price: '£9.99',
                period: '/month',
                features: ['Monthly draw entry', 'Score tracking (5 scores)', 'Charity contribution', 'Dashboard access'],
                cta: 'Start Monthly',
                popular: false,
              },
              {
                plan: 'Yearly',
                price: '£99.99',
                period: '/year',
                features: ['Everything in Monthly', 'Save £19.89 vs monthly', '12 draw entries', 'Priority support'],
                cta: 'Start Yearly — Best Value',
                popular: true,
              },
            ].map(plan => (
              <div key={plan.plan} className={`rounded-2xl p-8 ${plan.popular ? 'gradient-border' : 'bg-card border border-[#2a2a4a]'}`}>
                {plan.popular && (
                  <div className="badge badge-gold mb-4 w-fit">
                    <Star size={12} className="mr-1" /> Most Popular
                  </div>
                )}
                <h3 className="font-display text-2xl font-bold text-white mb-2">{plan.plan}</h3>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="font-display text-5xl font-black text-white">{plan.price}</span>
                  <span className="text-gray-400">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-gray-300">
                      <CheckCircle size={16} className="text-brand-400 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/signup" className={`w-full block text-center ${plan.popular ? 'btn-gold' : 'btn-primary'} py-3`}>
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FOOTER SECTION */}
      <section className="py-24 bg-[#070712] border-t border-[#1a1a2e]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="font-display text-4xl md:text-6xl font-black text-white mb-6">
            Ready to make your<br />
            <span className="text-brand-400">golf matter?</span>
          </h2>
          <p className="text-gray-400 text-xl mb-10 max-w-2xl mx-auto">
            Join thousands of golfers who are tracking performance, winning prizes, and creating real change — one swing at a time.
          </p>
          <Link href="/signup" className="btn-gold text-xl py-5 px-12 inline-flex items-center gap-3">
            Join GolfHero Today <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#070712] border-t border-[#1a1a2e] py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center">
              <span className="text-white font-display font-bold">G</span>
            </div>
            <span className="font-display font-bold text-white">GolfHero</span>
          </div>
          <div className="flex items-center gap-8 text-sm text-gray-500">
            <Link href="/charities" className="hover:text-white transition-colors">Charities</Link>
            <Link href="/login" className="hover:text-white transition-colors">Login</Link>
            <Link href="/signup" className="hover:text-white transition-colors">Sign Up</Link>
            <span>© 2026 GolfHero</span>
          </div>
        </div>
      </footer>
    </>
  )
}
