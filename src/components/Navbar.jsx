import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Sun, Moon, SearchCode, BarChart2 } from 'lucide-react'
import { useTheme } from '../theme.jsx'

export default function Navbar({ title, back, actions }) {
  const navigate = useNavigate()
  const { theme, toggle } = useTheme()

  return (
    <motion.header 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="sticky top-0 z-40 w-full glass-panel"
      style={{ borderBottom: '1px solid var(--border)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
        
        {/* Left: logo or back */}
        {back ? (
          <motion.button
            whileHover={{ x: -2 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl transition-all duration-300 hover:bg-[var(--surface-2)]"
            style={{ color: 'var(--text-muted)' }}
          >
            <ArrowLeft size={20} />
          </motion.button>
        ) : (
          <motion.div
            whileHover={{ rotate: 15, scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 cursor-pointer shadow-md"
            style={{ background: 'linear-gradient(135deg, var(--accent-1), var(--accent-2))' }}
            onClick={() => navigate('/')}
          >
            <SearchCode size={20} color="white" strokeWidth={2.5} />
          </motion.div>
        )}

        {/* Title */}
        <div className="flex-1 min-w-0 font-display">
          {title ?? (
            <span className="font-bold text-xl tracking-tight text-gradient">Lens</span>
          )}
        </div>

        {/* Actions slot */}
        <div className="flex items-center gap-3">
          {actions}

          <div className="h-6 w-px bg-[var(--border)] mx-1" />

          {/* Benchmarks navigation portal */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate('/benchmarks')}
            className="p-2.5 rounded-xl transition-colors duration-300 bg-[var(--surface-2)] outline-none hover:text-white"
            style={{ color: 'var(--text-muted)', border: '1px solid var(--border)' }}
            title="Model Benchmarks"
          >
            <BarChart2 size={18} />
          </motion.button>

          {/* Theme toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggle}
            className="p-2.5 rounded-xl transition-colors duration-300 bg-[var(--surface-2)] outline-none focus:ring-2 focus:ring-[var(--accent-glow)]"
            style={{ color: 'var(--text-muted)', border: '1px solid var(--border)' }}
            title={theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
          >
            <motion.div
              initial={false}
              animate={{ rotate: theme === 'dark' ? 180 : 0 }}
              transition={{ duration: 0.4, type: 'spring' }}
            >
              {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
            </motion.div>
          </motion.button>
        </div>
      </div>
    </motion.header>
  )
}
