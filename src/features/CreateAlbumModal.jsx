import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Upload } from 'lucide-react'
import { createCollection, uploadToCollection } from '../services/api'

export default function CreateAlbumModal({ show, onClose, onSuccess }) {
  const [name, setName] = useState('')
  const [files, setFiles] = useState([])
  const [creating, setCreating] = useState(false)
  const [uploadPct, setUploadPct] = useState(0)
  const fileRef = useRef(null)

  async function handleCreate(e) {
    e.preventDefault()
    if (!name.trim()) return
    setCreating(true)
    try {
      const coll = await createCollection(name.trim())

      if (files.length > 0) {
        const CHUNK = 20
        let done = 0
        for (let i = 0; i < files.length; i += CHUNK) {
          const fd = new FormData()
          const chunkFiles = Array.from(files).slice(i, i + CHUNK)
          chunkFiles.forEach(f => fd.append('files', f))
          
          await uploadToCollection(coll.id, fd)
          
          done += chunkFiles.length
          setUploadPct(Math.round((done / files.length) * 100))
        }
      }

      setName('')
      setFiles([])
      setUploadPct(0)
      if (onSuccess) await onSuccess()
      onClose()
    } catch (error) {
      console.error('Failed to create collection', error)
      alert("Failed to create collection: " + error.message)
    } finally {
      setCreating(false)
    }
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 sm:p-6"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}
          onClick={() => !creating && onClose()}
        >
          <motion.div
            initial={{ y: 50, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="glass-card rounded-[28px] w-full max-w-lg relative overflow-hidden shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[var(--accent-1)] to-[var(--accent-2)]" />
            
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold font-display" style={{ color: 'var(--text)' }}>Create Album</h2>
                <motion.button
                  whileHover={{ rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
                >
                  <X size={20} />
                </motion.button>
              </div>

              <form onSubmit={handleCreate} className="flex flex-col gap-6">
                <div className="group">
                  <label className="text-[12px] font-bold uppercase tracking-widest block mb-2" style={{ color: 'var(--text-muted)' }}>
                    Album Name
                  </label>
                  <input
                    autoFocus
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. European Summer 2024"
                    className="w-full input-glass rounded-[16px] px-5 py-4 text-[15px] font-medium"
                  />
                </div>

                <div>
                  <label className="text-[12px] font-bold uppercase tracking-widest block mb-2" style={{ color: 'var(--text-muted)' }}>
                    Images Directory
                  </label>
                  <motion.div
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => fileRef.current?.click()}
                    className="rounded-[20px] p-8 flex flex-col items-center gap-3 cursor-pointer group/dropzone transition-all duration-300"
                    style={{ border: '2px dashed var(--border)', background: 'var(--surface-2)' }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent-2)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                  >
                    <div className="w-16 h-16 rounded-[20px] bg-[var(--surface)] flex items-center justify-center group-hover/dropzone:shadow-lg transition-shadow">
                      <Upload size={24} className="text-[var(--text-muted)] group-hover/dropzone:text-[var(--accent-2)] transition-colors" />
                    </div>
                    
                    <div className="text-center">
                      {files.length > 0 ? (
                        <p className="text-[15px] font-bold text-gradient">
                          {files.length} images selected
                        </p>
                      ) : (
                        <p className="text-[15px] font-medium" style={{ color: 'var(--text-2)' }}>
                          Click to select a folder
                        </p>
                      )}
                      <p className="text-[13px] mt-1" style={{ color: 'var(--text-muted)' }}>
                        Supports JPG, PNG, WEBP
                      </p>
                    </div>
                  </motion.div>
                  
                  <input
                    ref={fileRef}
                    type="file" multiple
                    accept="image/jpeg,image/png,image/webp"
                    webkitdirectory=""
                    className="hidden"
                    onChange={e => setFiles(e.target.files)}
                  />
                </div>

                <AnimatePresence>
                  {creating && files.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="flex flex-col gap-2 mt-2"
                    >
                      <div className="flex justify-between items-center text-[13px] font-bold">
                        <span className="text-gradient uppercase tracking-wider">Uploading Assets</span>
                        <span style={{ color: 'var(--text)' }}>{uploadPct}%</span>
                      </div>
                      <div className="h-2.5 rounded-full overflow-hidden p-[2px]" style={{ background: 'var(--surface-3)' }}>
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-[var(--accent-1)] to-[var(--accent-2)]"
                          animate={{ width: `${uploadPct}%` }}
                          transition={{ ease: "easeOut" }}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  type="submit"
                  disabled={!name.trim() || creating}
                  whileHover={{ scale: (!name.trim() || creating) ? 1 : 1.02 }}
                  whileTap={{ scale: (!name.trim() || creating) ? 1 : 0.97 }}
                  className="btn-gradient w-full py-4 mt-4 rounded-[18px] text-[15px] font-bold uppercase tracking-wider disabled:opacity-50 disabled:grayscale transition-all duration-300"
                >
                  {creating ? 'Processing...' : 'Create Album'}
                </motion.button>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
