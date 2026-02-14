import { RATINGS } from '../lib/constants'

export default function RatingButtons({ wordId, currentRating, onRate, size = 42 }) {
  return (
    <div className="flex justify-center gap-2">
      {RATINGS.map(r => {
        const isActive = currentRating === r.value
        return (
          <button
            key={r.value}
            onClick={(e) => { e.stopPropagation(); onRate(wordId, r.value) }}
            title={r.name}
            className="rating-btn rounded-full flex items-center justify-center"
            style={{
              width: size, height: size,
              border: isActive ? '2px solid #fff' : '2px solid transparent',
              background: r.bg, color: '#fff',
              fontSize: size > 38 ? 16 : 13,
              opacity: isActive ? 1 : 0.5,
              transform: isActive ? 'scale(1.15)' : 'scale(1)',
            }}
          >
            {r.icon}
          </button>
        )
      })}
    </div>
  )
}
