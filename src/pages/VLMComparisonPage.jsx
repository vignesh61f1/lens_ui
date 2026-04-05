import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, ScatterChart, Scatter, ZAxis, Legend
} from 'recharts';
import { Search, FileText, Zap, CheckCircle, ArrowRight, Info } from 'lucide-react';
import Navbar from '../components/Navbar';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] },
});

// ─── Data ─────────────────────────────────────────────────────────────────────

const RETRIEVAL_COCO = [
  { model: 'CLIP ViT-B/16',    r1: 30, r5: 53, r10: 64, current: false, note: 'Classic baseline' },
  { model: 'SigLIP ViT-B/16',  r1: 36, r5: 60, r10: 72, current: true,  note: 'Current model ✦' },
  { model: 'SigLIP2 ViT-B/16', r1: 39, r5: 63, r10: 75, current: false, note: 'Direct upgrade' },
  { model: 'SigLIP SO400M',    r1: 51, r5: 75, r10: 83, current: false, note: 'Larger SigLIP' },
];

const RETRIEVAL_FLICKR = [
  { model: 'CLIP ViT-B/16',    r1: 58, current: false },
  { model: 'SigLIP ViT-B/16',  r1: 66, current: true  },
  { model: 'SigLIP2 ViT-B/16', r1: 70, current: false },
  { model: 'SigLIP SO400M',    r1: 80, current: false },
];

const CAPTIONING = [
  { model: 'Florence-2-base',    cider: 128, speed: 1.5, params: '230M', current: false, note: 'Lightweight variant' },
  { model: 'Florence-2-large',   cider: 136, speed: 3.0, params: '770M', current: true,  note: 'Current model ✦' },
  { model: 'Florence-2-large-ft',cider: 140, speed: 3.0, params: '770M', current: false, note: 'Fine-tuned on COCO' },
  { model: 'Qwen2.5-VL-3B',     cider: 148, speed: 8.0, params: '3B',   current: false, note: 'SOTA competitor' },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const CURRENT_COLOR = 'var(--accent-1)';
const OTHER_COLOR   = 'var(--surface-3)';
const ACCENT2_COLOR = 'var(--accent-2)';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-panel rounded-xl p-3 text-xs shadow-float" style={{ border: '1px solid var(--border)', minWidth: 140 }}>
      <p className="font-semibold mb-1" style={{ color: 'var(--text)' }}>{label}</p>
      {payload.map((e, i) => (
        <p key={i} style={{ color: e.color ?? 'var(--accent-1)' }}>
          {e.name}: <strong>{e.value}</strong>
        </p>
      ))}
    </div>
  );
};

// ─── Section wrapper ──────────────────────────────────────────────────────────

function Section({ icon: Icon, title, subtitle, children, delay }) {
  return (
    <motion.div {...fadeUp(delay)} className="glass-panel rounded-2xl p-6 shadow-float" style={{ border: '1px solid var(--border)' }}>
      <div className="flex items-start gap-3 mb-1">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
          style={{ background: 'linear-gradient(135deg, var(--accent-1), var(--accent-2))' }}>
          <Icon size={16} color="white" strokeWidth={2.5} />
        </div>
        <div>
          <h2 className="font-display font-bold text-lg" style={{ color: 'var(--text)' }}>{title}</h2>
          {subtitle && <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{subtitle}</p>}
        </div>
      </div>
      <div className="h-px w-full my-4" style={{ background: 'linear-gradient(90deg, var(--accent-1)44, transparent)' }} />
      {children}
    </motion.div>
  );
}

// ─── Definition chip ─────────────────────────────────────────────────────────

function DefChip({ term, def }) {
  return (
    <div className="rounded-xl px-4 py-3 flex gap-3 items-start" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
      <Info size={14} className="shrink-0 mt-0.5" style={{ color: 'var(--accent-1)' }} />
      <div>
        <span className="font-mono text-xs font-bold" style={{ color: 'var(--accent-1)' }}>{term}</span>
        <span className="text-xs ml-2" style={{ color: 'var(--text-muted)' }}>{def}</span>
      </div>
    </div>
  );
}

// ─── Model badge row ─────────────────────────────────────────────────────────

