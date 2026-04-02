import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { AppProvider } from './context/AppContext'
import LandingPage from './pages/LandingPage'
import AuthPage from './pages/AuthPage'
import DashboardPage from './pages/DashboardPage'
import CommandPalette from './components/ui/CommandPalette' // We create this next

function App() {
  const [session, setSession] = useState(undefined)
  const [isCommandOpen, setIsCommandOpen] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => setSession(session))
    
    // Global Cmd+K Listener
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setIsCommandOpen(prev => !prev)
      }
      if (e.key === 'Escape') setIsCommandOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      subscription.unsubscribe()
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  if (session === undefined) return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <AppProvider>
      <div className="relative">
        {/* Command Palette Overlay */}
        {isCommandOpen && session && (
          <CommandPalette onClose={() => setIsCommandOpen(false)} />
        )}
        
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={!session ? <AuthPage /> : <Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={session ? <DashboardPage /> : <Navigate to="/auth" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </AppProvider>
  )
}

export default App