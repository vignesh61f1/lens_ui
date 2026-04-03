import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Sparkles, Target, ChevronDown, ChevronUp } from 'lucide-react'
import { generateCollectionPalette } from '../theme.jsx'

export default function Modal({ open, onClose, result, src, fields }) {
  const [expanded, setExpanded] = useState(false)
  const palette = generateCollectionPalette(result?.filename || 'modal-fallback')
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6"
          style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 30, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="relative overflow-hidden max-w-[1200px] w-full max-h-[95vh] flex flex-col md:flex-row glass-card rounded-[28px] shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            {/* Image (Dominant Section) */}
            <div className="md:flex-[1.5] lg:flex-[2] flex items-center justify-center min-h-[30vh] bg-black/40 relative">
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--surface)] to-transparent md:bg-gradient-to-l opacity-20 pointer-events-none" />
              <img src={src} alt={result?.caption} className="max-h-[70vh] md:max-h-[90vh] w-full object-contain drop-shadow-2xl z-10" />
            </div>

            {/* Details panel */}
            <div className="md:w-80 lg:w-96 flex flex-col overflow-y-auto p-6 lg:p-8 gap-6 z-20" style={{ background: 'var(--surface-2)', borderLeft: '1px solid var(--border)' }}>
              
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg flex items-center gap-2 drop-shadow-lg" style={{ color: palette.glow }}>
                  <Sparkles size={18} /> Deep Analysis
                </h3>
                <motion.button
                  whileHover={{ rotate: 90, scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="p-2 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface)] transition-colors border border-[var(--border)]"
                >
                  <X size={16} className="text-[var(--text)]" />
                </motion.button>
              </div>

              {/* Caption Expansion Block */}
              {result?.caption && (
                <div className="glass-panel p-5 rounded-[20px] relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl blur-3xl opacity-20 pointer-events-none rounded-full" style={{ from: palette.from, to: palette.to }} />
                  
                  <p className="text-[11px] font-bold uppercase tracking-widest mb-3 flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
                    Semantic Caption
                  </p>
                  
                  <motion.div layout>
                    <p 
                      className={`text-[15px] font-medium leading-relaxed transition-all duration-300 ${!expanded ? 'line-clamp-3 md:line-clamp-4' : ''}`}
                      style={{ color: 'var(--text)' }}
                    >
                      {result.caption}
                    </p>
                  </motion.div>
                  
                  {result.caption.length > 150 && (
                    <motion.button
                      layout
                      onClick={() => setExpanded(!expanded)}
                      className="mt-3 flex items-center gap-1 text-[12px] font-bold tracking-wider uppercase transition-colors"
                      style={{ color: palette.glow }}
                      whileHover={{ opacity: 0.8 }}
                    >
                      {expanded ? <><ChevronUp size={14} /> Show Less</> : <><ChevronDown size={14} /> Show More</>}
                    </motion.button>
                  )}
                </div>
              )}

              {/* Distance score */}
              {result?._distance != null && (
                <div className="flex items-center justify-between p-5 rounded-[20px] relative overflow-hidden" style={{ background: 'var(--surface-3)' }}>
                  <div className="absolute inset-0 bg-gradient-to-r from-[var(--accent-glow)] to-transparent opacity-20" />
                  <div className="relative z-10">
                    <p className="text-[11px] font-bold uppercase tracking-widest flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
                      <Target size={12} /> Distance Score
                    </p>
                    <p className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>
                      0.0 = perfect · 2.0 = unrelated
                    </p>
                  </div>
                  <div className="relative z-10 text-2xl font-bold font-mono tracking-tighter text-gradient">
                    {result._distance.toFixed(4)}
                  </div>
                </div>
              )}

              {/* EXIF */}
              <div className="grid grid-cols-2 gap-4 pt-4 mt-2" style={{ borderTop: '1px solid var(--border)' }}>
                {fields.map(([key, label]) => {
                  const val = result?.[key]
                  if (!val || val === 'Unknown') return null
                  return (
                    <div key={key} className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
                        {label}
                      </span>
                      <span className="text-[13px] font-medium line-clamp-2 break-words" style={{ color: 'var(--text)', textShadow: '0 1px 2px rgba(0,0,0,0.1)' }}>
                        {val}
                      </span>
                    </div>
                  )
                })}
              </div>

              {/* Filename */}
              <div className="mt-auto pt-6" style={{ borderTop: '1px solid var(--border)' }}>
                <p className="text-[11px] font-mono truncate px-3 py-2 rounded-lg bg-[var(--surface-3)] text-center" style={{ color: 'var(--text-muted)' }}>
                  {result?.filename}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
