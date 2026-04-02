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
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-5">

      {/* Logo */}
      <div
        className="flex items-center gap-2 mb-8 cursor-pointer"
        onClick={() => navigate('/')}
      >
        <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center">
          <PenLine size={15} className="text-white" />
        </div>
        <span className="text-xl font-semibold text-gray-900 font-['Poppins']">Notiq</span>
      </div>

      {/* Card */}
      <form
        onSubmit={e => { e.preventDefault(); handleAuth() }}
        className="w-full max-w-sm bg-white border border-gray-200 rounded-2xl p-7 shadow-sm"
      >
        {/* Tabs */}
        <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
          {['Sign In', 'Sign Up'].map((tab, i) => (
            <button
              type="button"
              key={tab}
              onClick={() => { setIsLogin(i === 0); setEmail(''); setPassword('') }}
              className={`flex-1 text-sm font-medium py-2 rounded-lg transition-all duration-200 ${
                (isLogin ? i === 0 : i === 1)
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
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
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-400 transition-all duration-200 bg-gray-50 focus:bg-white"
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
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-400 transition-all duration-200 bg-gray-50 focus:bg-white pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-1"
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-sky-500 hover:bg-sky-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium py-3 rounded-xl text-sm transition-all duration-200 hover:shadow-md hover:shadow-sky-500/20 active:scale-[0.98]"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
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
            className="text-sky-500 hover:text-sky-600 font-medium transition-colors"
          >
            {isLogin ? 'Sign up free' : 'Sign in'}
          </button>
        </p>
      </form>

      <p className="text-xs text-gray-400 mt-6">Powered by Gemini AI · Built on Supabase</p>
    </div>
  )
}