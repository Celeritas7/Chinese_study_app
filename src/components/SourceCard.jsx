import { SOURCE_COLORS } from '../lib/constants'

export default function SourceCard({ source, wordCount, toneCount, onClick, delay = 0 }) {
  const [c1, c2] = SOURCE_COLORS[source.icon] || ['#6b7280', '#4b5563']

  return (
    <div
      onClick={onClick}
      className="card-hover rounded-2xl p-4 mb-2.5 flex items-center gap-3.5 cursor-pointer fade-up"
      style={{
        background: 'linear-gradient(135deg, #151a2d, #1b2240)',
        border: '1px solid rgba(255,255,255,0.06)',
        animationDelay: `${delay * 60}ms`,
      }}
    >
      <div
        className="w-[52px] h-[52px] rounded-[14px] flex items-center justify-center text-xl font-bold flex-shrink-0"
        style={{
          background: `linear-gradient(135deg, ${c1}, ${c2})`,
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
        }}
      >
        {source.icon}
      </div>

      <div className="flex-1 min-w-0">
        <div className="font-semibold text-[15px]">{source.label}</div>
        <div className="text-[13px] text-gray-400 mt-0.5">
          {wordCount} words{toneCount ? ` · ${toneCount} tone rules` : ''}
        </div>
      </div>

      <span className="text-gray-600 text-xl">→</span>
    </div>
  )
}
