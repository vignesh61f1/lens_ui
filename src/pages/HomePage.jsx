import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Plus, Layers, BarChart2, GitCompare } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import CollectionCard from '../components/CollectionCard'
import CreateAlbumModal from '../features/CreateAlbumModal'

import { fetchCollections, deleteCollection } from '../services/api'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

export default function HomePage() {
  const navigate = useNavigate()
  const [collections, setCollections] = useState([])
  const [loading, setLoading] = useState(true)

  const loadCollections = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchCollections();
      setCollections(data);
    } catch (err) {
      console.error('Failed to load collections', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCollections()
  }, [loadCollections])

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this album?")) return;
    try {
      await deleteCollection(id);
      setCollections(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      console.error('Failed to delete collection', err);
      alert("Failed to delete collection");
    }
  };

  const [showCreate, setShowCreate] = useState(false);

  const createBtn = (
    <div className="flex items-center gap-2">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => navigate('/benchmarks')}
        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-[14px] text-[13px] font-bold tracking-wide"
        style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
      >
        <BarChart2 size={15} strokeWidth={2.5} /> BENCHMARKS
      </motion.button>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => navigate('/compare')}
        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-[14px] text-[13px] font-bold tracking-wide"
        style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
      >
        <GitCompare size={15} strokeWidth={2.5} /> COMPARE
      </motion.button>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowCreate(true)}
        className="btn-gradient flex items-center justify-center gap-2 px-5 py-2.5 rounded-[14px] text-[13px] font-bold tracking-wide"
      >
        <Plus size={16} strokeWidth={2.5} /> NEW ALBUM
      </motion.button>
    </div>
  );

  return (
    <div className="app-bg pb-20 min-h-screen">
      <Navbar actions={createBtn} title={<span className="font-bold text-xl tracking-tight text-gradient font-display">Lens - Image AI</span>} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-16 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, ease: "easeOut" }}>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight font-display text-gradient pb-2">
              Your Library
            </h1>
            <p className="text-sm md:text-base font-medium mt-1" style={{ color: 'var(--text-muted)' }}>
              {collections.length} {collections.length === 1 ? 'collection' : 'collections'} ready for semantic search
            </p>
          </motion.div>
        </div>

        {loading ? (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-[20px] aspect-[4/3] bg-[var(--surface-3)] animate-pulse" />
            ))}
          </motion.div>
        ) : collections.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col items-center justify-center py-32 px-4 gap-6 text-center"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-[var(--accent-1)] to-[var(--accent-2)] blur-2xl opacity-20 rounded-full animate-pulse" />
              <div className="w-28 h-28 rounded-[32px] flex items-center justify-center relative glass-panel mb-4 shadow-2xl" style={{ border: '1px solid var(--border-highlight)' }}>
                <Layers size={48} className="text-gradient" strokeWidth={1.5} />
              </div>
            </div>
            <div className="max-w-sm">
              <h2 className="text-2xl font-bold font-display mb-2" style={{ color: 'var(--text)' }}>No albums yet</h2>
              <p className="text-[15px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                Create your first album, upload an image directory, and experience blazing fast AI-powered natural language search.
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0 10px 25px -5px var(--accent-glow)" }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowCreate(true)}
              className="btn-gradient mt-6 px-8 py-4 rounded-[18px] text-[15px] font-bold tracking-wide flex items-center gap-3 uppercase"
            >
              <Plus size={20} strokeWidth={2.5} /> Let's Start
            </motion.button>
          </motion.div>
        ) : (
          <motion.div 
            key={`collections-grid-${collections.length}`}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {collections.map(c => (
              <CollectionCard key={c.id} collection={c} onDelete={handleDelete} />
            ))}
          </motion.div>
        )}
      </main>

      <CreateAlbumModal 
        show={showCreate} 
        onClose={() => setShowCreate(false)} 
        onSuccess={loadCollections}
      />
    </div>
  );
}
