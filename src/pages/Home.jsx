import { useAuth, useData } from '../App'
import { MODES, CATEGORIES } from '../lib/constants'
import SourceCard from '../components/SourceCard'

export default function Home({ nav }) {
  const { user } = useAuth()
  const { sources, wordCounts, toneCounts, allWordMeta } = useData()
  const { activeMode, setActiveMode, activeCat, setActiveCat, openSource, navigate } = nav

  const totalWords = allWordMeta.length
  const totalTone = allWordMeta.filter(w => w.has_tone_rule).length
  const catSources = sources.filter(s => s.category === activeCat)
  const catWordCount = catSources.reduce((a, s) => a + (wordCounts[s.id] || 0), 0)

  const displayName = user?.user_metadata?.full_name?.split(' ')[0] || 'Aniket'

  return (
    <div className="pb-5">
      {/* ═══ Layer 1: Mode Tabs ═══ */}
      <div className="border-b border-white/[0.06]" style={{ background: '#151a2d' }}>
        <div className="flex pt-3">
          {MODES.map(m => {
            const active = m.key === activeMode
            return (
              <button
                key={m.key}
                onClick={() => {
                  if (m.key === 'tone') navigate('tone')
                  else setActiveMode(m.key)
                }}
                className="flex-1 flex flex-col items-center gap-1 pb-3 pt-2.5 transition-all"
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: active ? '#fff' : '#6b7280',
                  borderBottom: active && m.key !== 'tone'
                    ? '3px solid #ef4444'
                    : '3px solid transparent',
                }}
              >
                <span className="text-2xl" style={{ filter: active ? 'none' : 'grayscale(60%) brightness(0.7)' }}>
                  {m.icon}
                </span>
                <span className="text-xs" style={{ fontWeight: active ? 700 : 500, letterSpacing: 0.3 }}>
                  {m.label}
                </span>
              </button>
            )
          })}

          {/* Stats button */}
          <button
            onClick={() => navigate('progress')}
            className="flex flex-col items-center gap-1 pb-3 pt-2.5 px-3 transition-all"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', borderBottom: '3px solid transparent' }}
          >
            <span className="text-2xl" style={{ filter: 'grayscale(60%) brightness(0.7)' }}>📊</span>
            <span className="text-[11px]" style={{ fontWeight: 500 }}>Stats</span>
          </button>
        </div>
      </div>

      {/* ═══ Layer 2: Category Pills ═══ */}
      <div className="px-4 pt-3 pb-2 flex gap-2">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCat(cat)}
            className="px-5 py-2 rounded-3xl text-[13px] font-semibold transition-all"
            style={{
              border: 'none', cursor: 'pointer',
              background: activeCat === cat ? '#ef4444' : 'rgba(255,255,255,0.07)',
              color: activeCat === cat ? '#fff' : '#9ca3af',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* ═══ Layer 3: Source Cards ═══ */}
      <div className="px-4 pt-2 pb-4">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-bold">Select Source</h2>
          <span className="text-[13px] text-gray-500">{catWordCount} total words</span>
        </div>

        {catSources.map((s, i) => (
          <SourceCard
            key={s.id}
            source={s}
            wordCount={wordCounts[s.id] || 0}
            toneCount={toneCounts[s.id] || 0}
            onClick={() => openSource(s)}
            delay={i}
          />
        ))}

        {catSources.length === 0 && (
          <div className="text-center py-10 text-gray-500">
            No sources in this category
          </div>
        )}
      </div>

      {/* ═══ Welcome + Login ═══ */}
      <div className="px-4 pt-2">
        <div className="rounded-2xl p-4 border border-white/5 text-center"
          style={{ background: 'linear-gradient(135deg, #151a2d, #1b2240)' }}>
          <div className="text-sm text-gray-400 mb-1">
            Welcome, <span className="text-red-400 font-semibold">{displayName}</span>
          </div>
          <div className="text-xs text-gray-600">
            {user
              ? `Signed in · Ratings saved to cloud`
              : `Guest mode · Ratings saved locally`
            }
          </div>
          {!user && (
            <button
              onClick={() => navigate('login')}
              className="mt-3 px-4 py-2 rounded-xl text-xs font-medium transition"
              style={{ background: 'rgba(255,255,255,0.08)', border: 'none', color: '#9ca3af', cursor: 'pointer' }}
            >
              Sign in with Google →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
