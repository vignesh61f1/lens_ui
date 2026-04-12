import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Trash2, ShieldCheck, Copy, Image as LucideImage, ChevronRight, Check } from 'lucide-react'
import { scanDuplicates, resolveDuplicates, scanDuplicatesFiles, resolveDuplicatesFiles, API_BASE_URL } from '../services/api'

export default function DuplicateReviewPanel({ collectionId, onClose, onResolved, mode = 'files' }) {
  const [loading, setLoading] = useState(true)
  const [exactGroups, setExactGroups] = useState([])
  const [similarGroups, setSimilarGroups] = useState([])
  const [activeTab, setActiveTab] = useState('exact')
  
  const [currentGroupIdx, setCurrentGroupIdx] = useState(0)
  const [selectedKeepId, setSelectedKeepId] = useState(null)
  
  const [resolving, setResolving] = useState(false)

  const isFileMode = mode === 'files'

  useEffect(() => {
    fetchDuplicates()
  }, [collectionId])

  const fetchDuplicates = async () => {
    setLoading(true)
    try {
      const data = isFileMode 
        ? await scanDuplicatesFiles(collectionId)
        : await scanDuplicates(collectionId)
      setExactGroups(data.exact_matches || [])
      setSimilarGroups(data.similar_matches || [])
      setCurrentGroupIdx(0)
    } catch (err) {
      console.error(err)
      alert("Failed to scan duplicates")
    } finally {
      setLoading(false)
    }
  }

  const activeGroups = activeTab === 'exact' ? exactGroups : similarGroups
  const currentGroup = activeGroups[currentGroupIdx]

  useEffect(() => {
    if (currentGroup && currentGroup.length > 0) {
      setSelectedKeepId(currentGroup[0].id || currentGroup[0].filename)
    }
  }, [currentGroupIdx, activeGroups, currentGroup])

  const handleResolve = async () => {
    if (!currentGroup || !selectedKeepId) return
    setResolving(true)
    try {
      if (isFileMode) {
        const deleteFilenames = currentGroup
          .map(img => img.filename)
          .filter(fn => fn !== selectedKeepId)
        await resolveDuplicatesFiles(collectionId, selectedKeepId, deleteFilenames)
      } else {
        const deleteIds = currentGroup.map(img => img.id).filter(id => id !== selectedKeepId)
        await resolveDuplicates(collectionId, selectedKeepId, deleteIds)
      }
      
      if (activeTab === 'exact') {
        const newGroups = [...exactGroups]
        newGroups.splice(currentGroupIdx, 1)
        setExactGroups(newGroups)
      } else {
        const newGroups = [...similarGroups]
        newGroups.splice(currentGroupIdx, 1)
        setSimilarGroups(newGroups)
      }
      
      const nextLen = (activeTab === 'exact' ? exactGroups.length : similarGroups.length) - 1
      if (currentGroupIdx >= nextLen) {
        setCurrentGroupIdx(Math.max(0, nextLen - 1))
      }
      onResolved()
    } catch (err) {
      console.error(err)
      alert("Failed to resolve duplicates")
    } finally {
      setResolving(false)
    }
  }

  const handleSkip = () => {
    if (currentGroupIdx < activeGroups.length - 1) {
      setCurrentGroupIdx(curr => curr + 1)
    }
  }

  const getImgId = (img) => img.id || img.filename
  const getImgSrc = (img) => `${API_BASE_URL}/collections/${collectionId}/img/${encodeURIComponent(img.filename)}`

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 min-h-screen app-bg">
        <div className="w-8 h-8 rounded-full border-2 border-t-transparent border-[var(--accent-1)] animate-spin mb-4" />
        <p className="text-sm font-bold uppercase tracking-widest text-gradient">
          {isFileMode ? 'Scanning Files for Duplicates...' : 'Scanning Library...'}
        </p>
      </div>
    )
  }

  if (exactGroups.length === 0 && similarGroups.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center min-h-screen app-bg">
        <ShieldCheck size={48} className="text-[var(--green,#22c55e)] mb-4" />
        <h3 className="text-xl font-bold font-display" style={{ color: 'var(--text)' }}>No Duplicates Found</h3>
        <p className="text-sm mt-2 max-w-sm" style={{ color: 'var(--text-muted)' }}>
          {isFileMode 
            ? "All files are unique! You can proceed with processing."
            : "Your library is clean! No identical or visually similar images found."}
        </p>
        <button 
          onClick={onClose}
          className="mt-6 btn-gradient px-6 py-2 rounded-xl text-sm font-bold uppercase"
        >
          {isFileMode ? 'Continue to Process' : 'Done'}
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen app-bg">
      <div className="flex items-center justify-between p-6 border-b border-[var(--border)] glass-panel">
        <div>
          <h2 className="text-xl font-bold font-display text-gradient">
            {isFileMode ? 'Pre-Processing Duplicate Check' : 'Duplicate Management'}
          </h2>
          <p className="text-[13px] mt-1" style={{ color: 'var(--text-muted)' }}>
            {isFileMode 
              ? "Remove duplicates before AI processing to save time and resources."
              : "Review and merge duplicate photos to save space."}
          </p>
        </div>
        <button onClick={onClose} className="p-2 glass-card rounded-xl text-[var(--text-muted)] hover:text-[var(--text)] transition-colors">
          <Check size={20} />
        </button>
      </div>

      <div className="flex items-center gap-4 px-6 pt-4">
        <button
          onClick={() => { setActiveTab('exact'); setCurrentGroupIdx(0); }}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
            activeTab === 'exact' 
              ? 'bg-[var(--accent-1)] text-white' 
              : 'bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          Exact Matches ({exactGroups.length})
        </button>
        <button
          onClick={() => { setActiveTab('similar'); setCurrentGroupIdx(0); }}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
            activeTab === 'similar' 
              ? 'bg-[var(--accent-2)] text-white' 
              : 'bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          Visually Similar ({similarGroups.length})
        </button>
      </div>

      <div className="flex-1 p-6 flex flex-col items-center">
        {!currentGroup ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
             <ShieldCheck size={48} className="text-[var(--green,#22c55e)] mb-4" />
             <p className="text-lg font-bold" style={{ color: 'var(--text)' }}>
               All caught up in this category!
             </p>
             {isFileMode && (
               <button onClick={onClose} className="mt-4 btn-gradient px-6 py-2 rounded-xl text-sm font-bold uppercase">
                 Continue to Process
               </button>
             )}
          </div>
        ) : (
          <div className="w-full max-w-4xl flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
                Reviewing {currentGroupIdx + 1} of {activeGroups.length}
              </span>
              <div className="flex gap-2">
                 <button onClick={handleSkip} disabled={resolving || currentGroupIdx >= activeGroups.length - 1} className="px-4 py-2 text-sm font-bold glass-card rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] transition-colors disabled:opacity-40">
                   Skip
                 </button>
                 <button onClick={handleResolve} disabled={resolving} className="px-5 py-2 text-sm font-bold bg-[var(--red)] text-white rounded-lg flex items-center gap-2 hover:opacity-90 transition-colors disabled:opacity-50">
                   {resolving ? 'Merging...' : 'Keep Selected & Remove Others'}
                 </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence>
                {currentGroup.map((img) => {
                  const imgId = getImgId(img)
                  return (
                    <motion.div
                      key={imgId}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className={`relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 border-2 ${
                        selectedKeepId === imgId ? 'border-[var(--accent-1)] shadow-lg shadow-[var(--accent-glow)]' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                      onClick={() => setSelectedKeepId(imgId)}
                    >
                      <img 
                        src={getImgSrc(img)} 
                        alt={img.filename}
                        className="w-full aspect-square object-cover"
                      />
                      
                      <div className="absolute top-3 left-3 flex gap-2">
                         {selectedKeepId === imgId && (
                            <div className="bg-[var(--accent-1)] text-white text-xs font-bold px-2 py-1 rounded-md flex items-center gap-1 shadow-md">
                              <Check size={12} strokeWidth={3} /> KEEP
                            </div>
                         )}
                      </div>

                      <div className="absolute top-3 right-3 flex gap-2">
                         {selectedKeepId !== imgId && (
                            <div className="bg-[var(--red)] text-white text-xs font-bold px-2 py-1 rounded-md flex items-center gap-1 shadow-md">
                              <Trash2 size={12} /> REMOVE
                            </div>
                         )}
                      </div>
                      
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-12">
                        <p className="text-white text-sm font-bold truncate">{img.filename}</p>
                        <div className="flex gap-3 text-white/70 text-xs mt-1 font-mono">
                          {img.resolution && <span>{img.resolution}</span>}
                          {img.camera && <span>{img.camera}</span>}
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
