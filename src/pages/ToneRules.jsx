import { useData } from '../App'
import { RULE_COLORS } from '../lib/constants'
import Header from '../components/Header'

export default function ToneRules({ nav }) {
  const { toneRules, toneRuleWords } = useData()
  const { goBack } = nav

  return (
    <>
      <Header title="Tone Rules" onBack={goBack} />

      <div className="p-4 pt-5">
        <h2 className="text-xl font-bold mb-4">🎵 5 Tone Sandhi Rules</h2>

        {toneRules.map((rule, i) => {
          const ruleWords = toneRuleWords.filter(w => w.rule_id === rule.id)

          return (
            <div
              key={rule.id}
              className="rounded-[18px] p-4 border border-white/[0.08] mb-3 fade-up"
              style={{
                background: 'linear-gradient(145deg, #151a2d, #1b2240)',
                animationDelay: `${i * 80}ms`,
              }}
            >
              {/* Header */}
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg flex-shrink-0"
                  style={{ background: RULE_COLORS[i] }}
                >
                  {rule.rule_number}
                </div>
                <div>
                  <div className="font-semibold text-sm">{rule.rule_name}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{rule.description}</div>
                </div>
              </div>

              {/* Example */}
              <div
                className="rounded-xl p-3 flex items-center gap-4 justify-center"
                style={{ background: 'rgba(0,0,0,0.3)' }}
              >
                <div className="text-center">
                  <div className="text-[10px] text-gray-500 mb-1">Example</div>
                  <div className="text-2xl font-chinese">{rule.example_hanzi}</div>
                </div>
                <div className="text-center">
                  <div className="text-[10px] text-gray-500 mb-1">Before</div>
                  <div className="text-base text-red-400 font-chinese">{rule.example_before}</div>
                </div>
                <span className="text-gray-500">→</span>
                <div className="text-center">
                  <div className="text-[10px] text-gray-500 mb-1">After</div>
                  <div className="text-base text-emerald-400 font-chinese">{rule.example_after}</div>
                </div>
              </div>

              {/* Word count */}
              {ruleWords.length > 0 && (
                <div className="text-[11px] text-gray-500 mt-2.5">
                  {ruleWords.length} words:{' '}
                  <span className="text-gray-400 font-chinese">
                    {ruleWords.slice(0, 10).map(w => w.hanzi).join(', ')}
                    {ruleWords.length > 10 ? '...' : ''}
                  </span>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </>
  )
}
