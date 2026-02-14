import { useData, useAuth } from '../App'
import { RATINGS } from '../lib/constants'
import Header from '../components/Header'

export default function Progress({ nav }) {
  const { ratings, sources, wordCounts, allWordMeta } = useData()
  const { user } = useAuth()
  const { goBack } = nav

  const ratedCount = Object.keys(ratings).length
  const totalWords = allWordMeta.length

  // Per-source breakdown
  const sourceStats = sources.map(s => {
    const srcWordIds = allWordMeta.filter(w => w.source_id === s.id).map(w => w.id)
    const rated = srcWordIds.filter(id => ratings[id] !== undefined).length
    return { ...s, total: srcWordIds.length, rated }
  })

  return (
    <>
      <Header title="Progress" onBack={goBack} />

      <div className="p-4 pt-5">
        {ratedCount === 0 ? (
          <div className="text-center py-12">
            <div className="text-5xl mb-4">📊</div>
            <div className="text-lg font-semibold mb-2">No ratings yet</div>
            <div className="text-gray-400 text-sm">
              Rate words while studying to track your progress
            </div>
            <div className="text-gray-600 text-xs mt-3">
              Use ○ ✓ 💬 ✍ 🤔 ✗ buttons during study
            </div>
          </div>
        ) : (
          <>
            {/* Overall Stats */}
            <div className="grid grid-cols-3 gap-2.5 mb-5">
              {[
                { val: ratedCount, label: 'Rated', color: '#ef4444' },
                { val: totalWords - ratedCount, label: 'Remaining', color: '#f59e0b' },
                { val: `${Math.round((ratedCount / totalWords) * 100)}%`, label: 'Complete', color: '#10b981' },
              ].map((s, i) => (
                <div
                  key={i}
                  className="rounded-[14px] py-3.5 px-2 text-center border border-white/5"
                  style={{ background: 'rgba(255,255,255,0.03)' }}
                >
                  <div className="text-xl font-bold" style={{ color: s.color }}>{s.val}</div>
                  <div className="text-[11px] text-gray-500 mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Rating Distribution */}
            <div
              className="rounded-[18px] p-5 border border-white/[0.08] mb-5"
              style={{ background: 'linear-gradient(145deg, #151a2d, #1b2240)' }}
            >
              <div className="text-sm text-gray-400 mb-3.5">Rating Distribution</div>

              {RATINGS.map(r => {
                const count = Object.values(ratings).filter(v => v === r.value).length
                const pct = ratedCount > 0 ? (count / ratedCount) * 100 : 0

                return (
                  <div key={r.value} className="flex items-center gap-2.5 mb-2">
                    <span className="w-7 text-center text-sm">{r.icon}</span>
                    <div className="flex-1 h-2.5 bg-gray-800 rounded-lg overflow-hidden">
                      <div
                        className="h-full rounded-lg transition-all duration-500"
                        style={{ width: `${pct}%`, background: r.bg }}
                      />
                    </div>
                    <span className="text-sm text-gray-400 w-8 text-right">{count}</span>
                  </div>
                )
              })}

              <div className="border-t border-white/5 pt-3 mt-3 text-sm text-gray-400">
                Total rated: <span className="text-white font-semibold">{ratedCount}</span> / {totalWords} words
              </div>
            </div>

            {/* Per-Source Breakdown */}
            <div
              className="rounded-[18px] p-5 border border-white/[0.08]"
              style={{ background: 'linear-gradient(145deg, #151a2d, #1b2240)' }}
            >
              <div className="text-sm text-gray-400 mb-3.5">By Source</div>

              {sourceStats.map(s => {
                const pct = s.total > 0 ? (s.rated / s.total) * 100 : 0
                return (
                  <div key={s.id} className="mb-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span>{s.label}</span>
                      <span className="text-gray-400">{s.rated}/{s.total}</span>
                    </div>
                    <div className="h-2 bg-gray-800 rounded-lg overflow-hidden">
                      <div
                        className="h-full rounded-lg transition-all duration-500"
                        style={{ width: `${pct}%`, background: '#ef4444' }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Storage info */}
            <p className="text-gray-600 text-xs text-center mt-4">
              {user
                ? 'Ratings synced to cloud via Google account'
                : 'Ratings saved locally. Sign in to sync across devices.'
              }
            </p>
          </>
        )}
      </div>
    </>
  )
}
