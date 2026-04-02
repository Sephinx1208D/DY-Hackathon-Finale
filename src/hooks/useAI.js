import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { getGeminiResponse } from '../lib/gemini'
import toast from 'react-hot-toast'

export function useAI(user, noteId) {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user || !noteId) return
    fetchHistory()
  }, [noteId])

  const fetchHistory = async () => {
    const { data, error } = await supabase
      .from('ai_history')
      .select('*')
      .eq('note_id', noteId)
      .order('created_at', { ascending: false })

    if (!error) setHistory(data || [])
  }

  const ask = async (prompt, noteContent, mode = "chat") => {
    if (!prompt.trim() && mode === "chat") return toast.error('Enter a prompt')
    setLoading(true)
    const toastId = toast.loading('Consulting Gemini...')

    const systemContext = `You are Notiq AI, a professional minimalist assistant. 
    Current Note Content: "${noteContent || 'Empty'}"
    Mode: ${mode}. If mode is 'summarize', be concise. If 'fix', only return corrected text.`

    const fullPrompt = `${systemContext}\n\nUser Request: ${prompt}`

    try {
      const response = await getGeminiResponse(fullPrompt)

      const { data, error } = await supabase
        .from('ai_history')
        .insert({ user_id: user.id, note_id: noteId, prompt: prompt || mode, response })
        .select().single()

      if (!error) setHistory(prev => [data, ...prev])
      toast.success('AI updated', { id: toastId })
      return response
    } catch (err) {
      toast.error('AI error', { id: toastId })
    } finally {
      setLoading(false)
    }
  }

  return { history, loading, ask }
}