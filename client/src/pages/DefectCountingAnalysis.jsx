import { useState, useEffect, useMemo } from 'react';
import {
  Plus, Search, Upload, Trash2, FileText, Crosshair, GitCompare, Layers
} from 'lucide-react';
import {
  ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis,
  Tooltip as RechartsTooltip, CartesianGrid, BarChart, Bar
} from 'recharts';
import {
  getDefectSessions, createDefectSession, addDefectRecord,
  deleteDefectRecord, generateDefectReport
} from '../services/api';

const IMAGING_MODES = [
  { value: 'DARK_FIELD', label: 'Dark-Field' },
  { value: 'BRIGHT_FIELD', label: 'Bright-Field' },
  { value: 'UV', label: 'UV Luminescence' },
  { value: 'FLUORESCENCE', label: 'Fluorescence' },
  { value: 'CROSS_POLARIZED', label: 'Cross-Polarized' },
];

const DEFECT_TYPES = [
  'ETCH_PIT', 'DISLOCATION', 'INCLUSION', 'CRACK', 'STACKING_FAULT', 'TWIN', 'SURFACE_SCRATCH'
];

export default function DefectCountingAnalysis() {
  const [sessions, setSessions] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [activeTab, setActiveTab] = useState('ANALYZE'); // ANALYZE, SPATIAL, COMPARE
  const [searchQuery, setSearchQuery] = useState('');
  const [modeFilter, setModeFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);

  const [sessionForm, setSessionForm] = useState({
    stoneId: '',
    seedId: '',
    batchId: '',
    reactorId: 'PL1-SEC1-CVD01',
    imagingMode: 'DARK_FIELD',
    imageName: '',
    imageDataUrl: '',
    fovWidthMm: '10',
    fovHeightMm: '10',
    sampleAreaCm2: '1.0',
    growthRateUmHr: '12.5',
    totalGrowthHours: '40',
    inspectorName: 'Lead Engineer',
    notes: '',
  });

  const [defectForm, setDefectForm] = useState({
    defectType: 'ETCH_PIT',
    sizeUm: '18',
    posXMm: '5.0',
    posYMm: '5.0',
    depthUm: '62.5',
    severity: 'MEDIUM',
    notes: '',
  });

  const showNotice = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const list = await getDefectSessions();
        setSessions(list);
        if (list.length > 0) setSelectedId(list[0].id);
      } catch (err) {
        setError(err.message || 'Failed to load defect analysis sessions');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      const matchMode = modeFilter === 'ALL' || s.imagingMode === modeFilter;
      const q = searchQuery.toLowerCase();
      const matchSearch = !q ||
        s.stoneId.toLowerCase().includes(q) ||
        (s.seedId || '').toLowerCase().includes(q) ||
        s.batchId.toLowerCase().includes(q) ||
        s.reactorId.toLowerCase().includes(q);
      return matchMode && matchSearch;
    });
  }, [sessions, modeFilter, searchQuery]);

  const selectedSession = useMemo(
    () => sessions.find((s) => s.id === selectedId) || null,
    [sessions, selectedId]
  );

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setSessionForm((prev) => ({
        ...prev,
        imageName: file.name,
        imageDataUrl: typeof reader.result === 'string' ? reader.result : '',
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const created = await createDefectSession(sessionForm);
      setSessions((prev) => [created, ...prev]);
      setSelectedId(created.id);
      setShowNewModal(false);
      showNotice(`Session created for ${created.stoneId}`);
    } catch (err) {
      setError(err.message || 'Failed to create session');
    }
  };

  const handleAddDefect = async (e) => {
    e.preventDefault();
    if (!selectedSession) return;
    setError('');
    try {
      const updated = await addDefectRecord(selectedSession.id, defectForm);
      setSessions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      showNotice(`Defect recorded (${defectForm.defectType})`);
    } catch (err) {
      setError(err.message || 'Failed to add defect');
    }
  };

  const handleDeleteDefect = async (defectId) => {
    if (!selectedSession) return;
    try {
      const updated = await deleteDefectRecord(selectedSession.id, defectId);
      setSessions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      showNotice('Defect removed & EPD recalculated');
    } catch (err) {
      setError(err.message || 'Failed to delete defect');
    }
  };

  const handleGenerateReport = async () => {
    if (!selectedSession) return;
    try {
      const res = await generateDefectReport(selectedSession.id);
      showNotice(`Quality Report saved: ${res.report.title}`);
    } catch (err) {
      setError(err.message || 'Failed to generate report');
    }
  };

  const handleCanvasClick = (e) => {
    if (!selectedSession) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const xMm = (relX * selectedSession.fovWidthMm).toFixed(2);
    const yMm = (relY * selectedSession.fovHeightMm).toFixed(2);
    setDefectForm((prev) => ({ ...prev, posXMm: xMm, posYMm: yMm }));
  };

  const batchComparisonData = useMemo(() => {
    const map = {};
    sessions.forEach((s) => {
      if (!map[s.batchId]) {
        map[s.batchId] = { batchId: s.batchId, sessions: 0, totalDefects: 0, epdSum: 0 };
      }
      map[s.batchId].sessions += 1;
      map[s.batchId].totalDefects += s.totalDefects;
      map[s.batchId].epdSum += s.epdPitsPerCm2;
    });
    return Object.values(map).map((b) => ({
      batchId: b.batchId,
      avgEpd: parseFloat((b.epdSum / b.sessions).toFixed(1)),
      totalDefects: b.totalDefects,
      stones: b.sessions,
    }));
  }, [sessions]);

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 border-b border-[var(--cvd-border)] pb-3 sm:pb-4">
        <div>
          <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-[var(--cvd-muted)]">
            Post-Growth Microscopy & Metrology
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--cvd-charcoal)] mt-0.5 sm:mt-1">
            Defect Counting & Analysis
          </h1>
          <p className="text-xs sm:text-sm text-[var(--cvd-muted)] mt-0.5">
            Upload microscope imagery, map defects, calculate EPD (pits/cm²), estimate formation time, and generate quality reports.
          </p>
        </div>

        <div className="flex items-center gap-2" />
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-xs underline cursor-pointer">Dismiss</button>
        </div>
      )}
      {toast && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          {toast}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--cvd-border)] pb-2">
        {[
          { id: 'ANALYZE', label: 'Microscopy & Counting', icon: Crosshair },
          { id: 'SPATIAL', label: 'Spatial & Depth Analysis', icon: Layers },
          { id: 'COMPARE', label: 'Batch Comparison', icon: GitCompare },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[var(--cvd-gold)] text-white'
                : 'bg-[var(--cvd-surface)] text-[var(--cvd-charcoal)] border border-[var(--cvd-border)] hover:bg-[var(--cvd-ivory)]'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'COMPARE' ? (
        <div className="bg-[var(--cvd-surface)] border border-[var(--cvd-border)] rounded-xl p-6 space-y-6">
          <h2 className="text-lg font-semibold text-[var(--cvd-charcoal)]">Batch-Level EPD & Defect Comparison</h2>
          {batchComparisonData.length === 0 ? (
            <p className="text-sm text-[var(--cvd-muted)]">No sessions recorded yet.</p>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={batchComparisonData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="batchId" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <RechartsTooltip />
                  <Bar dataKey="avgEpd" name="Avg EPD (pits/cm²)" fill="#B8935A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Session List */}
          <div className="lg:col-span-4 bg-[var(--cvd-surface)] border border-[var(--cvd-border)] rounded-xl p-4 space-y-3 h-fit">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[var(--cvd-muted)] absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search Stone, Seed, Batch..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm"
                />
              </div>
              <select
                value={modeFilter}
                onChange={(e) => setModeFilter(e.target.value)}
                className="px-2 py-2 border border-[var(--cvd-border)] rounded-lg text-xs bg-[var(--cvd-surface)]"
              >
                <option value="ALL">All Modes</option>
                {IMAGING_MODES.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="text-sm text-[var(--cvd-muted)] py-8 text-center">Loading sessions...</div>
            ) : filteredSessions.length === 0 ? (
              <div className="text-sm text-[var(--cvd-muted)] py-8 text-center">No analysis sessions yet.</div>
            ) : (
              <div className="space-y-2 max-h-[260px] lg:max-h-[600px] overflow-y-auto pr-1">
                {filteredSessions.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => setSelectedId(s.id)}
                    className={`p-3 rounded-lg border cursor-pointer ${
                      selectedId === s.id ? 'border-[var(--cvd-gold)] bg-[var(--cvd-ivory)]' : 'border-[var(--cvd-border)] bg-[var(--cvd-surface)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold text-sm text-[var(--cvd-charcoal)]">{s.stoneId}</span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--cvd-ivory)] text-[var(--cvd-charcoal)]">
                        Grade {s.qualityGrade}
                      </span>
                    </div>
                    <div className="text-xs text-[var(--cvd-muted)] mt-1">
                      Batch {s.batchId} • {s.reactorId} • {s.epdPitsPerCm2} pits/cm²
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right: Active Session */}
          <div className="lg:col-span-8 space-y-6">
            {!selectedSession ? (
              <div className="bg-[var(--cvd-surface)] border border-[var(--cvd-border)] rounded-xl p-12 text-center text-[var(--cvd-muted)]">
                Select or create an analysis session to begin defect counting.
              </div>
            ) : activeTab === 'SPATIAL' ? (
              <div className="bg-[var(--cvd-surface)] border border-[var(--cvd-border)] rounded-xl p-6 space-y-6">
                <h2 className="text-lg font-semibold text-[var(--cvd-charcoal)]">
                  Spatial Distribution & Depth vs. Formation Time — {selectedSession.stoneId}
                </h2>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" dataKey="posXMm" name="X (mm)" domain={[0, selectedSession.fovWidthMm]} />
                      <YAxis type="number" dataKey="posYMm" name="Y (mm)" domain={[0, selectedSession.fovHeightMm]} />
                      <ZAxis type="number" dataKey="sizeUm" range={[40, 300]} name="Size (µm)" />
                      <RechartsTooltip cursor={{ strokeDasharray: '3 3' }} />
                      <Scatter name="Defects" data={selectedSession.defects} fill="#B8935A" />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : (
              <>
                {/* Metrics Strip */}
                <div className="bg-[var(--cvd-surface)] border border-[var(--cvd-border)] rounded-xl p-5 grid grid-cols-2 sm:grid-cols-5 gap-4">
                  <div>
                    <div className="text-xs text-[var(--cvd-muted)]">Stone / Seed</div>
                    <div className="font-mono font-bold text-[var(--cvd-charcoal)] text-sm">{selectedSession.stoneId}</div>
                    <div className="text-[11px] font-mono text-[var(--cvd-muted)]">{selectedSession.seedId || 'No Seed'}</div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--cvd-muted)]">Total Defects</div>
                    <div className="font-mono font-bold text-[var(--cvd-charcoal)]">{selectedSession.totalDefects}</div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--cvd-muted)]">EPD (pits/cm²)</div>
                    <div className="font-mono font-bold text-[var(--cvd-gold)]">{selectedSession.epdPitsPerCm2}</div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--cvd-muted)]">Area Fraction</div>
                    <div className="font-mono font-bold text-[var(--cvd-charcoal)]">{selectedSession.areaFractionPct}%</div>
                  </div>
                  <div className="flex items-center justify-end">
                    <button
                      onClick={handleGenerateReport}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--cvd-gold)] text-white text-xs font-medium hover:bg-[#1a3a5c] cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Save Report
                    </button>
                  </div>
                </div>

                {/* Interactive Microscope Canvas + Defect Entry */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-[var(--cvd-surface)] border border-[var(--cvd-border)] rounded-xl p-4 space-y-2">
                    <div className="text-xs font-medium text-[var(--cvd-charcoal)] flex justify-between">
                      <span>Microscope FOV ({selectedSession.fovWidthMm}×{selectedSession.fovHeightMm} mm)</span>
                    </div>
                    <div
                      className="relative w-full aspect-square bg-slate-900 rounded-lg overflow-hidden border border-[var(--cvd-border)]"
                    >
                      {selectedSession.imageDataUrl && (
                        <img
                          src={selectedSession.imageDataUrl}
                          alt="Microscope"
                          className="w-full h-full object-cover opacity-90"
                        />
                      )}
                      {selectedSession.defects.map((d) => (
                        <div
                          key={d.id}
                          title={`${d.defectType} (${d.sizeUm} µm)`}
                          style={{
                            left: `${(d.posXMm / selectedSession.fovWidthMm) * 100}%`,
                            top: `${(d.posYMm / selectedSession.fovHeightMm) * 100}%`,
                          }}
                          className="absolute w-3 h-3 -ml-1.5 -mt-1.5 rounded-full bg-amber-400 border border-white shadow"
                        />
                      ))}
                    </div>
                  </div>

                  <form onSubmit={handleAddDefect} className="bg-[var(--cvd-surface)] border border-[var(--cvd-border)] rounded-xl p-4 space-y-3">
                    <h3 className="text-sm font-semibold text-[var(--cvd-charcoal)]">Record Defect Measurement</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Type</label>
                        <select value={defectForm.defectType}
                          onChange={(e) => setDefectForm({ ...defectForm, defectType: e.target.value })}
                          className="w-full px-2.5 py-2 border border-[var(--cvd-border)] rounded-lg text-xs bg-[var(--cvd-surface)]">
                          {DEFECT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Size (µm)</label>
                        <input type="number" step="0.1" required value={defectForm.sizeUm}
                          onChange={(e) => setDefectForm({ ...defectForm, sizeUm: e.target.value })}
                          className="w-full px-2.5 py-2 border border-[var(--cvd-border)] rounded-lg text-xs" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Pos X (mm)</label>
                        <input type="number" step="0.01" required value={defectForm.posXMm}
                          onChange={(e) => setDefectForm({ ...defectForm, posXMm: e.target.value })}
                          className="w-full px-2.5 py-2 border border-[var(--cvd-border)] rounded-lg text-xs" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Pos Y (mm)</label>
                        <input type="number" step="0.01" required value={defectForm.posYMm}
                          onChange={(e) => setDefectForm({ ...defectForm, posYMm: e.target.value })}
                          className="w-full px-2.5 py-2 border border-[var(--cvd-border)] rounded-lg text-xs" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Depth (µm)</label>
                        <input type="number" step="0.1" required value={defectForm.depthUm}
                          onChange={(e) => setDefectForm({ ...defectForm, depthUm: e.target.value })}
                          className="w-full px-2.5 py-2 border border-[var(--cvd-border)] rounded-lg text-xs" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Severity</label>
                        <select value={defectForm.severity}
                          onChange={(e) => setDefectForm({ ...defectForm, severity: e.target.value })}
                          className="w-full px-2.5 py-2 border border-[var(--cvd-border)] rounded-lg text-xs bg-[var(--cvd-surface)]">
                          <option value="LOW">Low</option>
                          <option value="MEDIUM">Medium</option>
                          <option value="HIGH">High</option>
                          <option value="CRITICAL">Critical</option>
                        </select>
                      </div>
                    </div>
                    <button type="submit" className="w-full py-2 rounded-lg bg-[var(--cvd-gold)] text-white text-xs font-medium hover:bg-[#1a3a5c] cursor-pointer">
                      Add Defect & Recalculate EPD
                    </button>
                  </form>
                </div>

                {/* Defect Table */}
                <div className="bg-[var(--cvd-surface)] border border-[var(--cvd-border)] rounded-xl p-4 overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="border-b border-[var(--cvd-border)] text-[var(--cvd-muted)] uppercase">
                      <tr>
                        <th className="py-2 pr-3">Type</th>
                        <th className="py-2 pr-3">Size (µm)</th>
                        <th className="py-2 pr-3">Pos (mm)</th>
                        <th className="py-2 pr-3">Depth (µm)</th>
                        <th className="py-2 pr-3">Est. Formation</th>
                        <th className="py-2 pr-3">Severity</th>
                        <th className="py-2 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--cvd-border)] font-mono">
                      {selectedSession.defects.map((d) => (
                        <tr key={d.id}>
                          <td className="py-2 pr-3 font-sans font-medium">{d.defectType}</td>
                          <td className="py-2 pr-3">{d.sizeUm}</td>
                          <td className="py-2 pr-3">({d.posXMm}, {d.posYMm})</td>
                          <td className="py-2 pr-3">{d.depthUm}</td>
                          <td className="py-2 pr-3">{d.estimatedFormationTimeHr} hr</td>
                          <td className="py-2 pr-3">{d.severity}</td>
                          <td className="py-2 text-right">
                            <button onClick={() => handleDeleteDefect(d.id)} className="text-red-600 hover:text-red-800 cursor-pointer">
                              <Trash2 className="w-3.5 h-3.5 inline" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* New Session Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleCreateSession} className="bg-[var(--cvd-surface)] rounded-xl border border-[var(--cvd-border)] p-6 w-full max-w-lg space-y-4">
            <h2 className="text-lg font-semibold text-[var(--cvd-charcoal)]">New Defect Analysis Session</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Stone ID *</label>
                <input type="text" required placeholder="STONE-2026-101" value={sessionForm.stoneId}
                  onChange={(e) => setSessionForm({ ...sessionForm, stoneId: e.target.value })}
                  className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Seed ID</label>
                <input type="text" placeholder="SEED-2026-001" value={sessionForm.seedId}
                  onChange={(e) => setSessionForm({ ...sessionForm, seedId: e.target.value })}
                  className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Batch ID *</label>
                <input type="text" required placeholder="BATCH-A12" value={sessionForm.batchId}
                  onChange={(e) => setSessionForm({ ...sessionForm, batchId: e.target.value })}
                  className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Reactor ID *</label>
                <input type="text" required value={sessionForm.reactorId}
                  onChange={(e) => setSessionForm({ ...sessionForm, reactorId: e.target.value })}
                  className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Imaging Mode</label>
                <select value={sessionForm.imagingMode}
                  onChange={(e) => setSessionForm({ ...sessionForm, imagingMode: e.target.value })}
                  className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm bg-[var(--cvd-surface)]">
                  {IMAGING_MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Growth Rate (µm/hr)</label>
                <input type="number" step="0.1" value={sessionForm.growthRateUmHr}
                  onChange={(e) => setSessionForm({ ...sessionForm, growthRateUmHr: e.target.value })}
                  className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Microscope Image (Optional)</label>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="text-xs" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowNewModal(false)}
                className="px-4 py-2 rounded-lg border border-[var(--cvd-border)] text-sm text-[var(--cvd-charcoal)] cursor-pointer">
                Cancel
              </button>
              <button type="submit"
                className="px-4 py-2 rounded-lg bg-[var(--cvd-gold)] text-white text-sm font-medium hover:opacity-90 cursor-pointer">
                Create Session
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
