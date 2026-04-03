import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Images, CheckCircle, Clock, Trash2, Image as ImageIcon } from 'lucide-react'
import { generateCollectionPalette } from '../theme.jsx'

// Variants for staggered entrance
const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 24 }
  }
}

export default function CollectionCard({ collection, onDelete }) {
  const navigate = useNavigate()

  const date = new Date(collection.created_at + 'Z').toLocaleDateString(undefined, {
    year: 'numeric', month: 'long', day: 'numeric',
  })

  const palette = generateCollectionPalette(collection.id)

  return (
    <motion.div
      variants={cardVariants}
      whileHover={{ y: -6, scale: 1.02 }}
      whileTap={{ scale: 0.96 }}
      className="group relative rounded-[20px] overflow-visible cursor-pointer"
      onClick={() => navigate(`/collections/${collection.id}`)}
    >
      {/* Dynamic Aesthetic Glow mapped uniquely to album ID */}
      <div 
        className="absolute -inset-1 rounded-[24px] blur-xl opacity-0 group-hover:opacity-40 transition-opacity duration-700" 
        style={{ background: `linear-gradient(135deg, ${palette.from}, ${palette.to})` }}
      />
      
      <div className="relative glass-card rounded-[20px] overflow-hidden flex flex-col h-full w-full">
        {/* Full-bleed thumbnail — Sleek modern ratio */}
        <div className="aspect-[4/3] w-full overflow-hidden relative" style={{ background: 'var(--surface-3)' }}>
          {collection.thumbnail ? (
            <img
              src={collection.thumbnail}
              alt={collection.name}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 opacity-50">
              <ImageIcon size={36} className="text-[var(--text-muted)]" strokeWidth={1.5} />
            </div>
          )}

          {/* Delete button component floating */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={e => { e.stopPropagation(); onDelete(collection.id) }}
            className="absolute top-3 right-3 p-2 rounded-xl opacity-0 translate-y-[-10px] group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
            style={{ background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(8px)' }}
          >
            <Trash2 size={14} className="text-white hover:text-[var(--red)] transition-colors" />
          </motion.button>
        </div>

        {/* Info panel */}
        <div className="p-4 flex flex-col gap-1 relative z-10" style={{ background: 'var(--surface)' }}>
          <h3 
            className="text-[16px] font-bold tracking-tight truncate w-full font-display bg-clip-text text-transparent transition-all group-hover:brightness-125" 
            style={{ 
              backgroundImage: `linear-gradient(to right, ${palette.from}, ${palette.to})`,
              WebkitBackgroundClip: 'text'
            }}
          >
            {collection.name}
          </h3>
          
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              {collection.image_count} {collection.image_count === 1 ? 'image' : 'images'}
            </span>
            
            {collection.processed ? (
              <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--emerald)' }}>
                <CheckCircle size={12} strokeWidth={2.5} /> Indexed
              </span>
            ) : (
              <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--amber)' }}>
                <Clock size={12} strokeWidth={2.5} /> Pending
              </span>
            )}
          </div>
          
          <div className="mt-2 pt-2 border-t border-[var(--border)]">
            <p className="text-[10px] font-medium uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
              {date}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
