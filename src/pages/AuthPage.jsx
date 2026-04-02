import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Eye, EyeOff, PenLine } from 'lucide-react'

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleAuth = async () => {
    if (!email || !password) return toast.error('Please fill in all fields')
    if (password.length < 6) return toast.error('Password must be at least 6 characters')
    setLoading(true)
    const toastId = toast.loading(isLogin ? 'Signing in...' : 'Creating account...')
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        toast.success('Welcome back! 👋', { id: toastId })
        navigate('/dashboard')
      } else {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        toast.success('Account created! Sign in now ✅', { id: toastId })
        setIsLogin(true)
        setPassword('')
      }
    } catch (err) {
      toast.error(err.message || 'Something went wrong', { id: toastId })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50/60 via-white to-blue-50/40 flex flex-col items-center justify-center px-5 relative overflow-hidden">

      {/* Ambient blobs */}
      <div className="absolute top-10 left-1/3 w-72 h-72 bg-sky-200/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/3 w-64 h-64 bg-blue-200/15 rounded-full blur-3xl pointer-events-none" />

      {/* Logo */}
      <div
        className="flex items-center gap-2.5 mb-8 cursor-pointer group"
        onClick={() => navigate('/')}
      >
        <div className="w-9 h-9 bg-gradient-to-br from-sky-400 to-sky-600 rounded-xl flex items-center justify-center shadow-lg shadow-sky-400/30 group-hover:shadow-sky-400/50 group-hover:scale-105 transition-all duration-200">
          <PenLine size={15} className="text-white" />
        </div>
        <span className="text-xl font-semibold text-gray-900 font-['Poppins'] tracking-tight">Notiq</span>
      </div>

      {/* Card */}
      <form
        onSubmit={e => { e.preventDefault(); handleAuth() }}
        className="w-full max-w-sm bg-white/80 backdrop-blur-xl border border-white/70 rounded-3xl p-7 shadow-2xl shadow-sky-100/40 ring-1 ring-gray-100/40"
      >
        {/* Tabs */}
        <div className="flex bg-gray-100/80 rounded-2xl p-1 mb-6">
          {['Sign In', 'Sign Up'].map((tab, i) => (
            <button
              type="button"
              key={tab}
              onClick={() => { setIsLogin(i === 0); setEmail(''); setPassword('') }}
              className={`flex-1 text-sm font-medium py-2.5 rounded-xl transition-all duration-200 ${
                (isLogin ? i === 0 : i === 1)
                  ? 'bg-white text-gray-900 shadow-sm ring-1 ring-gray-100/60'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <h2 className="text-xl font-semibold text-gray-900 mb-1 font-['Poppins']">
          {isLogin ? 'Welcome back' : 'Create your account'}
        </h2>
        <p className="text-sm text-gray-400 mb-6">
          {isLogin ? 'Sign in to continue to Notiq' : 'Start writing smarter today'}
        </p>

        {/* Email */}
        <div className="mb-4">
          <label className="block text-xs font-medium text-gray-600 mb-1.5">Email address</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
            className="w-full border border-gray-200/80 rounded-2xl px-4 py-3 text-sm text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-300 transition-all duration-200 bg-white/60 backdrop-blur-sm focus:bg-white hover:border-gray-300"
          />
        </div>

        {/* Password */}
        <div className="mb-6">
          <label className="block text-xs font-medium text-gray-600 mb-1.5">Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              required
              className="w-full border border-gray-200/80 rounded-2xl px-4 py-3 text-sm text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-300 transition-all duration-200 bg-white/60 backdrop-blur-sm focus:bg-white hover:border-gray-300 pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition-colors p-1.5 rounded-lg hover:bg-gray-50"
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-400 hover:to-sky-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3.5 rounded-2xl text-sm transition-all duration-200 hover:shadow-xl hover:shadow-sky-400/30 active:scale-[0.98]"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              {isLogin ? 'Signing in...' : 'Creating account...'}
            </span>
          ) : (
            isLogin ? 'Sign In' : 'Create Account'
          )}
        </button>

        <p className="text-center text-xs text-gray-400 mt-5">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button
            type="button"
            onClick={() => { setIsLogin(!isLogin); setEmail(''); setPassword('') }}
            className="text-sky-500 hover:text-sky-600 font-semibold transition-colors underline-offset-2 hover:underline"
          >
            {isLogin ? 'Sign up free' : 'Sign in'}
          </button>
        </p>

        <div className="text-center mt-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-xs text-gray-400 hover:text-gray-600 font-medium transition-colors underline-offset-2 hover:underline"
          >
            ← Back to Home
          </button>
        </div>
      </form>

      <p className="text-xs text-gray-300 mt-6">Powered by Gemini AI · Built on Supabase</p>
    </div>
  )
}