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
      .eq('user_id', user.id)
      .order('is_pinned', { ascending: false })
      .order('updated_at', { ascending: false })
    if (error) toast.error('Failed to load notes')
    else setNotes(data || [])
    setLoading(false)
  }

  const createNote = async () => {
    const { data, error } = await supabase
      .from('notes')
      .insert({ title: 'Untitled', content: '', user_id: user.id, is_pinned: false, is_deleted: false })
      .select().single()
    if (error) { toast.error('Failed to create note'); return null }
    setNotes(prev => [data, ...prev])
    toast.success('New page created')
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
    await updateNote(id, { is_pinned: newStatus })
    toast.success(newStatus ? '📌 Pinned' : 'Unpinned')
  }

  // Soft delete — moves to trash
  const deleteNote = async (id) => {
    const { error } = await supabase
      .from('notes')
      .update({ is_deleted: true })
      .eq('id', id)
    if (error) return toast.error('Failed to move to trash')
    setNotes(prev => prev.map(n => n.id === id ? { ...n, is_deleted: true } : n))
    toast.success('Moved to trash')
  }

  // Hard delete — permanent
  const hardDeleteNote = async (id) => {
    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('id', id)
    if (error) return toast.error('Failed to delete permanently')
    setNotes(prev => prev.filter(n => n.id !== id))
    toast.success('Permanently deleted')
  }

  // Restore from trash
  const restoreNote = async (id) => {
    const { error } = await supabase
      .from('notes')
      .update({ is_deleted: false })
      .eq('id', id)
    if (error) return toast.error('Failed to restore')
    setNotes(prev => prev.map(n => n.id === id ? { ...n, is_deleted: false } : n))
    toast.success('Page restored ✅')
  }

  return { notes, setNotes, loading, createNote, updateNote, deleteNote, hardDeleteNote, restoreNote, togglePin, fetchNotes }
}