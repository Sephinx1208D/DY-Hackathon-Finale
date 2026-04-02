import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'

export function useNotes(user) {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    fetchNotes()
  }, [user])

  const fetchNotes = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('is_pinned', { ascending: false })
      .order('updated_at', { ascending: false })

    if (error) toast.error('Failed to load notes')
    else setNotes(data || [])
    setLoading(false)
  }

  const createNote = async () => {
    const newNote = { 
      title: 'Untitled', 
      content: '', 
      user_id: user.id, 
      is_pinned: false 
    }
    
    // Optimistic UI
    const tempId = crypto.randomUUID()
    setNotes(prev => [{ ...newNote, id: tempId }, ...prev])

    const { data, error } = await supabase
      .from('notes')
      .insert(newNote)
      .select()
      .single()

    if (error) {
      setNotes(prev => prev.filter(n => n.id !== tempId))
      return toast.error('Failed to create note')
    }
    
    setNotes(prev => prev.map(n => n.id === tempId ? data : n))
    return data
  }

  const updateNote = async (id, updates) => {
    // Local update for instant feel
    setNotes(prev => prev.map(n => n.id === id ? { ...n, ...updates, updated_at: new Date().toISOString() } : n))
    
    const { error } = await supabase
      .from('notes')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)

    if (error) toast.error('Sync failed')
  }

  const togglePin = async (id, currentStatus) => {
    const newStatus = !currentStatus
    updateNote(id, { is_pinned: newStatus })
    toast.success(newStatus ? 'Pinned to top' : 'Unpinned')
  }

  const deleteNote = async (id) => {
    const { error } = await supabase.from('notes').delete().eq('id', id)
    if (error) return toast.error('Delete failed')
    setNotes(prev => prev.filter(n => n.id !== id))
    toast.success('Note moved to trash')
  }

  return { notes, loading, createNote, updateNote, deleteNote, togglePin, fetchNotes }
}