function ModelLegend({ data }) {
  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {data.map(d => (
        <span key={d.model} className="text-xs px-3 py-1 rounded-full font-medium"
          style={{
            background: d.current ? 'linear-gradient(135deg, var(--accent-1)33, var(--accent-2)33)' : 'var(--surface-2)',
            border: `1px solid ${d.current ? 'var(--accent-1)' : 'var(--border)'}`,
            color: d.current ? 'var(--accent-1)' : 'var(--text-muted)',
          }}>
          {d.model}{d.current ? ' ✦' : ''}
        </span>
      ))}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function VLMComparisonPage() {
  const [activeTab, setActiveTab] = useState('retrieval');

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Navbar title={
        <span className="font-display font-bold text-xl tracking-tight text-gradient">Model Comparison</span>
      } back />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">

        {/* Tab switcher */}
        <motion.div {...fadeUp(0)} className="flex gap-2 mb-8 p-1 rounded-2xl w-fit" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
          {[
            { id: 'retrieval', label: 'Retrieval Model', icon: Search },
            { id: 'captioning', label: 'Captioning Model', icon: FileText },
          ].map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
              style={{
                background: activeTab === id ? 'linear-gradient(135deg, var(--accent-1), var(--accent-2))' : 'transparent',
                color: activeTab === id ? 'white' : 'var(--text-muted)',
              }}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </motion.div>

        {/* ══ RETRIEVAL TAB ══ */}
        {activeTab === 'retrieval' && (
          <div className="flex flex-col gap-6">

            {/* Metric definitions */}
            <motion.div {...fadeUp(0.05)} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <DefChip term="R@1" def="% of queries where the correct image is the #1 result" />
              <DefChip term="R@5" def="% of queries where correct image appears in top 5" />
              <DefChip term="R@10" def="% of queries where correct image appears in top 10" />
            </motion.div>

            {/* COCO chart */}
            <Section icon={Search} title="COCO Text→Image Retrieval (Zero-Shot)"
              subtitle="Standard benchmark — 5,000 image-caption pairs, query with text, find correct image"
              delay={0.1}>
              <ModelLegend data={RETRIEVAL_COCO} />
              <div className="h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={RETRIEVAL_COCO} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff11" vertical={false} />
                    <XAxis dataKey="model" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: '#ffffff06' }} />
                    <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
                    <Bar dataKey="r1" name="R@1" radius={[4, 4, 0, 0]} maxBarSize={28}>
                      {RETRIEVAL_COCO.map((d, i) => (
                        <Cell key={i} fill={d.current ? CURRENT_COLOR : OTHER_COLOR} />
                      ))}
                    </Bar>
                    <Bar dataKey="r5" name="R@5" radius={[4, 4, 0, 0]} maxBarSize={28}>
                      {RETRIEVAL_COCO.map((d, i) => (
                        <Cell key={i} fill={d.current ? ACCENT2_COLOR : '#334155'} />
                      ))}
                    </Bar>
                    <Bar dataKey="r10" name="R@10" radius={[4, 4, 0, 0]} maxBarSize={28}>
                      {RETRIEVAL_COCO.map((d, i) => (
                        <Cell key={i} fill={d.current ? '#a78bfa' : '#1e293b'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Model detail rows */}
              <div className="mt-4 flex flex-col gap-2">
                {RETRIEVAL_COCO.map(d => (
                  <div key={d.model} className="flex items-center justify-between rounded-xl px-4 py-3 text-sm"
                    style={{
                      background: d.current ? 'linear-gradient(135deg, var(--accent-1)11, var(--accent-2)11)' : 'var(--surface-2)',
                      border: `1px solid ${d.current ? 'var(--accent-1)55' : 'var(--border)'}`,
                    }}>
                    <div className="flex items-center gap-2">
                      {d.current && <CheckCircle size={14} style={{ color: 'var(--accent-1)' }} />}
                      <span className="font-medium" style={{ color: d.current ? 'var(--accent-1)' : 'var(--text)' }}>{d.model}</span>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{d.note}</span>
                    </div>
                    <div className="flex gap-4 font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                      <span>R@1 <strong style={{ color: 'var(--text)' }}>{d.r1}</strong></span>
                      <span>R@5 <strong style={{ color: 'var(--text)' }}>{d.r5}</strong></span>
                      <span>R@10 <strong style={{ color: 'var(--text)' }}>{d.r10}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            {/* Flickr30K chart */}
            <Section icon={Search} title="Flickr30K Text→Image Retrieval (Zero-Shot)"
              subtitle="31,000 images from Flickr — diverse everyday scenes, widely used as secondary benchmark"
              delay={0.18}>
              <ModelLegend data={RETRIEVAL_FLICKR} />
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={RETRIEVAL_FLICKR} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff11" vertical={false} />
                    <XAxis dataKey="model" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: '#ffffff06' }} />
                    <Bar dataKey="r1" name="R@1" radius={[6, 6, 0, 0]} maxBarSize={48}>
                      {RETRIEVAL_FLICKR.map((d, i) => (
                        <Cell key={i} fill={d.current ? CURRENT_COLOR : OTHER_COLOR} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Section>

            {/* Why SigLIP */}
            <motion.div {...fadeUp(0.26)} className="glass-panel rounded-2xl p-6 shadow-float" style={{ border: '1px solid var(--accent-1)33' }}>
              <div className="flex items-center gap-2 mb-3">
                <Zap size={16} style={{ color: 'var(--accent-1)' }} />
                <span className="font-bold text-sm" style={{ color: 'var(--accent-1)' }}>Why SigLIP over CLIP?</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                <div><strong style={{ color: 'var(--text)' }}>Sigmoid loss</strong><br />No global batch normalization — works well at any batch size, not just 32K+</div>
                <div><strong style={{ color: 'var(--text)' }}>Hard negatives</strong><br />Pairwise binary training produces tighter embedding clusters → better retrieval</div>
                <div><strong style={{ color: 'var(--text)' }}>+6-8% R@1</strong><br />SigLIP ViT-B/16 consistently outperforms CLIP ViT-B/16 at the same parameter count</div>
              </div>
            </motion.div>
          </div>
        )}

        {/* ══ CAPTIONING TAB ══ */}
        {activeTab === 'captioning' && (
          <div className="flex flex-col gap-6">

            {/* Metric definitions */}
            <motion.div {...fadeUp(0.05)} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <DefChip term="CIDEr" def="Consensus-based Image Description Evaluation — measures caption quality vs human references (higher = better)" />
              <DefChip term="sec/image" def="Average GPU inference time per image during ingestion — directly affects indexing speed" />
            </motion.div>

            {/* CIDEr chart */}
            <Section icon={FileText} title="CIDEr Score — Caption Quality (COCO Benchmark)"
              subtitle="Measures how well generated captions match human-written descriptions. Evaluated on COCO validation set."
              delay={0.1}>
              <ModelLegend data={CAPTIONING} />
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={CAPTIONING} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff11" vertical={false} />
                    <XAxis dataKey="model" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[90, 155]} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: '#ffffff06' }} />
                    <Bar dataKey="cider" name="CIDEr" radius={[6, 6, 0, 0]} maxBarSize={52}>
                      {CAPTIONING.map((d, i) => (
                        <Cell key={i} fill={d.current ? CURRENT_COLOR : OTHER_COLOR} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Model detail rows */}
              <div className="mt-4 flex flex-col gap-2">
                {CAPTIONING.map(d => (
                  <div key={d.model} className="flex items-center justify-between rounded-xl px-4 py-3 text-sm"
                    style={{
                      background: d.current ? 'linear-gradient(135deg, var(--accent-1)11, var(--accent-2)11)' : 'var(--surface-2)',
                      border: `1px solid ${d.current ? 'var(--accent-1)55' : 'var(--border)'}`,
                    }}>
                    <div className="flex items-center gap-2">
                      {d.current && <CheckCircle size={14} style={{ color: 'var(--accent-1)' }} />}
                      <span className="font-medium" style={{ color: d.current ? 'var(--accent-1)' : 'var(--text)' }}>{d.model}</span>
                      <span className="text-xs px-2 py-0.5 rounded-md" style={{ background: 'var(--surface-3)', color: 'var(--text-muted)' }}>{d.params}</span>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{d.note}</span>
                    </div>
                    <div className="flex gap-4 font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                      <span>CIDEr <strong style={{ color: 'var(--text)' }}>{d.cider}</strong></span>
                      <span>Speed <strong style={{ color: 'var(--text)' }}>{d.speed}s/img</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            {/* Speed chart */}
            <Section icon={Zap} title="Inference Speed — Seconds per Image (GPU)"
              subtitle="Lower is faster. Speed directly determines how long it takes to index a collection."
              delay={0.18}>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[...CAPTIONING].sort((a, b) => a.speed - b.speed)}
                    layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff11" horizontal={false} />
                    <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false}
                      tickFormatter={v => `${v}s`} />
                    <YAxis type="category" dataKey="model" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={140} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: '#ffffff06' }} />
                    <Bar dataKey="speed" name="sec/image" radius={[0, 6, 6, 0]} maxBarSize={24}>
                      {[...CAPTIONING].sort((a, b) => a.speed - b.speed).map((d, i) => (
                        <Cell key={i} fill={d.current ? CURRENT_COLOR : OTHER_COLOR} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Section>

            {/* Why Florence-2 */}
            <motion.div {...fadeUp(0.26)} className="glass-panel rounded-2xl p-6 shadow-float" style={{ border: '1px solid var(--accent-1)33' }}>
              <div className="flex items-center gap-2 mb-3">
                <Zap size={16} style={{ color: 'var(--accent-1)' }} />
                <span className="font-bold text-sm" style={{ color: 'var(--accent-1)' }}>Why Florence-2-large?</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                <div><strong style={{ color: 'var(--text)' }}>Speed-quality balance</strong><br />CIDEr 136 at 3s/img — only 8% below SOTA Qwen at 2.7× the speed</div>
                <div><strong style={{ color: 'var(--text)' }}>Task tokens</strong><br />Supports &lt;CAPTION&gt;, &lt;DETAILED_CAPTION&gt;, &lt;MORE_DETAILED_CAPTION&gt; — controllable detail</div>
                <div><strong style={{ color: 'var(--text)' }}>770M params / 2-3 GB VRAM</strong><br />Fits alongside SigLIP on a single consumer GPU without memory pressure</div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
