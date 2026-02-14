import { useState, useEffect, createContext, useContext, useCallback } from 'react'
import { supabase } from './lib/supabase'
import Login from './pages/Login'
import Home from './pages/Home'
import Study from './pages/Study'
import Quiz from './pages/Quiz'
import Flashcards from './pages/Flashcards'
import ToneRules from './pages/ToneRules'
import Progress from './pages/Progress'

// ═══ Auth Context ═══
const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

// ═══ Data Context ═══
const DataContext = createContext(null)
export const useData = () => useContext(DataContext)

export default function App() {
  // Auth
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  // Navigation
  const [screen, setScreen] = useState('home')
  const [history, setHistory] = useState(['home'])
  const [activeMode, setActiveMode] = useState('study')
  const [activeCat, setActiveCat] = useState('Chinese Class')

  // Data
  const [sources, setSources] = useState([])
  const [currentSource, setCurrentSource] = useState(null)
  const [words, setWords] = useState([])       // words for current source
  const [allWordMeta, setAllWordMeta] = useState([]) // {id, source_id, has_tone_rule} for counts
  const [toneRules, setToneRules] = useState([])
  const [toneRuleWords, setToneRuleWords] = useState([])
  const [ratings, setRatings] = useState({})   // word_id -> rating value
  const [dataLoading, setDataLoading] = useState(true)

  // ═══ Auth Setup ═══
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setAuthLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  // ═══ Load Global Data ═══
  useEffect(() => {
    if (authLoading) return
    loadGlobalData()
  }, [authLoading, user])

  async function loadGlobalData() {
    try {
      const [srcRes, metaRes, rulesRes, trwRes] = await Promise.all([
        supabase.from('chinese_study_app_sources').select('*').order('display_order'),
        supabase.from('chinese_study_app_words').select('id, source_id, has_tone_rule'),
        supabase.from('chinese_study_app_tone_rules').select('*').order('rule_number'),
        supabase.from('chinese_study_app_tone_rule_words').select('*').order('rule_id'),
      ])

      if (srcRes.data) setSources(srcRes.data)
      if (metaRes.data) setAllWordMeta(metaRes.data)
      if (rulesRes.data) setToneRules(rulesRes.data)
      if (trwRes.data) setToneRuleWords(trwRes.data)

      // Load user ratings if logged in
      if (user) {
        const { data: userRatings } = await supabase
          .from('chinese_study_app_user_word_ratings')
          .select('word_id, rating')
          .eq('user_id', user.id)

        if (userRatings) {
          const map = {}
          userRatings.forEach(r => { map[r.word_id] = r.rating })
          setRatings(map)
        }
      }
    } catch (e) {
      console.error('Failed to load data:', e)
    } finally {
      setDataLoading(false)
    }
  }

  // ═══ Load Source Words ═══
  async function loadSourceWords(sourceId) {
    const { data } = await supabase
      .from('chinese_study_app_words')
      .select('*')
      .eq('source_id', sourceId)
      .order('display_order')
    return data || []
  }

  // ═══ Save Rating ═══
  async function rateWord(wordId, value) {
    setRatings(prev => ({ ...prev, [wordId]: value }))

    if (user) {
      // Save to Supabase
      await supabase.rpc('chinese_study_app_upsert_rating', {
        p_user_id: user.id,
        p_word_id: wordId,
        p_rating: value,
      })
    }
  }

  // ═══ Navigation ═══
  const navigate = useCallback((s) => {
    setHistory(h => [...h, s])
    setScreen(s)
  }, [])

  const goBack = useCallback(() => {
    setHistory(h => {
      const next = h.slice(0, -1)
      setScreen(next[next.length - 1] || 'home')
      return next.length ? next : ['home']
    })
  }, [])

  const goHome = useCallback(() => {
    setScreen('home')
    setHistory(['home'])
  }, [])

  // ═══ Open Source in Mode ═══
  async function openSource(source) {
    setCurrentSource(source)
    setDataLoading(true)
    const data = await loadSourceWords(source.id)
    setWords(data)
    setDataLoading(false)
    navigate(activeMode === 'tone' ? 'tone' : activeMode)
  }

  // ═══ Computed ═══
  const wordCounts = {}
  const toneCounts = {}
  allWordMeta.forEach(w => {
    wordCounts[w.source_id] = (wordCounts[w.source_id] || 0) + 1
    if (w.has_tone_rule) toneCounts[w.source_id] = (toneCounts[w.source_id] || 0) + 1
  })

  // ═══ Sign Out ═══
  async function signOut() {
    await supabase.auth.signOut()
    setRatings({})
  }

  // ═══ Context Values ═══
  const authValue = { user, authLoading, signOut }
  const dataValue = {
    sources, words, currentSource, allWordMeta, toneRules, toneRuleWords,
    ratings, rateWord, wordCounts, toneCounts, dataLoading,
    loadSourceWords,
  }
  const navValue = {
    screen, navigate, goBack, goHome,
    activeMode, setActiveMode,
    activeCat, setActiveCat,
    openSource,
  }

  // ═══ Render ═══
  if (authLoading || (dataLoading && screen === 'home')) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0c1021' }}>
        <div className="text-center">
          <div className="text-5xl mb-4 font-chinese">汉语</div>
          <div className="text-gray-400">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <AuthContext.Provider value={authValue}>
      <DataContext.Provider value={dataValue}>
        <div className="min-h-screen" style={{ background: '#0c1021', maxWidth: 480, margin: '0 auto' }}>
          {screen === 'login'    && <Login onBack={goHome} />}
          {screen === 'home'     && <Home nav={navValue} />}
          {screen === 'study'    && <Study nav={navValue} />}
          {screen === 'quiz'     && <Quiz nav={navValue} />}
          {screen === 'flash'    && <Flashcards nav={navValue} />}
          {screen === 'tone'     && <ToneRules nav={navValue} />}
          {screen === 'progress' && <Progress nav={navValue} />}
        </div>
      </DataContext.Provider>
    </AuthContext.Provider>
  )
}
