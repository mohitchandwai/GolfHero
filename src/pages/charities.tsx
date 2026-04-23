import Head from 'next/head'
import Link from 'next/link'
import { GetServerSideProps } from 'next'
import { supabaseAdmin } from '@/lib/supabase'
import { Heart, ExternalLink, Search, Star, ArrowLeft } from 'lucide-react'
import { useState } from 'react'

export default function CharitiesPage({ charities }: any) {
  const [search, setSearch] = useState('')
  const filtered = charities?.filter((c: any) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.category?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      <Head><title>Charities — GolfHero</title></Head>
      <div className="min-h-screen bg-hero-gradient">
        <div className="orb w-[400px] h-[400px] bg-brand-500 top-0 left-[-100px]" />

        {/* Nav */}
        <nav className="px-6 py-4 flex items-center justify-between max-w-7xl mx-auto">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
              <span className="text-white font-display font-bold text-lg">G</span>
            </div>
            <span className="font-display font-bold text-xl text-white">GolfHero</span>
          </Link>
          <div className="flex gap-3">
            <Link href="/login" className="btn-outline text-sm py-2 px-4">Sign In</Link>
            <Link href="/signup" className="btn-primary text-sm py-2 px-4">Join Now</Link>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto px-6 py-12">
          <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors text-sm">
            <ArrowLeft size={16} /> Back to home
          </Link>

          <div className="text-center mb-12">
            <h1 className="font-display text-5xl font-bold text-white mb-4">
              Our <span className="text-brand-400">Charity Partners</span>
            </h1>
            <p className="text-gray-400 text-xl max-w-2xl mx-auto">
              Every subscription contributes to these incredible organisations. Choose one to support when you join.
            </p>
          </div>

          {/* Search */}
          <div className="relative max-w-md mx-auto mb-10">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input className="gh-input pl-9" placeholder="Search charities..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          {/* Featured */}
          {!search && charities?.filter((c: any) => c.is_featured).length > 0 && (
            <div className="mb-10">
              <h2 className="font-display text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <Star size={20} className="text-gold-400" /> Featured Charities
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                {charities.filter((c: any) => c.is_featured).map((c: any) => (
                  <div key={c.id} className="gradient-border rounded-2xl p-1">
                    <div className="bg-[#1a1a2e] rounded-2xl p-6">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center">
                          <Heart size={22} className="text-brand-400" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-white font-display font-bold">{c.name}</span>
                            <span className="badge badge-gold text-xs">Featured</span>
                          </div>
                          <span className="badge badge-gray text-xs mt-1">{c.category}</span>
                        </div>
                      </div>
                      <p className="text-gray-400 text-sm leading-relaxed mb-4">{c.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="text-brand-400 font-semibold text-sm">
                          £{c.total_raised?.toFixed(2) || '0.00'} raised
                        </div>
                        {c.website_url && (
                          <a href={c.website_url} target="_blank" rel="noreferrer"
                            className="text-gray-400 hover:text-white text-sm flex items-center gap-1 transition-colors">
                            Visit <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All charities */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered?.map((c: any) => (
              <div key={c.id} className="bg-card border border-[#2a2a4a] rounded-2xl p-6 bg-card-hover">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center flex-shrink-0">
                    <Heart size={18} className="text-brand-400" />
                  </div>
                  <div>
                    <div className="text-white font-semibold">{c.name}</div>
                    <span className="badge badge-gray text-xs mt-0.5">{c.category}</span>
                  </div>
                </div>
                <p className="text-gray-400 text-sm leading-relaxed mb-4 line-clamp-3">{c.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-brand-400 text-sm font-medium">£{c.total_raised?.toFixed(2) || '0.00'} raised</span>
                  {c.website_url && (
                    <a href={c.website_url} target="_blank" rel="noreferrer"
                      className="text-gray-500 hover:text-white text-xs flex items-center gap-1 transition-colors">
                      Website <ExternalLink size={10} />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          {filtered?.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-400">No charities found matching your search</p>
            </div>
          )}

          <div className="text-center mt-12">
            <Link href="/signup" className="btn-gold inline-flex items-center gap-2 py-4 px-8 text-lg">
              Join & Choose Your Charity <Heart size={18} />
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}

export const getServerSideProps: GetServerSideProps = async () => {
  const db = supabaseAdmin()
  const { data: charities } = await db.from('charities').select('*').eq('is_active', true)
    .order('is_featured', { ascending: false })
  return { props: { charities: JSON.parse(JSON.stringify(charities || [])) } }
}
