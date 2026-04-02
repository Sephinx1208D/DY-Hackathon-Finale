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
    const { data } = await supabase
      .from('ai_history')
      .select('*')
      .eq('note_id', noteId)
      .order('created_at', { ascending: false })
    setHistory(data || [])
  }

  const ask = async (prompt, noteContent, mode = 'chat') => {
    if (!prompt?.trim()) return
    setLoading(true)
    const toastId = toast.loading('Thinking...')

    const modeInstructions = {
      chat: 'Answer the user question helpfully and concisely.',
      summarize: 'Summarize the note content in 3-5 bullet points. Be concise.',
      fix: 'Fix grammar and clarity of the note content. Return only the corrected text.',
      expand: 'Expand and enrich the note content with more detail.',
    }

    const fullPrompt = `You are Notiq AI — a smart, concise writing assistant built into a note-taking app.
${noteContent ? `\nNote content:\n"""\n${noteContent}\n"""` : ''}
\nInstruction: ${modeInstructions[mode] || modeInstructions.chat}
\nUser: ${prompt}`

    try {
      const response = await getGeminiResponse(fullPrompt)
      if (response.startsWith('Error:')) {
        toast.error('AI failed. Check your API key.', { id: toastId })
        setLoading(false)
        return null
      }
      const { data, error } = await supabase
        .from('ai_history')
        .insert({ user_id: user.id, note_id: noteId, prompt: prompt || mode, response })
        .select().single()
      if (!error) setHistory(prev => [data, ...prev])
      toast.success('Done', { id: toastId })
      return response
    } catch {
      toast.error('Something went wrong', { id: toastId })
      return null
    } finally {
      setLoading(false)
    }
  }

  const clearHistory = async () => {
    const { error } = await supabase
      .from('ai_history')
      .delete()
      .eq('note_id', noteId)
    if (!error) { setHistory([]); toast.success('History cleared') }
  }

  return { history, loading, ask, clearHistory }
}