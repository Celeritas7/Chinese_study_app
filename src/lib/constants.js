// ═══ Rating System (0-5) ═══
export const RATINGS = [
  { value: 0, icon: '○', name: 'Not Marked',      bg: '#4b5563', bgClass: 'bg-gray-600'    },
  { value: 1, icon: '✓', name: 'Monthly Review',   bg: '#059669', bgClass: 'bg-emerald-600' },
  { value: 2, icon: '💬', name: "Can't Converse",  bg: '#2563eb', bgClass: 'bg-blue-600'    },
  { value: 3, icon: '✍', name: "Can't Write",     bg: '#7c3aed', bgClass: 'bg-purple-600'  },
  { value: 4, icon: '🤔', name: "Can't Use",       bg: '#d97706', bgClass: 'bg-amber-600'   },
  { value: 5, icon: '✗', name: "Don't Know",       bg: '#dc2626', bgClass: 'bg-red-600'     },
]

// ═══ Source Icon Colors ═══
export const SOURCE_COLORS = {
  H:   ['#ef4444', '#b91c1c'],
  '百': ['#f59e0b', '#b45309'],
  '咪': ['#10b981', '#047857'],
  '书': ['#3b82f6', '#1d4ed8'],
  '数': ['#8b5cf6', '#6d28d9'],
}

// ═══ Tone Rule Colors ═══
export const RULE_COLORS = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981', '#8b5cf6']

// ═══ Mode Tabs ═══
export const MODES = [
  { key: 'study', icon: '📖', label: 'Study'  },
  { key: 'quiz',  icon: '🧠', label: 'Quiz'   },
  { key: 'flash', icon: '🃏', label: 'Flash'  },
  { key: 'tone',  icon: '🎵', label: 'Tones'  },
]

// ═══ Categories ═══
export const CATEGORIES = ['Chinese Class', 'Self Study']
