import { useNavigate } from 'react-router-dom'
import { PenLine, Brain, Clock, ArrowRight, Zap } from 'lucide-react'

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-sky-50/30 to-white text-gray-900">

      {/* Navbar */}
      <nav className="flex items-center justify-between px-5 md:px-10 py-4 border-b border-white/60 sticky top-0 z-50 bg-white/70 backdrop-blur-xl shadow-sm shadow-sky-100/40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-sky-400 to-sky-600 rounded-xl flex items-center justify-center shadow-md shadow-sky-400/30">
            <PenLine size={14} className="text-white" />
          </div>
          <span className="font-semibold text-gray-900 font-['Poppins'] tracking-tight">Notiq</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/auth')}
            className="text-sm text-gray-500 hover:text-gray-900 transition-all duration-200 px-4 py-2 rounded-xl hover:bg-gray-100/80 active:scale-95"
          >
            Log in
          </button>
          <button
            onClick={() => navigate('/auth')}
            className="text-sm bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-400 hover:to-sky-500 text-white px-5 py-2 rounded-xl transition-all duration-200 font-medium shadow-md shadow-sky-400/25 hover:shadow-lg hover:shadow-sky-400/35 active:scale-95"
          >
            Get started
          </button>
        </div>
      </nav>

      {/* Ambient background blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-sky-200/20 rounded-full blur-3xl" />
        <div className="absolute bottom-40 right-1/4 w-80 h-80 bg-blue-200/15 rounded-full blur-3xl" />
      </div>

      {/* Hero */}
      <div className="flex flex-col items-center text-center px-5 pt-20 pb-16 relative">
        <div className="inline-flex items-center gap-1.5 bg-sky-50/80 backdrop-blur-sm text-sky-600 text-xs font-semibold px-4 py-2 rounded-full mb-6 border border-sky-200/60 shadow-sm shadow-sky-100/50">
          <Zap size={11} className="fill-sky-400 text-sky-400" /> AI-powered note taking
        </div>
        <h1 className="text-4xl md:text-6xl font-bold font-['Poppins'] text-gray-900 leading-tight mb-5 max-w-2xl">
          Your second brain,{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-blue-600">supercharged</span>
        </h1>
        <p className="text-gray-500 text-base md:text-lg max-w-sm md:max-w-lg mb-10 leading-relaxed">
          Write, organize, and think with AI by your side. A workspace that works as fast as your mind.
        </p>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full max-w-xs sm:max-w-none sm:w-auto">
          <button
            onClick={() => navigate('/auth')}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-400 hover:to-sky-500 text-white font-medium px-8 py-3.5 rounded-2xl transition-all duration-200 hover:shadow-xl hover:shadow-sky-400/30 active:scale-[0.97] text-sm"
          >
            Start writing free <ArrowRight size={15} />
          </button>
          <button
            onClick={() => navigate('/auth')}
            className="text-sm text-gray-600 hover:text-gray-900 px-8 py-3.5 rounded-2xl border border-gray-200 hover:border-gray-300 hover:bg-white/80 backdrop-blur-sm transition-all duration-200 text-center hover:shadow-md active:scale-[0.97]"
          >
            Sign in
          </button>
        </div>
      </div>

      {/* App Preview */}
      <div className="max-w-4xl mx-auto px-5 mb-24">
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl border border-white/60 shadow-2xl shadow-sky-100/40 overflow-hidden ring-1 ring-gray-100/50">
          <div className="flex items-center gap-1.5 px-4 py-3 border-b border-gray-100/80 bg-gray-50/80">
            <div className="w-3 h-3 rounded-full bg-red-400/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-400/80" />
            <div className="w-3 h-3 rounded-full bg-green-400/80" />
            <span className="text-xs text-gray-400 ml-3 font-mono">notiq.app/dashboard</span>
          </div>
          <div className="flex h-48 md:h-64">
            <div className="w-40 md:w-48 border-r border-gray-100/80 p-3 bg-gray-50/60 space-y-1">
              {['Meeting Notes', 'Project Ideas', 'Daily Journal', 'Research'].map((t, i) => (
                <div
                  key={t}
                  className={`text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                    i === 0
                      ? 'bg-white text-gray-900 font-medium shadow-sm border border-sky-100/60 text-sky-700'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <PenLine size={10} className={i === 0 ? 'text-sky-500' : 'text-gray-300'} />
                  {t}
                </div>
              ))}
            </div>
            <div className="flex-1 p-6 md:p-8 bg-white/50">
              <div className="text-xl md:text-2xl font-bold text-gray-800 mb-4 font-['Poppins']">Meeting Notes</div>
              <div className="space-y-2.5">
                <div className="h-2 bg-gray-100 rounded-full w-full" />
                <div className="h-2 bg-gray-100 rounded-full w-4/5" />
                <div className="h-2 bg-sky-100/60 rounded-full w-3/5" />
                <div className="h-2 bg-gray-100 rounded-full w-full mt-5" />
                <div className="h-2 bg-gray-100 rounded-full w-2/3" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-4xl mx-auto px-5 pb-28 grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          { icon: PenLine, title: 'Distraction-free writing', desc: 'Clean editor that gets out of your way. Just you and your thoughts.', color: 'from-sky-400/10 to-sky-500/5', iconBg: 'bg-sky-50', iconColor: 'text-sky-500' },
          { icon: Brain, title: 'Gemini AI built-in', desc: 'Ask questions about your notes. Get smart contextual answers instantly.', color: 'from-violet-400/10 to-violet-500/5', iconBg: 'bg-violet-50', iconColor: 'text-violet-500' },
          { icon: Clock, title: 'AI response history', desc: 'Every AI conversation saved with timestamps. Never lose an insight.', color: 'from-emerald-400/10 to-emerald-500/5', iconBg: 'bg-emerald-50', iconColor: 'text-emerald-500' },
        ].map(({ icon: Icon, title, desc, color, iconBg, iconColor }) => (
          <div
            key={title}
            className={`bg-gradient-to-br ${color} backdrop-blur-sm border border-white/70 rounded-3xl p-7 hover:shadow-xl hover:shadow-gray-100/60 hover:-translate-y-1 transition-all duration-300 hover:border-white group cursor-default`}
          >
            <div className={`w-10 h-10 ${iconBg} rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
              <Icon size={17} className={iconColor} />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2 text-sm font-['Poppins']">{title}</h3>
            <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-100/80 py-7 text-center bg-white/50 backdrop-blur-sm">
        <p className="text-xs text-gray-400">© 2025 Notiq · Made with ♥ using Gemini & Supabase</p>
      </div>
    </div>
  )
}