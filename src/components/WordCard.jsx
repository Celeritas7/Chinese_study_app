export default function WordCard({ word, revealed, onToggle }) {
  return (
    <div
      onClick={onToggle}
      className="rounded-[20px] p-8 border border-white/[0.08] text-center cursor-pointer mb-4"
      style={{ background: 'linear-gradient(145deg, #151a2d, #1b2240)', minHeight: 260 }}
    >
      {/* Tone rule star */}
      {word.has_tone_rule && (
        <div className="text-amber-400 text-xs mb-1.5">⭐ Tone Rule</div>
      )}

      {/* Hanzi - always visible */}
      <div className="text-7xl font-bold mb-4 leading-none font-chinese">
        {word.hanzi}
      </div>

      {/* Pinyin */}
      <div
        className="text-2xl text-amber-400 mb-2 font-chinese transition-opacity duration-300"
        style={{ opacity: revealed ? 1 : 0 }}
      >
        {word.pinyin}
      </div>

      {/* Meaning */}
      <div
        className="text-[17px] text-gray-300 transition-opacity duration-300"
        style={{ opacity: revealed ? 1 : 0 }}
      >
        {word.meaning}
      </div>

      {/* Marathi */}
      {word.marathi && (
        <div
          className="text-sm text-gray-500 mt-1 transition-opacity duration-300"
          style={{ opacity: revealed ? 1 : 0 }}
        >
          {word.marathi}
        </div>
      )}

      {/* Sentence */}
      {word.sentence && (
        <div
          className="text-sm text-gray-400 mt-3 border-t border-white/5 pt-3 font-chinese transition-opacity duration-300"
          style={{ opacity: revealed ? 1 : 0 }}
        >
          {word.sentence}
        </div>
      )}

      {/* Hint */}
      {word.hint && (
        <div
          className="text-xs text-purple-400 mt-2 italic transition-opacity duration-300"
          style={{ opacity: revealed ? 1 : 0 }}
        >
          💡 {word.hint}
        </div>
      )}

      {/* Supporting words */}
      {(word.supporting_word_1 || word.supporting_word_2) && (
        <div
          className="text-[11px] text-gray-500 mt-1.5 transition-opacity duration-300"
          style={{ opacity: revealed ? 1 : 0 }}
        >
          {[word.supporting_word_1, word.supporting_word_2].filter(Boolean).join(' · ')}
        </div>
      )}

      {/* Tap hint */}
      {!revealed && (
        <div className="text-gray-600 text-xs mt-4">Tap to reveal</div>
      )}
    </div>
  )
}
