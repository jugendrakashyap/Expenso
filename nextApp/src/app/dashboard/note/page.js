'use client'
import { useState, useEffect } from 'react'
import axios from 'axios'
import PageHeader from '@/components/PageHeader'

import { X, Trash2, Edit2, Plus } from 'lucide-react'

// Modal Component
function NoteModal({
  mode,
  title,
  content,
  setTitle,
  setContent,
  closeHandle,
  saveHandle,
  deleteHandle,
  setMode,
  saving
}) {
  const isView = mode === 'view'
  return (
    <div className="w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-black/40">
      <form
        onSubmit={(e) => e.preventDefault()}
        className="w-11/12 md:w-1/2 p-6 flex flex-col gap-4 border-2 rounded-xl shadow-xl max-h-[90vh]"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="flex justify-between items-center w-full pb-2 border-b border-gray-200 dark:border-gray-700">
          {isView ? (
             <h2 className="text-xl font-bold pr-4 truncate">{title}</h2>
          ) : (
             <input
               type="text"
               value={title}
               onChange={(e) => setTitle(e.target.value)}
               placeholder="Title"
               className="bg-transparent text-xl font-bold outline-none w-full"
             />
          )}
          <button type="button" onClick={closeHandle} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
             <X className="w-6 h-6" />
          </button>
        </div>

        {isView ? (
           <div className="min-h-[120px] max-h-[60vh] overflow-y-auto whitespace-pre-wrap text-sm pt-2">
             {content}
           </div>
        ) : (
           <textarea
             value={content}
             onChange={(e) => setContent(e.target.value)}
             placeholder="Type here..."
             className="min-h-[200px] bg-transparent text-sm outline-none w-full resize-none"
           />
        )}

        <div className="w-full flex justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          {isView ? (
             <div className="flex gap-2 w-full justify-between items-center">
                <button
                  type="button"
                  onClick={deleteHandle}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-red-500 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
                <div className="flex gap-2">
                   <button
                     type="button"
                     onClick={closeHandle}
                     className="px-4 py-2 rounded-lg text-sm font-medium border"
                     style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                   >
                     Close
                   </button>
                   <button
                     type="button"
                     onClick={() => setMode('edit')}
                     className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-90 shadow-xs cursor-pointer"
                     style={{ background: 'var(--text)', color: 'var(--bg)' }}
                   >
                     <Edit2 className="w-4 h-4" />
                     Edit
                   </button>
                </div>
             </div>
          ) : (
             <div className="flex gap-2 w-full justify-end items-center">
                <button
                  type="button"
                  onClick={() => mode === 'edit' ? setMode('view') : closeHandle()}
                  className="px-4 py-2 rounded-lg text-sm font-medium border transition-colors hover:opacity-75"
                  style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveHandle}
                  disabled={saving}
                  className="px-5 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-90 shadow-xs cursor-pointer disabled:opacity-50"
                  style={{ background: 'var(--text)', color: 'var(--bg)' }}
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
             </div>
          )}
        </div>
      </form>
    </div>
  )
}

// Main Page
function Page() {
  const [notes, setNotes] = useState([])
  const [modalMode, setModalMode] = useState(null)
  const [selectedNote, setSelectedNote] = useState(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  const fetchNotes = async () => {
    try {
      setLoading(true)
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/notes`)
      setNotes(res.data)
    } catch (err) {
      console.log(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotes()
  }, [])

  const openNote = (note) => {
    setSelectedNote(note)
    setTitle(note.title)
    setContent(note.content)
    setModalMode('view')
  }

  const closeHandle = () => {
    setTitle('')
    setContent('')
    setSelectedNote(null)
    setModalMode(null)
  }

  const deleteHandle = async () => {
    if (!selectedNote) return;
    console.log(selectedNote)
    try {
      setSaving(true)
      await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/note/${selectedNote._id}`)
      await fetchNotes()
      closeHandle()
    } catch (error) {
      console.log(error)
    } finally {
      setSaving(false)
    }
  }

  const saveHandle = async () => {
    try {
      setSaving(true)

      const finalTitle = title.trim() ? title : 'Untitled Note'

      if (modalMode === 'edit' && selectedNote) {
        await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/note/${selectedNote._id}`, {
          title: finalTitle,
          content
        })
      } else {
        await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/note`, {
          title: finalTitle,
          content
        })
      }

      await fetchNotes()
    } catch (error) {
      console.log(error)
    } finally {
      setSaving(false)
      closeHandle()
    }
  }

  return (
    <div>
      {modalMode && (
        <NoteModal
          mode={modalMode}
          title={title}
          content={content}
          setTitle={setTitle}
          setContent={setContent}
          closeHandle={closeHandle}
          saveHandle={saveHandle}
          deleteHandle={deleteHandle}
          setMode={setModalMode}
          saving={saving}
        />
      )}

      {/* Header */}
      <PageHeader title="Notes">
        <button
          onClick={() => setModalMode('create')}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-90 shadow-xs cursor-pointer"
          style={{ background: 'var(--text)', color: 'var(--bg)' }}
        >
          <Plus className="w-4 h-4" />
          New Note
        </button>
      </PageHeader>

      {/* Notes Grid */}
      <div className="px-8 py-6">
        {loading ? (
          <p className="text-gray-500">Loading notes...</p>
        ) : notes.length === 0 ? (
          <p className="text-gray-500">No notes yet</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {notes.map((note) => (
              <div
                key={note._id}
                onClick={() => openNote(note)}
                className="relative cursor-pointer bg-white dark:bg-white/10 border border-gray-200 dark:border-white/20 rounded-2xl shadow-md hover:shadow-xl hover:scale-105 transition-all duration-300 p-5 flex flex-col gap-3"
              >
                <div className="flex justify-between items-start gap-2">
                  <h1 className="text-lg font-semibold text-gray-800 dark:text-gray-100 line-clamp-2">
                    {note.title}
                  </h1>
                </div>

                <p className="min-h-[120px] max-h-[60vh] overflow-y-auto whitespace-pre-wrap text-sm pt-2">
                  {note.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Page