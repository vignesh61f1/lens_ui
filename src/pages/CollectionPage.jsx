import { useState, useRef, useMemo, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, X, CheckCircle, AlertCircle, ImagePlus, RefreshCw, LayoutDashboard } from 'lucide-react'

import Navbar from '../components/Navbar'
import PhotosGrid from '../components/PhotosGrid'
import SkeletonGrid from '../components/SkeletonGrid'

import FloatingSearchHub from '../features/FloatingSearchHub'
import ProgressWidget from '../features/ProgressWidget'
import DuplicateReviewPanel from '../features/DuplicateReviewPanel'

import { getCollection, getCollectionImages, processCollection, getCollectionStatus, uploadToCollection, searchCollection } from '../services/api'


const pageVariants = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
  exit: { opacity: 0, y: -15, transition: { duration: 0.2 } }
}

export default function CollectionPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [collection, setCollection] = useState(null);
  const [images, setImages] = useState([]);
  const [processed, setProcessed] = useState(false);
  const [loadingImages, setLoadingImages] = useState(true);
  const [reviewingDuplicates, setReviewingDuplicates] = useState(false);
  const [duplicateMode, setDuplicateMode] = useState('files'); // 'files' = pre-processing, 'indexed' = post-processing

  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(null);

  const [uploading, setUploading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);

  const loadCollectionData = useCallback(async () => {
    setLoadingImages(true)
    try {
      const collData = await getCollection(id)
      setCollection(collData)
      
      const imgData = await getCollectionImages(id)
      setImages(imgData.images)
      setProcessed(imgData.processed)
    } catch (err) {
      console.error('Failed to load collection data:', err)
      if (err.response?.status === 404 && navigate) navigate('/')
    } finally {
      setLoadingImages(false)
    }
  }, [id, navigate])

  useEffect(() => {
    loadCollectionData();
  }, [loadCollectionData]);

  useEffect(() => {
    if (!processing) return;
    const iv = setInterval(async () => {
      try {
        const d = await getCollectionStatus(id);
        setProgress(d);
        if (d.status === 'done' || d.status === 'error') {
          setProcessing(false);
          clearInterval(iv);
          if (d.status === 'done') {
            loadCollectionData();
          }
        }
      } catch (err) {
        setProgress({ status: 'error', percent: 0, message: 'Status poll failed' });
        setProcessing(false);
        clearInterval(iv);
      }
    }, 1000);
    return () => clearInterval(iv);
  }, [processing, id, loadCollectionData]);

  const handleProcess = async (force = false) => {
    setProcessing(true)
    setProgress({ status: 'running', percent: 0, message: 'Starting process...' })
    try {
      await processCollection(id, force)
    } catch (err) {
      setProgress({ status: 'error', percent: 0, message: `Server error: ${err.message}` })
      setProcessing(false)
    }
  }

  const handleProcessWithDupCheck = () => {
    if (images.length > 1) {
      setDuplicateMode('files')
      setReviewingDuplicates(true)
    } else {
      handleProcess(false)
    }
  }

  const handleUploadImages = async (files) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadPct(0);
    try {
      const CHUNK = 20;
      let done = 0;
      for (let i = 0; i < files.length; i += CHUNK) {
        const fd = new FormData();
        const chunkFiles = Array.from(files).slice(i, i + CHUNK);
        chunkFiles.forEach(f => fd.append('files', f));
        
        await uploadToCollection(id, fd);
        
        done += chunkFiles.length;
        setUploadPct(Math.round((done / files.length) * 100));
      }
      loadCollectionData();
    } catch (err) {
      alert("Upload failed. Check console.");
      console.error(err);
    } finally {
      setUploading(false);
      setUploadPct(0);
    }
  };

  const [query, setQuery] = useState('');
  const [maxDistance, setMaxDistance] = useState(1.95);
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState(null);
  const [searchMeta, setSearchMeta] = useState(null);
  const [searchError, setSearchError] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setSearchError(null);
    setResults(null);
    try {
      const data = await searchCollection(id, query, 50, maxDistance);
      setResults(data.results);
      setSearchMeta({ count: data.count, query: data.query });
    } catch (err) {
      setSearchError(err.response?.data?.detail || err.message);
    } finally { 
      setSearching(false);
    }
  };

  const clearSearch = () => { 
    setQuery('');
    setResults(null);
    setSearchMeta(null);
    setSearchError(null);
  };


  const [sortMode, setSortMode] = useState('A-Z')

  const sortedImages = useMemo(() => {
    return [...images].sort((a, b) => {
      if (sortMode === 'A-Z') return a.filename.localeCompare(b.filename);
      if (sortMode === 'Z-A') return b.filename.localeCompare(a.filename);
      if (sortMode === 'Newest') return (b.timestamp ? new Date(b.timestamp).getTime() : 0) - (a.timestamp ? new Date(a.timestamp).getTime() : 0);
      if (sortMode === 'Oldest') return (a.timestamp ? new Date(a.timestamp).getTime() : 0) - (b.timestamp ? new Date(b.timestamp).getTime() : 0);
      return 0;
    });
  }, [images, sortMode]);

  const fileRef = useRef(null)

  const handleAddImagesClick = (e) => {
    const files = e.target.files;
    handleUploadImages(files);
    e.target.value = '';
  };

  // Upload button UI
  const uploadBtn = (
    <>
      <input
        ref={fileRef}
        type="file" multiple
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleAddImagesClick}
      />
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => fileRef.current?.click()}
        disabled={uploading}
        title="Add images"
        className="flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-bold tracking-wide disabled:opacity-50 glass-card transition-all"
        style={{ color: 'var(--text)', border: '1px solid var(--border)' }}
      >
        {uploading ? (
          <span className="font-mono text-gradient">{uploadPct}%</span>
        ) : (
          <><ImagePlus size={16} className="text-[var(--accent-1)]" /> Add</>
        )}
      </motion.button>
    </>
  )

  const navAction = processing ? (
    <div className="flex items-center gap-3">
      {uploadBtn}
      <ProgressWidget progress={progress} />
    </div>
  ) : progress?.status === 'error' ? (
    <div className="flex items-center gap-3 animate-pulse">
      {uploadBtn}
      <ProgressWidget progress={progress} />
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => handleProcess(false)}
        className="btn-gradient flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-bold uppercase tracking-wider"
      >
        <Play size={14} fill="currentColor" /> Retry
      </motion.button>
    </div>
  ) : processed ? (
    <div className="flex items-center gap-3">
      {uploadBtn}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => handleProcess(true)}
        title="Re-index all images"
        className="flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-bold tracking-wide transition-colors glass-card"
        style={{ color: 'var(--text-muted)' }}
      >
        <RefreshCw size={14} /> Rebuild
      </motion.button>
      <div className="badge-success flex items-center gap-2 text-[12px] uppercase tracking-wider px-4 py-2 rounded-xl font-bold shadow-sm">
        <CheckCircle size={14} /> Indexed
      </div>
    </div>
  ) : (
    <div className="flex items-center gap-3">
      {uploadBtn}
      {images.length > 1 && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => { setDuplicateMode('files'); setReviewingDuplicates(true); }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-bold tracking-wide transition-colors glass-card"
          style={{ color: 'var(--text-muted)', border: '1px solid var(--border)' }}
        >
          <CheckCircle size={14} className="text-[var(--accent-2)]" /> Scan Duplicates
        </motion.button>
      )}
      <motion.button
        whileHover={{ scale: 1.05, boxShadow: '0 8px 16px var(--accent-glow)' }}
        whileTap={{ scale: 0.95 }}
        onClick={() => handleProcess(false)}
        className="btn-gradient flex items-center gap-2 px-5 py-2.5 rounded-[14px] text-[13px] font-bold tracking-wide uppercase"
      >
        <Play size={16} fill="currentColor" /> Process Images
      </motion.button>
    </div>
  );

  if (reviewingDuplicates) {
    return (
      <DuplicateReviewPanel 
        collectionId={id}
        mode={duplicateMode}
        onClose={() => {
          setReviewingDuplicates(false)
          // If this was pre-processing mode, proceed to process after closing
          if (duplicateMode === 'files') {
            loadCollectionData()
            handleProcess(false)
          }
        }} 
        onResolved={() => loadCollectionData()} 
      />
    )
  }

  return (
    <div className="app-bg pb-44 min-h-screen flex flex-col">
      <Navbar
        back
        title={
          <span className="text-xl font-bold font-display truncate text-gradient">
            {collection?.name ?? 'Loading...'}
          </span>
        }
        actions={navAction}
      />

      <AnimatePresence>
        {processing && progress?.message && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden glass-panel rounded-none border-t-0 border-l-0 border-r-0 border-b border-[var(--border)]"
          >
            <p className="text-center text-[12px] font-bold uppercase tracking-widest py-3" style={{ color: 'var(--accent-text)' }}>
              {progress.message}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.main 
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8"
      >
        <div className="flex items-center gap-4 mb-8">
          {searchMeta && (
            <div className="flex flex-col">
              <span className="text-[12px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>Results</span>
              <p className="text-sm font-medium mt-1">
                Found <span className="text-[var(--accent-1)] font-bold">{searchMeta.count}</span> matches for <span className="text-gradient font-bold ml-1">"{searchMeta.query}"</span>
              </p>
            </div>
          )}
          
          {(results !== null || searching) && (
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={clearSearch} 
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest ml-auto transition-colors glass-card" 
              style={{ color: 'var(--text-muted)' }}
            >
              <X size={14} /> Clear
            </motion.button>
          )}

          {results === null && !searching && (
            <>
              <div className="flex flex-col">
                <span className="text-[12px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>Overview</span>
                <p className="text-sm font-medium mt-1 text-[var(--text)]">
                  {images.length} Image{images.length !== 1 ? 's' : ''}
                </p>
              </div>
              
              {images.length > 0 && (
                <div className="ml-auto flex items-center gap-4">
                  {processed === true && images.length > 1 && (
                    <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => { setDuplicateMode('indexed'); setReviewingDuplicates(true); }}
                      className="px-4 py-2 rounded-xl text-[12px] font-bold uppercase tracking-widest text-[#FFF] hover:opacity-90 shadow-sm transition-all flex items-center gap-2"
                      style={{ backgroundColor: 'var(--accent-2)' }}
                    >
                      <CheckCircle size={14} /> Scan Duplicates
                    </motion.button>
                  )}
                  <select 
                    value={sortMode}
                    onChange={e => setSortMode(e.target.value)}
                    className="bg-[var(--surface-3)] text-[12px] font-bold uppercase tracking-widest text-[var(--text)] px-4 py-2 rounded-xl border border-[var(--border)] outline-none cursor-pointer transition-colors hover:bg-[var(--surface-2)]"
                  >
                    <option value="A-Z">Name (A ➔ Z)</option>
                    <option value="Z-A">Name (Z ➔ A)</option>
                    {processed && <option value="Newest">Date (Newest)</option>}
                    {processed && <option value="Oldest">Date (Oldest)</option>}
                  </select>
                </div>
              )}
            </>
          )}
        </div>

        <AnimatePresence>
          {(loadingImages || searching) ? (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <SkeletonGrid count={8} />
            </motion.div>
          ) : searchError ? (
            <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center py-32 text-center">
              <AlertCircle size={48} className="text-[var(--red)] mb-4" strokeWidth={1.5} />
              <p className="text-lg font-bold font-display" style={{ color: 'var(--text)' }}>Search Failed</p>
              <p className="text-sm mt-2 max-w-sm" style={{ color: 'var(--red)' }}>{searchError}</p>
            </motion.div>
          ) : results !== null && results.length === 0 ? (
            <motion.div key="empty-search" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center py-32 text-center">
              <LayoutDashboard size={48} className="text-[var(--text-muted)] mb-4" strokeWidth={1.5} />
              <p className="text-xl font-bold font-display" style={{ color: 'var(--text)' }}>No Matches Found</p>
              <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>Try lowering strictness or rephrasing your search query.</p>
            </motion.div>
          ) : results !== null && results.length > 0 ? (
            <PhotosGrid
              key="search-results"
              results={results.map(r => ({ ...r, _imgSrc: `/collections/${id}/img/${encodeURIComponent(r.filename)}` }))}
              collectionId={id}
              currentThumbnail={collection?.thumbnail_file}
              onThumbnailChange={(newThumb) => {
                setCollection(curr => ({ ...curr, thumbnail_file: newThumb }))
              }}
            />
          ) : (
            processed ? (
              <PhotosGrid
                key="all-images"
                results={sortedImages.map(r => ({ ...r, _imgSrc: `/collections/${id}/img/${encodeURIComponent(r.filename)}` }))}
                collectionId={id}
                currentThumbnail={collection?.thumbnail_file}
                onThumbnailChange={(newThumb) => {
                  setCollection(curr => ({ ...curr, thumbnail_file: newThumb }))
                }}
              />
            ) : images.length > 0 ? (
              <PhotosGrid
                key="raw-images"
                results={sortedImages.map(img => ({ filename: img.filename, _imgSrc: `/collections/${id}/img/${encodeURIComponent(img.filename)}` }))}
                collectionId={id}
                currentThumbnail={collection?.thumbnail_file}
                onThumbnailChange={(newThumb) => {
                  setCollection(curr => ({ ...curr, thumbnail_file: newThumb }))
                }}
              />
            ) : (
              <motion.div key="empty-collection" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center py-32 text-center">
                <ImagePlus size={48} className="text-[var(--text-muted)] mb-4" strokeWidth={1.5} />
                <p className="text-xl font-bold font-display text-gradient">Album is Empty</p>
                <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>Use the Add button in the navigation bar to upload images.</p>
              </motion.div>
            )
          )}
        </AnimatePresence>
      </motion.main>



      <FloatingSearchHub 
        query={query} 
        setQuery={setQuery}
        maxDistance={maxDistance} 
        setMaxDistance={setMaxDistance}
        searching={searching} 
        handleSearch={handleSearch}
        clearSearch={clearSearch} 
        processed={processed}
      />
    </div>
  );
}
