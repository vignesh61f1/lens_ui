import { motion } from 'framer-motion';
import ImageCard from './ImageCard';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

export default function PhotosGrid({ results, collectionId, currentThumbnail, onThumbnailChange }) {
  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-wrap gap-3 w-full after:content-[''] after:grow-[999999999] after:min-w-[50%]"
    >
      {results.map((result) => (
        <ImageCard 
          key={result.id || result.filename} 
          result={result} 
          collectionId={collectionId} 
          isThumbnail={result.filename === currentThumbnail}
          onThumbnailChange={onThumbnailChange}
        />
      ))}
    </motion.div>
  );
}

