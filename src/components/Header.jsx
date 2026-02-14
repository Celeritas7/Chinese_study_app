export default function Header({ title, onBack, right }) {
  return (
    <div className="sticky top-0 z-40 border-b border-white/5 px-4 h-[52px] flex items-center gap-3"
      style={{ background: 'rgba(12,16,33,0.92)', backdropFilter: 'blur(16px)' }}>
      {onBack && (
        <button onClick={onBack}
          className="text-gray-400 hover:text-white transition text-xl p-1">
          ←
        </button>
      )}
      <span className="font-semibold text-base flex-1">{title}</span>
      {right}
    </div>
  )
}
