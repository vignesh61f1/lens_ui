import { motion } from 'framer-motion'

export default function ProgressWidget({ progress }) {
  if (!progress) return null

  return (
    <div className="flex flex-col gap-1.5 px-4 py-2.5 rounded-xl min-w-[180px] glass-panel transition-all" style={{
      border: `1px solid ${progress.status === 'error' ? 'rgba(225,29,72,0.4)' : 'var(--border)'}`,
    }}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-bold uppercase tracking-widest truncate max-w-[160px]" style={{ color: progress.status === 'error' ? 'var(--red)' : 'var(--text-2)' }}>
          {progress.message || 'Processing...'}
        </span>
        {progress.status !== 'error' && (
          <span className="text-[11px] font-mono font-bold shrink-0 text-gradient">
            {progress.percent ?? 0}%
          </span>
        )}
      </div>
      {progress.status !== 'error' && (
        <div className="h-1.5 rounded-full overflow-hidden p-[1px]" style={{ background: 'var(--surface-3)' }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: 'linear-gradient(90deg, var(--accent-1), var(--accent-2))' }}
            animate={{ width: `${progress.percent ?? 0}%` }}
            transition={{ ease: "easeOut" }}
          />
        </div>
      )}
    </div>
  )
}
