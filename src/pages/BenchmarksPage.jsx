import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Database, Zap, Cpu, Search, ChevronDown } from 'lucide-react';
import benchmarkData from '../data/benchmarks.json';
import Navbar from '../components/Navbar';
import { RetrievalBarGraph, ClassificationRadar, DonutGauge } from '../components/GraphVisualizations';

export default function BenchmarksPage() {
  const { datasets, global_metrics } = benchmarkData;
  const [activeDatasetId, setActiveDatasetId] = useState(datasets[0].id);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const activeData = useMemo(() => {
    return datasets.find(d => d.id === activeDatasetId);
  }, [activeDatasetId]);

  return (
    <>
      <Navbar title="Performance Showcase" back />
      <div className="app-bg min-h-screen pt-12 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <motion.h1 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3 text-gradient"
            >
              Performance Metrics
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-text-muted text-lg max-w-xl"
            >
              Zero-shot evaluations on public benchmark datasets to measure semantic retrieval boundaries and embedding efficacy.
            </motion.p>
          </div>

          {/* Dataset Dropdown */}
          <div className="relative z-20">
            <label className="block text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
              Select Dataset
            </label>
            <button 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="glass-panel w-full md:w-64 px-4 py-3 rounded-xl flex items-center justify-between hover:border-white/20 transition-all font-medium"
            >
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-accent-1" />
                {activeData.name}
              </div>
              <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full left-0 right-0 mt-2 glass-panel rounded-xl overflow-hidden shadow-float"
                >
                  {datasets.map((ds) => (
                    <button
                      key={ds.id}
                      onClick={() => {
                        setActiveDatasetId(ds.id);
                        setIsDropdownOpen(false);
                      }}
                      className={`w-full text-left px-4 py-3 text-sm transition-colors flex items-center gap-2
                        ${activeDatasetId === ds.id ? 'bg-[var(--surface-3)] text-[var(--text)]' : 'text-text-muted hover:bg-[var(--surface-2)] hover:text-[var(--text)]'}
                      `}
                    >
                      {activeDatasetId === ds.id && <div className="w-1.5 h-1.5 rounded-full bg-accent-1" />}
                      {ds.name}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Global Hardware Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          <StatCard icon={<Cpu />} label="Model Size" value={global_metrics.parameters} />
          <StatCard icon={<Zap />} label="Dimensions" value={global_metrics.embedding_dim} />
          <StatCard icon={<Activity />} label="Throughput" value={`${global_metrics.avg_throughput_img_sec}`} sub="img/sec" />
          <StatCard icon={<Search />} label="Retrieval Engine" value="FAISS HNSW" />
        </div>

        {/* Active Dataset Visualization Arena */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeDatasetId}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Primary Graph Panel */}
            <div className="lg:col-span-2 glass-card rounded-2xl p-6 md:p-8 flex flex-col">
              <div className="mb-6">
                <span className="badge-warning text-xs px-2 py-0.5 rounded-full uppercase tracking-widest mb-3 inline-block">
                  {activeData.type} Task
                </span>
                <h2 className="text-2xl font-bold title-season text-[var(--text)]">{activeData.name} Results</h2>
                <p className="text-sm text-text-muted mt-1">{activeData.description}</p>
              </div>
              
              <div className="flex-grow mt-2">
                 {activeData.type === 'retrieval' ? (
                   <RetrievalBarGraph data={activeData.metrics} />
                 ) : (
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <ClassificationRadar data={activeData.metrics} />
                       <div className="flex items-center justify-center">
                           <DonutGauge data={activeData.metrics} />
                       </div>
                   </div>
                 )}
              </div>
            </div>

            {/* Side Metric Panels */}
            <div className="space-y-6">
              <div className="glass-card rounded-2xl p-6 flex flex-col justify-center items-center text-center">
                <h3 className="text-sm text-text-muted font-medium mb-2">Evaluation Latency</h3>
                <div className="text-4xl font-mono font-bold text-[var(--text)]">
                  {activeData.highlights.latency_ms}<span className="text-xl text-text-muted ml-1">ms</span>
                </div>
                <p className="text-xs text-text-muted mt-2">Per sample embedding generation</p>
              </div>
              
              {activeData.type === 'retrieval' && (
                  <div className="glass-card rounded-2xl p-6 flex flex-col justify-center items-center text-center">
                    <h3 className="text-sm text-text-muted font-medium mb-2">Mean Reciprocal Rank (MRR)</h3>
                    <div className="text-4xl font-mono font-bold text-accent-1">
                      {activeData.highlights.mrr}
                    </div>
                    <p className="text-xs text-text-muted mt-2">Average positional accuracy</p>
                  </div>
              )}
            </div>
            
          </motion.div>
        </AnimatePresence>

      </div>
    </div>
    </>
  );
}

function StatCard({ icon, label, value, sub }) {
  return (
    <div className="glass-panel p-4 rounded-xl flex items-center gap-4">
      <div className="w-10 h-10 rounded-lg bg-surface-2 flex items-center justify-center text-text-muted">
        {icon}
      </div>
      <div>
        <p className="text-xs text-text-muted font-medium">{label}</p>
        <p className="text-lg font-bold font-mono tracking-tight text-[var(--text)]">
            {value} {sub && <span className="text-xs font-sans text-text-muted ml-0.5">{sub}</span>}
        </p>
      </div>
    </div>
  );
}
