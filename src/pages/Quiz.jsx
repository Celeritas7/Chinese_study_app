import { useState, useEffect, useCallback } from 'react'
import { useData } from '../App'
import Header from '../components/Header'
import ProgressBar from '../components/ProgressBar'

export default function Quiz({ nav }) {
  const { words, currentSource } = useData()
  const { goBack, goHome } = nav

  const [quizWords, setQuizWords] = useState([])
  const [idx, setIdx] = useState(0)
  const [score, setScore] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [selected, setSelected] = useState(null)
  const [options, setOptions] = useState([])
  const [correct, setCorrect] = useState('')
  const [qType, setQType] = useState('meaning')
  const [done, setDone] = useState(false)

  const TOTAL = 20

  // Prepare a question
  const prepareQuestion = useCallback((qWords, qIdx) => {
    const word = qWords[qIdx]
    if (!word) return

    const type = Math.random() > 0.5 ? 'meaning' : 'pinyin'
    setQType(type)

    const correctAns = type === 'meaning' ? (word.meaning || '') : word.pinyin
    setCorrect(correctAns)

    const pool = words
      .filter(w => w.id !== word.id)
      .map(w => type === 'meaning' ? (w.meaning || '') : w.pinyin)
      .filter(Boolean)

    const unique = [...new Set(pool)]
    const wrong = unique.sort(() => Math.random() - 0.5).slice(0, 3)
    setOptions([correctAns, ...wrong].sort(() => Math.random() - 0.5))
    setAnswered(false)
    setSelected(null)
  }, [words])

  // Initialize quiz
  useEffect(() => {
    if (words.length < 4) return
    const shuffled = [...words].sort(() => Math.random() - 0.5).slice(0, TOTAL)
    setQuizWords(shuffled)
    setIdx(0)
    setScore(0)
    setDone(false)
    prepareQuestion(shuffled, 0)
  }, [words, prepareQuestion])

  const answer = (opt) => {
    if (answered) return
    setAnswered(true)
    setSelected(opt)
    if (opt === correct) setScore(s => s + 1)
  }

  const next = () => {
    const nextIdx = idx + 1
    if (nextIdx >= quizWords.length) {
      setDone(true)
      return
    }
    setIdx(nextIdx)
    prepareQuestion(quizWords, nextIdx)
  }

  const retry = () => {
    const shuffled = [...words].sort(() => Math.random() - 0.5).slice(0, TOTAL)
    setQuizWords(shuffled)
    setIdx(0)
    setScore(0)
    setDone(false)
    prepareQuestion(shuffled, 0)
  }

  if (words.length < 4) {
    return (
      <>
        <Header title="Quiz" onBack={goBack} />
        <div className="text-center py-20 text-gray-500">Need at least 4 words for quiz</div>
      </>
    )
  }

  // ═══ Results Screen ═══
  if (done) {
    const pct = Math.round((score / quizWords.length) * 100)
    const emoji = pct >= 90 ? '🏆' : pct >= 70 ? '🎉' : pct >= 50 ? '👍' : '💪'

    return (
      <>
        <Header title="Results" onBack={goBack} />
        <div className="text-center pt-10 px-4">
          <div className="text-6xl mb-4">{emoji}</div>
          <div className="text-5xl font-extrabold mb-2">{pct}%</div>
          <div className="text-gray-400 mb-1">{score} / {quizWords.length} correct</div>
          <div className="text-gray-500 text-sm mb-7">{currentSource?.label}</div>
          <div className="flex gap-2.5">
            <button onClick={retry}
              className="flex-1 py-3.5 rounded-[14px] font-semibold transition"
              style={{ background: '#d97706', border: 'none', color: '#fff', cursor: 'pointer' }}>
              Try Again
            </button>
            <button onClick={goHome}
              className="flex-1 py-3.5 rounded-[14px] font-semibold transition"
              style={{ background: '#374151', border: 'none', color: '#fff', cursor: 'pointer' }}>
              Home
            </button>
          </div>
        </div>
      </>
    )
  }

  // ═══ Quiz Question ═══
  const word = quizWords[idx]
  if (!word) return null

  return (
    <>
      <Header
        title={currentSource?.label || 'Quiz'}
        onBack={goBack}
        right={<span className="text-sm text-gray-400">Score: {score}/{idx + (answered ? 1 : 0)}</span>}
      />

      <div className="p-4">
        <div className="text-sm text-gray-400 mb-1.5">{idx + 1} / {quizWords.length}</div>
        <ProgressBar current={idx + 1} total={quizWords.length} color1="#f59e0b" color2="#ef4444" />

        {/* Question */}
        <div className="rounded-[20px] p-7 border border-white/[0.08] text-center mb-5"
          style={{ background: 'linear-gradient(145deg, #151a2d, #1b2240)' }}>
          <div className="text-sm text-gray-400 mb-2">
            {qType === 'meaning' ? 'What does this mean?' : 'What is the pinyin?'}
          </div>
          <div className="text-6xl font-bold font-chinese">{word.hanzi}</div>
        </div>

        {/* Options */}
        <div className="flex flex-col gap-2.5 mb-4">
          {options.map((opt, i) => {
            let bg = '#1b2240'
            let border = 'rgba(255,255,255,0.08)'

            if (answered) {
              if (opt === correct) {
                bg = 'rgba(16,185,129,0.12)'
                border = '#10b981'
              } else if (opt === selected && opt !== correct) {
                bg = 'rgba(239,68,68,0.12)'
                border = '#ef4444'
              }
            }

            return (
              <button
                key={i}
                onClick={() => answer(opt)}
                className="quiz-option rounded-[14px] py-3.5 px-4 text-[15px] text-left transition"
                style={{ background: bg, border: `2px solid ${border}`, color: '#f1f1f4', cursor: answered ? 'default' : 'pointer' }}
              >
                {opt}
              </button>
            )
          })}
        </div>

        {/* Feedback + Next */}
        {answered && (
          <>
            <div
              className="text-center py-3 rounded-xl mb-3 font-medium"
              style={{
                background: selected === correct ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                color: selected === correct ? '#6ee7b7' : '#fca5a5',
              }}
            >
              {selected === correct ? '🎉 Correct!' : `❌ Answer: ${correct}`}
            </div>
            <button
              onClick={next}
              className="w-full py-3.5 rounded-[14px] font-semibold text-[15px] transition"
              style={{ background: '#dc2626', border: 'none', color: '#fff', cursor: 'pointer' }}
            >
              {idx + 1 >= quizWords.length ? '📊 Results' : 'Next →'}
            </button>
          </>
        )}
      </div>
    </>
  )
}
