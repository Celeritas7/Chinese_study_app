export default function ProgressBar({ current, total, color1 = '#ef4444', color2 = '#f59e0b' }) {
  const pct = total > 0 ? (current / total) * 100 : 0
  return (
    <div className="h-[5px] bg-gray-800 rounded-full overflow-hidden mb-4">
      <div
        className="h-full rounded-full progress-fill"
        style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color1}, ${color2})` }}
      />
    </div>
  )
}
