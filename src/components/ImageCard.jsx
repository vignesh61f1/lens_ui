import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Image as ImageIcon, Check } from 'lucide-react'
import { setCollectionThumbnail } from '../services/api'
import Modal from './Modal'

const FIELDS = [
  ['camera','Camera'],['lens','Lens'],['focal_length','Focal Length'],
  ['aperture','Aperture'],['shutter_speed','Shutter'],['iso','ISO'],
  ['flash','Flash'],['orientation','Orientation'],['resolution','Resolution'],
  ['timestamp','Date'],['location','Location'],
]

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: "spring", stiffness: 350, damping: 25 }
  }
}

export default function ImageCard({ result, collectionId, isThumbnail, onThumbnailChange }) {
  const [hovered, setHovered] = useState(false)
  const [open, setOpen] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const cardRef = useRef(null)

  const handleSetThumbnail = async (e) => {
    e.stopPropagation()
    if (isThumbnail || isUpdating) return
    setIsUpdating(true)
    try {
      await setCollectionThumbnail(collectionId, result.filename)
      if (onThumbnailChange) onThumbnailChange(result.filename)
    } catch (err) {
      alert("Failed to set thumbnail")
    } finally {
      setIsUpdating(false)
    }
  }

  const src = result._imgSrc
    ?? (collectionId
      ? `/collections/${collectionId}/img/${encodeURIComponent(result.filename)}`
      : `/images/${encodeURIComponent(result.filename)}`)

  return (
    <>
      <motion.div
        ref={cardRef}
        variants={cardVariants}
        className="group relative flex-grow h-[200px] sm:h-[240px] md:h-[280px] rounded-2xl overflow-hidden glass-card cursor-pointer block"
        style={{ flexGrow: 1.33, flexBasis: `320px` }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => setOpen(true)}
      >
        <img
          src={src}
          alt={result.caption}
          loading="lazy"
          onLoad={(e) => {
            const w = e.target.naturalWidth;
            const h = e.target.naturalHeight;
            if (w && h && cardRef.current) {
               const calculatedAspect = w / h;
               cardRef.current.style.flexGrow = calculatedAspect;
               cardRef.current.style.flexBasis = `${calculatedAspect * 240}px`;
            }
          }}
          className="w-full h-full object-cover block transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />

          <AnimatePresence>
            {hovered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0 flex flex-col justify-between p-3"
                style={{
                  background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)',
                }}
              >
                <div className="flex justify-end">
                   <motion.button
                     whileHover={{ scale: 1.1 }}
                     whileTap={{ scale: 0.9 }}
                     onClick={handleSetThumbnail}
                     className={`p-2 rounded-xl backdrop-blur-md border transition-all ${
                       isThumbnail 
                       ? 'bg-[var(--accent-1)] border-[var(--accent-1)] text-white' 
                       : 'bg-black/40 border-white/10 text-white/70 hover:text-white hover:border-white/30'
                     }`}
                     title={isThumbnail ? "Current Thumbnail" : "Set as Collection Thumbnail"}
                   >
                     {isThumbnail ? <Check size={16} strokeWidth={3} /> : <ImageIcon size={16} />}
                   </motion.button>
                </div>

                <div>
                  {result.caption && (
                    <p className="text-[13px] font-medium text-white/95 leading-relaxed line-clamp-3" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
                      {result.caption}
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        {result._distance != null && (
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg backdrop-blur-md bg-black/40 border border-white/10 shadow-lg">
            <p className="text-[11px] font-bold font-mono tracking-wider text-gradient">
              {result._distance.toFixed(3)} <span className="text-white/60 font-medium">Dist</span>
            </p>
          </div>
        )}
      </motion.div>

      <Modal open={open} onClose={() => setOpen(false)} result={result} src={src} fields={FIELDS} />
    </>
  )
}
