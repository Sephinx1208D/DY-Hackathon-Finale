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
      .eq('user_id', user.id) // Security check
      .order('is_pinned', { ascending: false })
      .order('updated_at', { ascending: false })

    if (error) toast.error('Failed to load notes')
    else setNotes(data || [])
    setLoading(false)
  }

  const createNote = async (initialTitle = 'Untitled', initialContent = '') => {
    const newNote = { 
      title: initialTitle, 
      content: initialContent, 
      user_id: user.id, 
      is_pinned: false,
      is_deleted: false 
    }
    
    const { data, error } = await supabase
      .from('notes')
      .insert(newNote)
      .select()
      .single()

    if (error) {
      toast.error('Failed to create note')
      return null
    }
    
    setNotes(prev => [data, ...prev])
    return data
  }

  const updateNote = async (id, updates) => {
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
    toast.success(newStatus ? 'Pinned' : 'Unpinned')
  }

  const deleteNote = async (id) => {
    // SOFT DELETE Logic
    const { error } = await supabase
      .from('notes')
      .update({ is_deleted: true })
      .eq('id', id)

    if (error) return toast.error('Move to trash failed')
    
    setNotes(prev => prev.map(n => n.id === id ? { ...n, is_deleted: true } : n))
    toast.success('Moved to Trash')
  }

  return { notes, setNotes, loading, createNote, updateNote, deleteNote, togglePin, fetchNotes }
}