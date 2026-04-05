
import React, { Component, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart2, Zap, Database, Cpu, Search, Activity, ImageIcon, Clock, Target, Info } from 'lucide-react';
import Navbar from '../components/Navbar';
import { RetrievalBarGraph, ClassificationRadar, DonutGauge, CaptioningRadar } from '../components/GraphVisualizations';
import { getAnalytics } from '../services/api';

// ─── Fade-up animation variants ──────────────────────────────────────────────
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
});

// ─── Stat card ────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, delay }) {
  return (
    <motion.div
      {...fadeUp(delay)}
      className="glass-panel rounded-2xl p-6 flex flex-col gap-3 shadow-float"
      style={{ border: '1px solid var(--border)' }}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-widest font-semibold" style={{ color: 'var(--text-muted)' }}>{label}</span>
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, var(--accent-1)22, var(--accent-2)22)', border: '1px solid var(--border)' }}
        >
          <Icon size={18} style={{ color: 'var(--accent-1)' }} />
        </div>
      </div>
      <div>
        <span className="text-4xl font-bold font-display text-gradient">{value}</span>
        {sub && <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{sub}</p>}
      </div>
    </motion.div>
  );
}

// ─── Section wrapper ──────────────────────────────────────────────────────────
function Section({ icon: Icon, title, subtitle, children, delay }) {
  return (
    <motion.div {...fadeUp(delay)} className="glass-panel rounded-2xl p-6 shadow-float" style={{ border: '1px solid var(--border)' }}>
      <div className="flex items-start gap-3 mb-1">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
          style={{ background: 'linear-gradient(135deg, var(--accent-1), var(--accent-2))' }}
        >
          <Icon size={16} color="white" strokeWidth={2.5} />
        </div>
        <div>
          <h2 className="font-display font-bold text-lg" style={{ color: 'var(--text)' }}>{title}</h2>
          {subtitle && <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{subtitle}</p>}
        </div>
      </div>
      <div
        className="h-px w-full my-4"
        style={{ background: 'linear-gradient(90deg, var(--accent-1)44, transparent)' }}
      />
      {children}
    </motion.div>
  );
}

// ─── Skeleton loader ──────────────────────────────────────────────────────────
function Skeleton({ h = 'h-48' }) {
  return (
    <div className={`${h} rounded-2xl animate-pulse`} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }} />
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center py-24 gap-4"
    >
      <div
        className="w-20 h-20 rounded-2xl flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, var(--accent-1)22, var(--accent-2)22)', border: '1px solid var(--border)' }}
      >
        <Activity size={36} style={{ color: 'var(--accent-1)' }} />
      </div>
      <div className="text-center">
        <p className="font-display font-semibold text-xl" style={{ color: 'var(--text)' }}>No metrics yet</p>
        <p className="text-sm mt-1 max-w-xs" style={{ color: 'var(--text-muted)' }}>
          Process a collection and run a few searches — metrics will appear here automatically.
        </p>
      </div>
    </motion.div>
  );
}

// ─── Error boundary ───────────────────────────────────────────────────────────
class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(e) { return { error: e }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 40, color: 'var(--text-muted)' }}>
          <p style={{ fontWeight: 'bold', color: 'red' }}>BenchmarksPage crashed:</p>
          <pre style={{ fontSize: 12, marginTop: 8 }}>{this.state.error.message}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

