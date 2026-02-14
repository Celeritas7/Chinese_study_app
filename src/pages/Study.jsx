import { useState, useEffect } from 'react'
import { useData } from '../App'
import { RATINGS } from '../lib/constants'
import Header from '../components/Header'
import ProgressBar from '../components/ProgressBar'
import WordCard from '../components/WordCard'
import RatingButtons from '../components/RatingButtons'

export default function Study({ nav }) {
  const { words, ratings, rateWord, currentSource } = useData()
  const { goBack } = nav

  const [idx, setIdx] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [filter, setFilter] = useState(null)

  const filtered = filter === null
    ? words
    : words.filter(w => (ratings[w.id] ?? -1) === filter)

  const word = filtered[idx]

  // Keyboard navigation
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault()
        setIdx(i => Math.min(i + 1, filtered.length - 1))
        setRevealed(false)
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        setIdx(i => Math.max(i - 1, 0))
        setRevealed(false)
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        setRevealed(r => !r)
      }
      if (e.key >= '0' && e.key <= '5' && word) {
        rateWord(word.id, parseInt(e.key))
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [filtered.length, word])

  if (!word) {
    return (
      <>
        <Header title="Study" onBack={goBack} />
        <div className="text-center py-20 text-gray-500">
          {filter !== null ? 'No words with this rating' : 'No words loaded'}
        </div>
      </>
    )
  }

  return (
    <>
      <Header
        title={currentSource?.label || 'Study'}
        onBack={goBack}
        right={<span className="text-sm text-gray-400">{idx + 1}/{filtered.length}</span>}
      />

      <div className="p-4">
        <ProgressBar current={idx + 1} total={filtered.length} />

        {/* Rating filter */}
        <div className="flex gap-1.5 flex-wrap justify-center mb-3">
          <button
            onClick={() => { setFilter(null); setIdx(0); setRevealed(false); }}
            className="px-2.5 py-1 rounded-2xl text-[11px] font-medium"
            style={{
              background: filter === null ? '#ef4444' : '#374151',
              border: 'none', color: '#fff', cursor: 'pointer',
            }}
          >
            All ({words.length})
          </button>
          {RATINGS.map(r => (
            <button
              key={r.value}
              onClick={() => { setFilter(r.value); setIdx(0); setRevealed(false); }}
              className="px-2 py-1 rounded-2xl text-[11px]"
              style={{
                background: filter === r.value ? r.bg : '#374151',
                border: 'none', color: '#fff', cursor: 'pointer',
              }}
            >
              {r.icon}
            </button>
          ))}
        </div>

        {/* Word Card */}
        <WordCard
          word={word}
          revealed={revealed}
          onToggle={() => setRevealed(r => !r)}
        />

        {/* Rating */}
        <div className="text-center mb-3.5">
          <div className="text-xs text-gray-400 mb-2">Rate:</div>
          <RatingButtons
            wordId={word.id}
            currentRating={ratings[word.id] ?? -1}
            onRate={rateWord}
          />
        </div>

        {/* Navigation */}
        <div className="flex gap-2.5">
          <button
            onClick={() => { setIdx(i => Math.max(i - 1, 0)); setRevealed(false); }}
            className="flex-1 py-3.5 rounded-[14px] font-semibold text-[15px] transition"
            style={{ background: '#374151', border: 'none', color: '#fff', cursor: 'pointer' }}
          >
            ← Prev
          </button>
          <button
            onClick={() => { setIdx(i => Math.min(i + 1, filtered.length - 1)); setRevealed(false); }}
            className="flex-1 py-3.5 rounded-[14px] font-semibold text-[15px] transition"
            style={{ background: '#dc2626', border: 'none', color: '#fff', cursor: 'pointer' }}
          >
            Next →
          </button>
        </div>
      </div>
    </>
  )
}
