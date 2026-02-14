import { supabase } from '../lib/supabase'
import Header from '../components/Header'

export default function Login({ onBack }) {
  async function signInWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    })
    if (error) {
      console.error('Login error:', error.message)
      alert('Login failed: ' + error.message)
    }
  }

  return (
    <>
      <Header title="Sign In" onBack={onBack} />

      <div className="p-4 pt-10">
        <div className="text-center mb-10">
          <div className="text-6xl mb-4 font-chinese">汉语</div>
          <h1 className="text-2xl font-bold mb-2">Chinese Study App</h1>
          <p className="text-gray-400 text-sm">
            Sign in to save your progress across devices
          </p>
        </div>

        {/* Google Sign In */}
        <button
          onClick={signInWithGoogle}
          className="w-full flex items-center justify-center gap-3 py-4 rounded-[16px] font-semibold text-[15px] transition mb-4"
          style={{
            background: '#fff',
            border: 'none',
            color: '#333',
            cursor: 'pointer',
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>

        {/* Skip */}
        <button
          onClick={onBack}
          className="w-full py-3.5 rounded-[14px] text-sm transition"
          style={{
            background: 'rgba(255,255,255,0.06)',
            border: 'none',
            color: '#9ca3af',
            cursor: 'pointer',
          }}
        >
          Continue as Guest
        </button>

        <div className="text-center mt-8">
          <div className="text-[11px] text-gray-600 space-y-1">
            <p>Guest mode: ratings saved locally in browser</p>
            <p>Signed in: ratings synced across all devices</p>
          </div>
        </div>
      </div>
    </>
  )
}