// ─── Main page ────────────────────────────────────────────────────────────────
function BenchmarksPageInner() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getAnalytics()
      .then(setData)
      .catch(() => setError('Failed to load analytics.'))
      .finally(() => setLoading(false));
  }, []);

  const hasSearchData = data && data.search?.total_queries > 0;
  const hasIngestionData = data && data.ingestion?.total_ingestions > 0;
  const hasSystemData = data && data.system?.total_images > 0;

  // ─── Transform helpers ─────────────────────────────────────────────────────
  const search = data?.search ?? {};
  const ingestion = data?.ingestion ?? {};
  const system = data?.system ?? {};
  const metaCoverage = data?.metadata_coverage ?? {};

  const scoreDistData = (() => {
    const dist = search.score_distribution ?? {};
    const total = Object.values(dist).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(dist).map(([name, count]) => ({
      name,
      score: Math.round((count / total) * 100),
    }));
  })();

  const coverageData = [
    { key: 'camera', label: 'Camera' },
    { key: 'lens', label: 'Lens' },
    { key: 'location', label: 'GPS' },
    { key: 'iso', label: 'ISO' },
    { key: 'aperture', label: 'Aperture' },
    { key: 'focal_length', label: 'Focal Length' },
  ].map(({ key, label }) => ({ name: label, score: metaCoverage[key] ?? 0 }));

  const avgCoverage = coverageData.length
    ? Math.round(coverageData.reduce((a, b) => a + b.score, 0) / coverageData.length)
    : 0;

  const modelPerfData = [
    { name: 'SigLIP Embed', score: Math.min(ingestion.avg_siglip_ms_per_image ?? 0, 150) },
    { name: 'Florence Caption', score: Math.min(ingestion.avg_florence_ms_per_image ?? 0, 150) },
    { name: 'Throughput ×10', score: Math.min((ingestion.avg_throughput_img_per_sec ?? 0) * 10, 150) },
  ];

  const systemRadarData = [
    {
      name: 'Processed %',
      score: system.total_collections
        ? Math.round((system.processed_collections / system.total_collections) * 100)
        : 0,
    },
    { name: 'Metadata', score: avgCoverage },
    { name: 'Precision', score: search.precision_at_threshold ?? 0 },
    { name: 'Filter Usage', score: search.filter_usage_rate ?? 0 },
    { name: 'Query Volume', score: Math.min(search.total_queries ?? 0, 100) },
  ];

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Navbar title={
        <span className="font-display font-bold text-xl tracking-tight text-gradient">
          Analytics & Benchmarks
        </span>
      } back />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
            {[...Array(4)].map((_, i) => <Skeleton key={i} h="h-36" />)}
          </div>
        )}

        {error && (
          <div className="glass-panel rounded-2xl p-6 text-center" style={{ border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
            {error}
          </div>
        )}

        {!loading && !error && !hasSystemData && !hasSearchData && !hasIngestionData && <EmptyState />}

        {!loading && !error && data && (hasSystemData || hasSearchData || hasIngestionData) && (
          <>
            {/* ── Hero Stat Cards ── */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
              <StatCard icon={ImageIcon}  label="Total Images"  value={(system.total_images ?? 0).toLocaleString()} sub={`across ${system.total_collections ?? 0} collections`} delay={0} />
              <StatCard icon={Search} label="Total Queries" value={search.total_queries ?? 0} sub={hasSearchData ? `~${search.avg_results_per_query} results/query` : 'Run a search to populate'} delay={0.07} />
              <StatCard icon={Clock}  label="Avg Latency"   value={hasSearchData ? `${search.avg_latency_ms} ms` : '—'} sub="per search query" delay={0.14} />
              <StatCard icon={Target} label="Precision@1.85" value={hasSearchData ? `${search.precision_at_threshold}%` : '—'} sub="results within distance 1.85" delay={0.21} />
            </div>

            {/* ── Score Distribution + System Radar ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <Section
                icon={BarChart2}
                title="Retrieval Score Distribution"
                subtitle="Distance buckets across all search results — lower distance = more relevant"
                delay={0.28}
              >
                {hasSearchData ? (
                  <>
                    <RetrievalBarGraph data={scoreDistData} />
                    <div className="flex items-center justify-between mt-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                      <span>Filter usage: <strong style={{ color: 'var(--accent-1)' }}>{search.filter_usage_rate ?? 0}%</strong> of queries</span>
                      <span>Semantic threshold: <strong style={{ color: 'var(--accent-2)' }}>≤ 1.0</strong></span>
                    </div>
                  </>
                ) : (
                  <p className="text-sm py-8 text-center" style={{ color: 'var(--text-muted)' }}>Run searches to see score distribution</p>
                )}
              </Section>

              <Section
                icon={Activity}
                title="System Health Radar"
                subtitle="Multi-axis view of pipeline completeness and search quality"
                delay={0.35}
              >
                <ClassificationRadar data={systemRadarData} />
              </Section>
            </div>

            {/* ── Model Performance + Metadata Coverage ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <Section
                icon={Cpu}
                title="Model Performance"
                subtitle="Average inference time per image (ms) — lower is faster"
                delay={0.42}
              >
                {hasIngestionData ? (
                  <>
                    <CaptioningRadar data={modelPerfData} />
                    <div className="grid grid-cols-3 gap-3 mt-4">
                      {[
                        { label: 'SigLIP', value: `${ingestion.avg_siglip_ms_per_image ?? 0} ms`, sub: 'per image' },
                        { label: 'Florence-2', value: `${ingestion.avg_florence_ms_per_image ?? 0} ms`, sub: 'per image' },
                        { label: 'Throughput', value: `${ingestion.avg_throughput_img_per_sec ?? 0}`, sub: 'img / sec' },
                      ].map(({ label, value, sub }) => (
                        <div key={label} className="rounded-xl p-3 text-center" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                          <p className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>{label}</p>
                          <p className="font-bold font-mono text-lg text-gradient">{value}</p>
                          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{sub}</p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-sm py-8 text-center" style={{ color: 'var(--text-muted)' }}>Process a collection to see model timing</p>
                )}
              </Section>

              <Section
                icon={Database}
                title="Metadata Coverage"
                subtitle="% of indexed images with each EXIF field present"
                delay={0.49}
              >
                {hasSystemData ? (
                  <div className="grid grid-cols-3 gap-2">
                    {coverageData.map((item) => (
                      <DonutGauge key={item.name} data={[item]} />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm py-8 text-center" style={{ color: 'var(--text-muted)' }}>No indexed images yet</p>
                )}
              </Section>
            </div>

            {/* ── Summary footer ── */}
            <motion.div {...fadeUp(0.56)} className="glass-panel rounded-2xl px-6 py-4 flex flex-wrap items-center gap-6" style={{ border: '1px solid var(--border)' }}>
              <Zap size={18} style={{ color: 'var(--accent-1)' }} className="shrink-0" />
              <div className="flex flex-wrap gap-8 text-sm">
                <span style={{ color: 'var(--text-muted)' }}>
                  Ingestion runs: <strong style={{ color: 'var(--text)' }}>{ingestion.total_ingestions ?? 0}</strong>
                </span>
                <span style={{ color: 'var(--text-muted)' }}>
                  Processed collections: <strong style={{ color: 'var(--text)' }}>{system.processed_collections ?? 0} / {system.total_collections ?? 0}</strong>
                </span>
                <span style={{ color: 'var(--text-muted)' }}>
                  Avg metadata coverage: <strong style={{ color: 'var(--accent-1)' }}>{avgCoverage}%</strong>
                </span>
                {hasSearchData && (
                  <span style={{ color: 'var(--text-muted)' }}>
                    Precision@1.85: <strong style={{ color: 'var(--accent-2)' }}>{search.precision_at_threshold ?? 0}%</strong> of results deemed relevant
                  </span>
                )}
              </div>
            </motion.div>
          </>
        )}
        {/* ── Metrics Guide ── */}
        {!loading && !error && (
          <motion.div {...fadeUp(0.62)} className="mt-6">
            <div className="flex items-center gap-2 mb-3">
              <Info size={15} style={{ color: 'var(--text-muted)' }} />
              <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>Metrics Guide</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { term: 'Precision@1.85', def: '% of returned results with cosine distance ≤ 1.85. Results above this are loosely related; below it are considered semantically relevant for cross-modal SigLIP search.', direction: 'higher' },
                { term: 'Avg Latency', def: 'Mean time in milliseconds from query submission to results delivery, including embedding + vector search.', direction: 'lower' },
                { term: 'Score Distribution', def: 'Histogram of cosine distances across all queries. Lower buckets (0–0.8) = tight semantic matches. Higher buckets = loose relevance.', direction: 'lower-bucket' },
                { term: 'Filter Usage Rate', def: '% of queries where the system auto-detected keywords (camera model, lens, ISO etc.) and applied structured Qdrant filters.', direction: 'higher' },
                { term: 'SigLIP ms/image', def: 'Average GPU time to encode one image into a 768-dimensional vector. Runs in batches of 16 with async prefetch.', direction: 'lower' },
                { term: 'Florence-2 ms/image', def: 'Average GPU time for Florence-2-large to generate a detailed caption per image. The slowest step in the ingestion pipeline.', direction: 'lower' },
                { term: 'Metadata Coverage', def: '% of indexed images that contain each EXIF field. Affects filter search quality — higher coverage = more precise keyword filtering.', direction: 'higher' },
              ].map(({ term, def, direction }) => {
                const isHigher = direction === 'higher';
                const isLower = direction === 'lower';
                const badge = isHigher
                  ? { label: '↑ Higher is better', color: '#4ade80' }
                  : isLower
                  ? { label: '↓ Lower is better', color: '#f87171' }
                  : { label: '← Left is better', color: '#60a5fa' };
                return (
                  <div key={term} className="rounded-xl px-4 py-3" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="font-mono text-xs font-bold" style={{ color: 'var(--accent-1)' }}>{term}</p>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0"
                        style={{ background: badge.color + '22', color: badge.color }}>
                        {badge.label}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{def}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
}

export default function BenchmarksPage() {
  return (
    <ErrorBoundary>
      <BenchmarksPageInner />
    </ErrorBoundary>
  );
}
