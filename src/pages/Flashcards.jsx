import { useState, useEffect } from 'react'
import { useData } from '../App'
import Header from '../components/Header'
import ProgressBar from '../components/ProgressBar'
import RatingButtons from '../components/RatingButtons'

export default function Flashcards({ nav }) {
  const { words, ratings, rateWord, currentSource } = useData()
  const { goBack } = nav

  const [cards, setCards] = useState([])
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)

  useEffect(() => {
    if (words.length) {
      setCards([...words].sort(() => Math.random() - 0.5))
      setIdx(0)
      setFlipped(false)
    }
  }, [words])

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault()
        setIdx(i => Math.min(i + 1, cards.length - 1))
        setFlipped(false)
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        setIdx(i => Math.max(i - 1, 0))
        setFlipped(false)
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        setFlipped(f => !f)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [cards.length])

  const word = cards[idx]
  if (!word) {
    return (
      <>
        <Header title="Flashcards" onBack={goBack} />
        <div className="text-center py-20 text-gray-500">No words loaded</div>
      </>
    )
  }

  return (
    <>
      <Header
        title={currentSource?.label || 'Flashcards'}
        onBack={goBack}
        right={<span className="text-sm text-gray-400">{idx + 1}/{cards.length}</span>}
      />

      <div className="p-4">
        <ProgressBar current={idx + 1} total={cards.length} color1="#10b981" color2="#14b8a6" />

        {/* Flip Card */}
        <div
          onClick={() => setFlipped(f => !f)}
          className="perspective cursor-pointer mb-4"
          style={{ height: 320 }}
        >
          <div
            className="preserve-3d relative w-full"
            style={{
              height: 320,
              transition: 'transform 0.5s',
              transform: flipped ? 'rotateY(180deg)' : 'none',
            }}
          >
            {/* Front */}
            <div
              className="backface-hidden absolute w-full rounded-[20px] p-8 border border-white/[0.08] flex flex-col items-center justify-center"
              style={{ background: 'linear-gradient(145deg, #151a2d, #1b2240)', height: 320 }}
            >
              {word.has_tone_rule && (
                <div className="text-amber-400 text-xs mb-2">⭐ Tone Rule</div>
              )}
              <div className="text-7xl font-bold leading-none font-chinese">{word.hanzi}</div>
              <div className="text-gray-600 text-xs mt-4">tap to flip</div>
            </div>

            {/* Back */}
            <div
              className="backface-hidden rotate-y-180 absolute w-full rounded-[20px] p-8 border border-white/[0.08] flex flex-col items-center justify-center"
              style={{ background: 'linear-gradient(145deg, #151a2d, #1b2240)', height: 320 }}
            >
              <div className="text-4xl font-bold mb-2.5 font-chinese">{word.hanzi}</div>
              <div className="text-2xl text-amber-400 mb-2 font-chinese">{word.pinyin}</div>
              <div className="text-[17px] text-gray-300 mb-1">{word.meaning}</div>
              {word.marathi && (
                <div className="text-sm text-gray-500">{word.marathi}</div>
              )}
              {word.sentence && (
                <div className="text-sm text-gray-400 mt-2.5 text-center font-chinese">
                  {word.sentence}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Rating */}
        <div className="mb-3.5">
          <RatingButtons
            wordId={word.id}
            currentRating={ratings[word.id] ?? -1}
            onRate={rateWord}
            size={38}
          />
        </div>

        {/* Navigation */}
        <div className="flex gap-2.5">
          <button
            onClick={() => { setIdx(i => Math.max(i - 1, 0)); setFlipped(false) }}
            className="flex-1 py-3.5 rounded-[14px] font-semibold transition"
            style={{ background: '#374151', border: 'none', color: '#fff', cursor: 'pointer' }}
          >
            ← Prev
          </button>
          <button
            onClick={() => { setIdx(i => Math.min(i + 1, cards.length - 1)); setFlipped(false) }}
            className="flex-1 py-3.5 rounded-[14px] font-semibold transition"
            style={{ background: '#059669', border: 'none', color: '#fff', cursor: 'pointer' }}
          >
            Next →
          </button>
        </div>
      </div>
    </>
  )
}
