import { useNavigate } from 'react-router-dom'
import { PenLine, Brain, Clock, ArrowRight, Zap } from 'lucide-react'

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-white text-gray-900">

      {/* Navbar */}
      <nav className="flex items-center justify-between px-5 md:px-10 py-4 border-b border-gray-100 sticky top-0 z-50 bg-white/90 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-sky-500 rounded-lg flex items-center justify-center">
            <PenLine size={13} className="text-white" />
          </div>
          <span className="font-semibold text-gray-900 font-['Poppins']">Notiq</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/auth')}
            className="text-sm text-gray-500 hover:text-gray-900 transition-colors px-3 py-2 rounded-lg hover:bg-gray-100"
          >
            Log in
          </button>
          <button
            onClick={() => navigate('/auth')}
            className="text-sm bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 rounded-lg transition-all duration-200 font-medium"
          >
            Get started
          </button>
        </div>
      </nav>

      {/* Hero */}
      <div className="flex flex-col items-center text-center px-5 pt-20 pb-16">
        <div className="inline-flex items-center gap-1.5 bg-sky-50 text-sky-600 text-xs font-medium px-3 py-1.5 rounded-full mb-6 border border-sky-100">
          <Zap size={11} /> AI-powered note taking
        </div>
        <h1 className="text-4xl md:text-6xl font-bold font-['Poppins'] text-gray-900 leading-tight mb-5 max-w-2xl">
          Your second brain,{' '}
          <span className="text-sky-500">supercharged</span>
        </h1>
        <p className="text-gray-500 text-base md:text-lg max-w-sm md:max-w-lg mb-10 leading-relaxed">
          Write, organize, and think with AI by your side. A workspace that works as fast as your mind.
        </p>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full max-w-xs sm:max-w-none sm:w-auto">
          <button
            onClick={() => navigate('/auth')}
            className="flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 text-white font-medium px-7 py-3 rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-sky-500/20 active:scale-[0.98] text-sm"
          >
            Start writing free <ArrowRight size={15} />
          </button>
          <button
            onClick={() => navigate('/auth')}
            className="text-sm text-gray-600 hover:text-gray-900 px-7 py-3 rounded-xl border border-gray-200 hover:border-gray-300 transition-all duration-200 text-center"
          >
            Sign in
          </button>
        </div>
      </div>

      {/* App Preview */}
      <div className="max-w-4xl mx-auto px-5 mb-20">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xl shadow-gray-100 overflow-hidden">
          <div className="flex items-center gap-1.5 px-4 py-3 border-b border-gray-100 bg-gray-50">
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
            <div className="w-3 h-3 rounded-full bg-green-400" />
            <span className="text-xs text-gray-400 ml-3 font-mono">notiq.app/dashboard</span>
          </div>
          <div className="flex h-48 md:h-64">
            <div className="w-40 md:w-48 border-r border-gray-100 p-3 bg-gray-50 space-y-1">
              {['Meeting Notes', 'Project Ideas', 'Daily Journal', 'Research'].map((t, i) => (
                <div
                  key={t}
                  className={`text-xs px-2.5 py-1.5 rounded-md flex items-center gap-1.5 ${
                    i === 0 ? 'bg-white text-gray-900 font-medium shadow-sm border border-gray-100' : 'text-gray-500'
                  }`}
                >
                  <PenLine size={10} className={i === 0 ? 'text-sky-500' : 'text-gray-400'} />
                  {t}
                </div>
              ))}
            </div>
            <div className="flex-1 p-6 md:p-8">
              <div className="text-xl md:text-2xl font-bold text-gray-800 mb-4 font-['Poppins']">Meeting Notes</div>
              <div className="space-y-2.5">
                <div className="h-2 bg-gray-100 rounded-full w-full" />
                <div className="h-2 bg-gray-100 rounded-full w-4/5" />
                <div className="h-2 bg-gray-100 rounded-full w-3/5" />
                <div className="h-2 bg-gray-100 rounded-full w-full mt-5" />
                <div className="h-2 bg-gray-100 rounded-full w-2/3" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-4xl mx-auto px-5 pb-24 grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: PenLine, title: 'Distraction-free writing', desc: 'Clean editor that gets out of your way. Just you and your thoughts.' },
          { icon: Brain, title: 'Gemini AI built-in', desc: 'Ask questions about your notes. Get smart contextual answers instantly.' },
          { icon: Clock, title: 'AI response history', desc: 'Every AI conversation saved with timestamps. Never lose an insight.' },
        ].map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="bg-white border border-gray-100 rounded-2xl p-6 hover:shadow-md hover:shadow-gray-100 hover:-translate-y-0.5 transition-all duration-200 hover:border-gray-200"
          >
            <div className="w-9 h-9 bg-sky-50 rounded-xl flex items-center justify-center mb-4">
              <Icon size={16} className="text-sky-500" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2 text-sm font-['Poppins']">{title}</h3>
            <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-100 py-6 text-center">
        <p className="text-xs text-gray-400">© 2025 Notiq · Made with ♥ using Gemini & Supabase</p>
      </div>
    </div>
  )
}