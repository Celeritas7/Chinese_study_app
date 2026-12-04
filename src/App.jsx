import { useState, useEffect, createContext, useContext, useCallback } from 'react'
import { supabase, technicalSession } from './lib/supabase'
import { observeVerifiedUser } from './lib/technical-session.mjs'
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
  const [onlineError, setOnlineError] = useState('')
  const [pendingRatings, setPendingRatings] = useState([])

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
    const observer = observeVerifiedUser(technicalSession, next => {
      setUser(next)
      setAuthLoading(false)
      // Drop rendered server data; retain pending edits separately by exact UID.
      setSources([]); setWords([]); setRatings({}); setAllWordMeta([])
      setToneRules([]); setToneRuleWords([]); setCurrentSource(null)
      setScreen('home'); setHistory(['home']); setDataLoading(!!next)
    })
    return () => observer.close()
  }, [])

  // ═══ Load Global Data ═══
  useEffect(() => {
    if (authLoading || !user) return
    loadGlobalData()
  }, [authLoading, user])

  async function loadGlobalData() {
    let lease
    try {
      lease = await technicalSession.begin()
      if (lease.uid !== user?.id) return
      const scoped = technicalSession.scope(lease)
      const [srcRes, metaRes, rulesRes, trwRes] = await Promise.all([
        scoped.from('chinese_study_app_sources').select('*').order('display_order'),
        scoped.from('chinese_study_app_words').select('id, source_id, has_tone_rule'),
        scoped.from('chinese_study_app_tone_rules').select('*').order('rule_number'),
        scoped.from('chinese_study_app_tone_rule_words').select('*').order('rule_id'),
      ])

      await technicalSession.assert(lease)
      for (const result of [srcRes, metaRes, rulesRes, trwRes]) if (result.error) throw result.error
      if (srcRes.data) setSources(srcRes.data)
      if (metaRes.data) setAllWordMeta(metaRes.data)
      if (rulesRes.data) setToneRules(rulesRes.data)
      if (trwRes.data) setToneRuleWords(trwRes.data)

      // Load user ratings if logged in
      if (user) {
        const { data: userRatings, error } = await scoped
          .from('chinese_study_app_user_word_ratings')
          .select('word_id, rating')
          .eq('user_id', user.id)

        await technicalSession.assert(lease)
        if (error) throw error
        if (userRatings) {
          const map = {}
          userRatings.forEach(r => { map[r.word_id] = r.rating })
          setRatings(map)
        }
      }
    } catch (e) {
      setOnlineError('Online study data could not be confirmed. Sign in again or retry.')
    } finally {
      if (lease) technicalSession.release(lease)
      setDataLoading(false)
    }
  }

  // ═══ Load Source Words ═══
  async function loadSourceWords(sourceId, lease) {
    const scoped = lease ? technicalSession.scope(lease) : supabase
    const { data, error } = await scoped
      .from('chinese_study_app_words')
      .select('*')
      .eq('source_id', sourceId)
      .order('display_order')
    if (error) throw error
    return data || []
  }

  // ═══ Save Rating ═══
  async function rateWord(wordId, value) {
    if (!user) return
    const pending = { uid: user.id, wordId, value, operationId: crypto.randomUUID(), status: 'pending' }
    setPendingRatings(list => [...list, pending])
    let lease
    try {
      lease = await technicalSession.begin()
      if (lease.uid !== pending.uid) throw new Error('Account changed')
      const result = await technicalSession.scope(lease).rpc('chinese_study_app_upsert_rating', {
        p_user_id: pending.uid, p_word_id: wordId, p_rating: value,
      })
      if (result.error) throw result.error
      await technicalSession.assert(lease)
      setRatings(previous => ({ ...previous, [wordId]: value }))
      setPendingRatings(list => list.filter(item => item.operationId !== pending.operationId))
      setOnlineError('')
    } catch {
      setPendingRatings(list => list.map(item => item.operationId === pending.operationId ?
        { ...item, status: 'unconfirmed' } : item))
      setOnlineError('Rating is not confirmed. The pending edit is retained in this tab; check saved ratings before trying again.')
    } finally { if (lease) technicalSession.release(lease) }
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
    let lease
    setDataLoading(true)
    try {
      lease = await technicalSession.begin()
      if (lease.uid !== user?.id) return
      const data = await loadSourceWords(source.id, lease)
      await technicalSession.assert(lease)
      setCurrentSource(source); setWords(data)
      navigate(activeMode === 'tone' ? 'tone' : activeMode)
    } catch { setOnlineError('Unable to confirm this word list. Sign in again or retry.') }
    finally { if (lease) technicalSession.release(lease); setDataLoading(false) }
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
    technicalSession.pause()
    setUser(null); setRatings({}); setWords([])
    const { error } = await supabase.auth.signOut()
    if (error) setOnlineError('Sign-out is not confirmed. Retry before another account uses this page.')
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

  if (!user) return <Login onBack={() => {}} status={onlineError} />

  return (
    <AuthContext.Provider value={authValue}>
      <DataContext.Provider value={dataValue}>
        <div className="min-h-screen" style={{ background: '#0c1021', maxWidth: 480, margin: '0 auto' }}>
          {onlineError && <p role="status" className="p-4 text-amber-200">{onlineError}</p>}
          {pendingRatings.some(item => item.uid === user.id) && <p className="px-4 text-sm text-amber-200">
            Pending ratings remain in this tab. They are never replayed automatically for another account.
          </p>}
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
