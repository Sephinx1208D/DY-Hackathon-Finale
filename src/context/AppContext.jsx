import { createContext, useContext, useState } from 'react'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [activeNote, setActiveNote] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [aiPanelOpen, setAiPanelOpen] = useState(false)

  return (
    <AppContext.Provider value={{
      activeNote, setActiveNote,
      sidebarOpen, setSidebarOpen,
      aiPanelOpen, setAiPanelOpen,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)