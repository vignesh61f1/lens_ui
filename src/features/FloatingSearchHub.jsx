import { motion, AnimatePresence } from 'framer-motion'
import { Search, X } from 'lucide-react'

export default function FloatingSearchHub({ query, setQuery, maxDistance, setMaxDistance, searching, handleSearch, clearSearch, processed }) {
  if (!processed) return null
  
  const pct = ((maxDistance - 1.0) / 1.2) * 100

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0, scale: 0.9 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 100, opacity: 0, scale: 0.9 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-full max-w-2xl px-4"
      >
        <form
          onSubmit={handleSearch}
          className="glass-panel rounded-[24px] p-5 relative overflow-hidden shadow-2xl border-[1px] border-[var(--border-highlight)]"
        >
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[var(--accent-1)] to-[var(--accent-2)]" />
          
          <div className="flex items-center gap-3">
            <Search size={22} className="text-[var(--accent-1)] shrink-0" strokeWidth={2.5} />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Describe what you are looking for..."
              className="flex-1 bg-transparent text-[16px] font-medium outline-none placeholder:text-[var(--text-muted)] text-[var(--text)]"
            />
            <AnimatePresence>
              {query && (
                <motion.button 
                  initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                  type="button" 
                  onClick={clearSearch} 
                  className="p-1 rounded-full hover:bg-[var(--surface-3)] text-[var(--text-muted)] transition-colors"
                >
                  <X size={16} />
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-4 mt-5 pt-4 border-t border-[var(--border)]">
            <div className="flex flex-col leading-tight shrink-0">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#8b5cf6]">Strictness</span>
              <span className="text-[13px] font-mono font-bold text-gradient mt-0.5">{maxDistance.toFixed(2)}</span>
            </div>
            
            <div className="relative flex-1 h-[20px] flex items-center shrink-0">
              <div className="absolute inset-x-0 h-1.5 rounded-full bg-[var(--surface-3)]" />
              <div className="absolute left-0 h-1.5 rounded-full bg-gradient-to-r from-[var(--accent-1)] to-[var(--accent-2)]" style={{ width: `${pct}%` }} />
              <input
                type="range" min="1.0" max="2.2" step="0.05"
                value={maxDistance}
                onChange={e => setMaxDistance(parseFloat(e.target.value))}
                className="absolute inset-x-0 w-full slider-thumb z-10"
              />
            </div>
            
            <motion.button
              type="submit"
              disabled={searching || !query.trim()}
              whileHover={{ scale: (searching || !query.trim()) ? 1 : 1.05 }}
              whileTap={{ scale: (searching || !query.trim()) ? 1 : 0.95 }}
              className="btn-gradient px-6 py-2.5 rounded-xl text-[13px] font-bold tracking-widest uppercase shrink-0 disabled:opacity-50 transition-all ml-2"
            >
              {searching ? 'Parsing...' : 'Search Engine'}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </AnimatePresence>
  )
}
