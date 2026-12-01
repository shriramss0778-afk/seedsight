import { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck, Plus, Search, Sliders, CheckCircle2, AlertTriangle,
  XCircle, FlaskConical, History, GitCompare, FileText, ArrowRight
} from 'lucide-react';
import {
  getSeeds, registerSeed, inspectSeed, approveSeedDecision,
  completeProbeRun, getSeedThresholds, updateSeedThresholds
} from '../services/api';

const STATUS_BADGE = {
  REGISTERED: 'bg-[var(--cvd-ivory)] text-[var(--cvd-charcoal)] border-[var(--cvd-border)]',
  INSPECTED: 'bg-blue-50 text-blue-800 border-blue-200',
  ACCEPTED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  PROBE_GROWTH: 'bg-amber-50 text-amber-800 border-amber-200',
  REJECTED: 'bg-red-50 text-red-800 border-red-200',
};

export default function SeedQualityManagement() {
  const [seeds, setSeeds] = useState([]);
  const [thresholds, setThresholds] = useState(null);
  const [selectedSeedId, setSelectedSeedId] = useState(null);
  const [activeTab, setActiveTab] = useState('INSPECT'); // INSPECT, PROBE, COMPARE, THRESHOLDS
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Registration form
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [regForm, setRegForm] = useState({
    seedCode: '', supplier: '', dimensionsMm: '10x10', thicknessMm: '0.5',
    orientation: '(100)', grade: 'TYPE_IIa', reactorId: 'PL1-SEC1-CVD01', batchId: '', notes: ''
  });

  // Inspection form
  const [inspForm, setInspForm] = useState({
    inspectionType: 'PRE_GROWTH',
    surfaceRoughnessNm: '0.8',
    scratchCount: '1',
    edgeChipUm: '12',
    strainBirefringence: '0.00025',
    strainPattern: 'UNIFORM',
    etchPitCount: '420',
    inspectedAreaCm2: '1.0',
    notes: '',
    actor: 'Lead Engineer',
  });

  // Decision form
  const [decisionForm, setDecisionForm] = useState({
    decision: 'ACCEPT',
    approvedBy: '',
    reactorId: 'PL1-SEC1-CVD01',
    batchId: '',
    targetThicknessUm: '150',
    growthRateUmHr: '12.5',
    notes: '',
  });

  // Compare selection
  const [compareIds, setCompareIds] = useState([]);

  const showNotice = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [seedList, thresh] = await Promise.all([getSeeds(), getSeedThresholds()]);
      setSeeds(seedList);
      setThresholds(thresh);
      if (seedList.length > 0 && !selectedSeedId) {
        setSelectedSeedId(seedList[0].id);
      }
    } catch (err) {
      setError(err.message || 'Failed to load seed quality data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredSeeds = useMemo(() => {
    return seeds.filter((s) => {
      const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
      const q = searchQuery.toLowerCase();
      const matchesSearch = !q ||
        s.seedCode.toLowerCase().includes(q) ||
        s.supplier.toLowerCase().includes(q) ||
        (s.batchId || '').toLowerCase().includes(q) ||
        (s.reactorId || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [seeds, statusFilter, searchQuery]);

  const selectedSeed = useMemo(
    () => seeds.find((s) => s.id === selectedSeedId) || null,
    [seeds, selectedSeedId]
  );

  const liveEpd = useMemo(() => {
    const pits = Number(inspForm.etchPitCount) || 0;
    const area = Number(inspForm.inspectedAreaCm2) || 1;
    return area > 0 ? (pits / area).toFixed(1) : '0.0';
  }, [inspForm.etchPitCount, inspForm.inspectedAreaCm2]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const created = await registerSeed(regForm);
      setSeeds((prev) => [created, ...prev]);
      setSelectedSeedId(created.id);
      setShowRegisterModal(false);
      setRegForm({
        seedCode: '', supplier: '', dimensionsMm: '10x10', thicknessMm: '0.5',
        orientation: '(100)', grade: 'TYPE_IIa', reactorId: 'PL1-SEC1-CVD01', batchId: '', notes: ''
      });
      showNotice(`Seed ${created.seedCode} registered`);
    } catch (err) {
      setError(err.message || 'Failed to register seed');
    }
  };

  const handleInspect = async (e) => {
    e.preventDefault();
    if (!selectedSeed) return;
    setError('');
    try {
      const res = await inspectSeed(selectedSeed.id, inspForm);
      setSeeds((prev) => prev.map((s) => (s.id === res.seed.id ? res.seed : s)));
      setDecisionForm((prev) => ({ ...prev, decision: res.inspection.recommendedDecision }));
      showNotice(`Inspection recorded: Score ${res.inspection.qualityScore}/100 (${res.inspection.recommendedDecision})`);
    } catch (err) {
      setError(err.message || 'Failed to record inspection');
    }
  };

  const handleApproveDecision = async (e) => {
    e.preventDefault();
    if (!selectedSeed) return;
    setError('');
    try {
      const updated = await approveSeedDecision(selectedSeed.id, decisionForm);
      setSeeds((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      showNotice(`Decision ${decisionForm.decision} approved by ${decisionForm.approvedBy}`);
    } catch (err) {
      setError(err.message || 'Failed to approve decision');
    }
  };

  const handleCompleteProbe = async (runId, postProbeResult) => {
    setError('');
    try {
      const updated = await completeProbeRun(runId, {
        actualThicknessUm: 148.5,
        postProbeResult,
        actor: 'Lead Engineer',
        notes: `Post-probe ${postProbeResult} verification completed`,
      });
      setSeeds((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      showNotice(`Probe growth marked ${postProbeResult}`);
    } catch (err) {
      setError(err.message || 'Failed to update probe run');
    }
  };

  const handleSaveThresholds = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const updated = await updateSeedThresholds(thresholds);
      setThresholds(updated);
      showNotice('Scientific thresholds updated');
    } catch (err) {
      setError(err.message || 'Failed to save thresholds');
    }
  };

  const toggleCompare = (id) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  const latestInspection = selectedSeed?.inspections?.[0] || null;

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 border-b border-[var(--cvd-border)] pb-3 sm:pb-4">
        <div>
          <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-[var(--cvd-muted)]">
            Pre-Growth Qualification & Engineering Gate
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--cvd-charcoal)] mt-0.5 sm:mt-1">
            Seed Quality Management
          </h1>
          <p className="text-xs sm:text-sm text-[var(--cvd-muted)] mt-0.5">
            Register diamond seeds, inspect surface/strain/EPD metrics, and issue engineer-approved Accept, Probe Growth, or Reject decisions.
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

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--cvd-border)] pb-2">
        {[
          { id: 'INSPECT', label: 'Inspection & Decision', icon: ShieldCheck },
          { id: 'PROBE', label: 'Probe Growth Tracking', icon: FlaskConical },
          { id: 'COMPARE', label: `Seed Comparison (${compareIds.length})`, icon: GitCompare },
          { id: 'THRESHOLDS', label: 'Configurable Thresholds', icon: Sliders },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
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

      {/* Main Content */}
      {activeTab === 'THRESHOLDS' && thresholds ? (
        <form onSubmit={handleSaveThresholds} className="bg-[var(--cvd-surface)] border border-[var(--cvd-border)] rounded-xl p-6 max-w-3xl space-y-4">
          <h2 className="text-lg font-semibold text-[var(--cvd-charcoal)]">Scientific Qualification Thresholds</h2>
          <p className="text-xs text-[var(--cvd-muted)]">
            Last updated by {thresholds.updatedBy} on {new Date(thresholds.updatedAt).toLocaleString()}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { key: 'maxSurfaceRoughnessNm', label: 'Max Surface Roughness (nm)', step: '0.1' },
              { key: 'maxScratchCount', label: 'Max Scratch Count', step: '1' },
              { key: 'maxEdgeChipUm', label: 'Max Edge Chip (µm)', step: '1' },
              { key: 'maxStrainBirefringence', label: 'Max Strain Birefringence (Δn)', step: '0.0001' },
              { key: 'maxEpdPitsPerCm2', label: 'Max EPD (pits/cm²)', step: '50' },
              { key: 'minQualityScoreAccept', label: 'Min Score for ACCEPT', step: '1' },
              { key: 'minQualityScoreProbe', label: 'Min Score for PROBE GROWTH', step: '1' },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">{field.label}</label>
                <input
                  type="number"
                  step={field.step}
                  value={thresholds[field.key]}
                  onChange={(e) => setThresholds({ ...thresholds, [field.key]: e.target.value })}
                  className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm"
                />
              </div>
            ))}
            <div>
              <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Updated By</label>
              <input
                type="text"
                value={thresholds.updatedBy}
                onChange={(e) => setThresholds({ ...thresholds, updatedBy: e.target.value })}
                className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm"
              />
            </div>
          </div>
          <button type="submit" className="px-4 py-2 rounded-lg bg-[var(--cvd-gold)] text-white text-sm font-medium hover:opacity-90 cursor-pointer">
            Save Thresholds
          </button>
        </form>
      ) : activeTab === 'COMPARE' ? (
        <div className="bg-[var(--cvd-surface)] border border-[var(--cvd-border)] rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[var(--cvd-charcoal)]">Side-by-Side Seed Comparison</h2>
          <p className="text-sm text-[var(--cvd-muted)]">Select up to 4 seeds from the registry list to compare their latest inspection metrics.</p>
          {compareIds.length === 0 ? (
            <div className="text-sm text-[var(--cvd-muted)] py-8 text-center">No seeds selected for comparison yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--cvd-border)] text-[var(--cvd-muted)] text-xs uppercase">
                    <th className="py-2 pr-4">Metric</th>
                    {compareIds.map((id) => {
                      const s = seeds.find((x) => x.id === id);
                      return <th key={id} className="py-2 px-4 text-[var(--cvd-charcoal)] font-semibold">{s?.seedCode}</th>;
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--cvd-border)]">
                  {[
                    { label: 'Supplier', fn: (s) => s.supplier },
                    { label: 'Status', fn: (s) => s.status },
                    { label: 'Quality Score', fn: (s) => s.inspections?.[0]?.qualityScore ?? '—' },
                    { label: 'EPD (pits/cm²)', fn: (s) => s.inspections?.[0]?.epdPitsPerCm2 ?? '—' },
                    { label: 'Roughness (nm)', fn: (s) => s.inspections?.[0]?.surfaceRoughnessNm ?? '—' },
                    { label: 'Birefringence (Δn)', fn: (s) => s.inspections?.[0]?.strainBirefringence ?? '—' },
                    { label: 'Approved By', fn: (s) => s.approvedBy || 'Pending' },
                  ].map((row) => (
                    <tr key={row.label}>
                      <td className="py-2.5 pr-4 font-medium text-[var(--cvd-charcoal)]">{row.label}</td>
                      {compareIds.map((id) => {
                        const s = seeds.find((x) => x.id === id);
                        return <td key={id} className="py-2.5 px-4 font-mono text-xs">{s ? row.fn(s) : '—'}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Seed Registry */}
          <div className="lg:col-span-4 bg-[var(--cvd-surface)] border border-[var(--cvd-border)] rounded-xl p-4 space-y-3 h-fit">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[var(--cvd-muted)] absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search Seed ID, supplier, batch..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-2 border border-[var(--cvd-border)] rounded-lg text-xs bg-[var(--cvd-surface)]"
              >
                <option value="ALL">All</option>
                <option value="REGISTERED">Registered</option>
                <option value="INSPECTED">Inspected</option>
                <option value="ACCEPTED">Accepted</option>
                <option value="PROBE_GROWTH">Probe</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>

            {loading ? (
              <div className="text-sm text-[var(--cvd-muted)] py-8 text-center">Loading seeds...</div>
            ) : filteredSeeds.length === 0 ? (
              <div className="text-sm text-[var(--cvd-muted)] py-8 text-center">No seeds found. Click "Register Seed" to add one.</div>
            ) : (
              <div className="space-y-2 max-h-[260px] lg:max-h-[600px] overflow-y-auto pr-1">
                {filteredSeeds.map((seed) => (
                  <div
                    key={seed.id}
                    onClick={() => setSelectedSeedId(seed.id)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedSeedId === seed.id
                        ? 'border-[var(--cvd-gold)] bg-[var(--cvd-ivory)] shadow-sm'
                        : 'border-[var(--cvd-border)] hover:border-[var(--cvd-border)] bg-[var(--cvd-surface)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-sm text-[var(--cvd-charcoal)]">{seed.seedCode}</span>
                      <span className={`text-[11px] font-mono px-2 py-0.5 rounded border ${STATUS_BADGE[seed.status] || 'bg-[var(--cvd-ivory)]'}`}>
                        {seed.status}
                      </span>
                    </div>
                    <div className="text-xs text-[var(--cvd-muted)] mt-1 flex items-center justify-between">
                      <span>{seed.supplier} • {seed.dimensionsMm} mm</span>
                      <label className="inline-flex items-center gap-1 text-[11px] text-[var(--cvd-muted)]" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={compareIds.includes(seed.id)}
                          onChange={() => toggleCompare(seed.id)}
                        />
                        Compare
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right: Active Seed Workspace */}
          <div className="lg:col-span-8 space-y-6">
            {!selectedSeed ? (
              <div className="bg-[var(--cvd-surface)] border border-[var(--cvd-border)] rounded-xl p-12 text-center text-[var(--cvd-muted)]">
                Select a seed from the registry or register a new seed to begin inspection.
              </div>
            ) : activeTab === 'PROBE' ? (
              <div className="bg-[var(--cvd-surface)] border border-[var(--cvd-border)] rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-semibold text-[var(--cvd-charcoal)]">
                  Probe Growth Runs — {selectedSeed.seedCode}
                </h2>
                {selectedSeed.probeRuns?.length === 0 ? (
                  <p className="text-sm text-[var(--cvd-muted)]">No probe growth runs recorded for this seed.</p>
                ) : (
                  <div className="space-y-3">
                    {selectedSeed.probeRuns.map((run) => (
                      <div key={run.id} className="p-4 border border-[var(--cvd-border)] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <div className="font-mono text-sm font-semibold text-[var(--cvd-charcoal)]">
                            Reactor {run.reactorId} • Batch {run.batchId}
                          </div>
                          <div className="text-xs text-[var(--cvd-muted)] mt-1">
                            Target: {run.targetThicknessUm} µm @ {run.growthRateUmHr} µm/hr • Status: <strong>{run.status}</strong>
                            {run.postProbeResult && ` (${run.postProbeResult})`}
                          </div>
                        </div>
                        {run.status === 'IN_PROGRESS' && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleCompleteProbe(run.id, 'PASS')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 cursor-pointer"
                            >
                              Mark Post-Probe PASS
                            </button>
                            <button
                              onClick={() => handleCompleteProbe(run.id, 'FAIL')}
                              className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 cursor-pointer"
                            >
                              Mark Post-Probe FAIL
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Seed Summary Card */}
                <div className="bg-[var(--cvd-surface)] border border-[var(--cvd-border)] rounded-xl p-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <div className="text-xs text-[var(--cvd-muted)]">Seed ID</div>
                    <div className="font-mono font-bold text-[var(--cvd-charcoal)]">{selectedSeed.seedCode}</div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--cvd-muted)]">Latest Score</div>
                    <div className="font-mono font-bold text-[var(--cvd-gold)]">
                      {latestInspection ? `${latestInspection.qualityScore} / 100` : 'Not Inspected'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--cvd-muted)]">Latest EPD</div>
                    <div className="font-mono font-bold text-[var(--cvd-charcoal)]">
                      {latestInspection ? `${latestInspection.epdPitsPerCm2} pits/cm²` : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--cvd-muted)]">Decision / Approver</div>
                    <div className="font-mono text-xs font-semibold text-[var(--cvd-charcoal)]">
                      {selectedSeed.decision || 'Pending'} {selectedSeed.approvedBy ? `(${selectedSeed.approvedBy})` : ''}
                    </div>
                  </div>
                </div>

                {/* Inspection Form */}
                <form onSubmit={handleInspect} className="bg-[var(--cvd-surface)] border border-[var(--cvd-border)] rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-[var(--cvd-charcoal)]">Surface, Strain & EPD Inspection</h2>
                    <span className="text-xs font-mono bg-[var(--cvd-ivory)] px-2.5 py-1 rounded text-[var(--cvd-charcoal)]">
                      Live EPD: {liveEpd} pits/cm²
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Inspection Type</label>
                      <select
                        value={inspForm.inspectionType}
                        onChange={(e) => setInspForm({ ...inspForm, inspectionType: e.target.value })}
                        className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm bg-[var(--cvd-surface)]"
                      >
                        <option value="PRE_GROWTH">Pre-Growth</option>
                        <option value="POST_PROBE">Post-Probe</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Surface Roughness (nm)</label>
                      <input type="number" step="0.01" required value={inspForm.surfaceRoughnessNm}
                        onChange={(e) => setInspForm({ ...inspForm, surfaceRoughnessNm: e.target.value })}
                        className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Scratch Count</label>
                      <input type="number" required value={inspForm.scratchCount}
                        onChange={(e) => setInspForm({ ...inspForm, scratchCount: e.target.value })}
                        className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Edge Chip (µm)</label>
                      <input type="number" step="0.1" required value={inspForm.edgeChipUm}
                        onChange={(e) => setInspForm({ ...inspForm, edgeChipUm: e.target.value })}
                        className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Strain Birefringence (Δn)</label>
                      <input type="number" step="0.00001" required value={inspForm.strainBirefringence}
                        onChange={(e) => setInspForm({ ...inspForm, strainBirefringence: e.target.value })}
                        className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Strain Pattern</label>
                      <select value={inspForm.strainPattern}
                        onChange={(e) => setInspForm({ ...inspForm, strainPattern: e.target.value })}
                        className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm bg-[var(--cvd-surface)]">
                        <option value="UNIFORM">Uniform</option>
                        <option value="RADIAL">Radial</option>
                        <option value="CROSS_HATCH">Cross-Hatch</option>
                        <option value="LOCALIZED">Localized</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Etch Pit Count</label>
                      <input type="number" required value={inspForm.etchPitCount}
                        onChange={(e) => setInspForm({ ...inspForm, etchPitCount: e.target.value })}
                        className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Inspected Area (cm²)</label>
                      <input type="number" step="0.01" required value={inspForm.inspectedAreaCm2}
                        onChange={(e) => setInspForm({ ...inspForm, inspectedAreaCm2: e.target.value })}
                        className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Inspector</label>
                      <input type="text" required value={inspForm.actor}
                        onChange={(e) => setInspForm({ ...inspForm, actor: e.target.value })}
                        className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
                    </div>
                  </div>
                  <button type="submit" className="px-4 py-2 rounded-lg bg-[var(--cvd-gold)] text-white text-sm font-medium hover:opacity-90 cursor-pointer">
                    Calculate EPD & Record Inspection
                  </button>
                </form>

                {/* Engineer Decision Gate */}
                <form onSubmit={handleApproveDecision} className="bg-[var(--cvd-surface)] border border-[var(--cvd-border)] rounded-xl p-6 space-y-4">
                  <h2 className="text-base font-semibold text-[var(--cvd-charcoal)]">Engineer Qualification Decision</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Decision</label>
                      <select value={decisionForm.decision}
                        onChange={(e) => setDecisionForm({ ...decisionForm, decision: e.target.value })}
                        className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm bg-[var(--cvd-surface)]">
                        <option value="ACCEPT">Accept for Production</option>
                        <option value="PROBE_GROWTH">Probe Growth</option>
                        <option value="REJECT">Reject Seed</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Approving Engineer *</label>
                      <input type="text" required placeholder="e.g. Dr. A. Sharma" value={decisionForm.approvedBy}
                        onChange={(e) => setDecisionForm({ ...decisionForm, approvedBy: e.target.value })}
                        className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Assigned Reactor ID</label>
                      <input type="text" value={decisionForm.reactorId}
                        onChange={(e) => setDecisionForm({ ...decisionForm, reactorId: e.target.value })}
                        className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
                    </div>
                  </div>
                  <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800 cursor-pointer">
                    Approve & Lock Decision
                  </button>
                </form>

                {/* Audit Trail */}
                <div className="bg-[var(--cvd-surface)] border border-[var(--cvd-border)] rounded-xl p-6 space-y-3">
                  <h2 className="text-base font-semibold text-[var(--cvd-charcoal)] flex items-center gap-2">
                    <History className="w-4 h-4 text-[var(--cvd-muted)]" />
                    Traceability & Audit Trail
                  </h2>
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {selectedSeed.auditLogs?.map((log) => (
                      <div key={log.id} className="text-xs border-l-2 border-[var(--cvd-gold)] pl-3 py-1">
                        <div className="font-mono font-semibold text-[var(--cvd-charcoal)]">
                          {log.action} • {log.actor} • {new Date(log.createdAt).toLocaleString()}
                        </div>
                        <div className="text-[var(--cvd-muted)]">{log.details}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Register Seed Modal */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleRegister} className="bg-[var(--cvd-surface)] rounded-xl border border-[var(--cvd-border)] p-6 w-full max-w-lg space-y-4">
            <h2 className="text-lg font-semibold text-[var(--cvd-charcoal)]">Register New Diamond Seed</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Unique Seed ID *</label>
                <input type="text" required placeholder="SEED-2026-001" value={regForm.seedCode}
                  onChange={(e) => setRegForm({ ...regForm, seedCode: e.target.value })}
                  className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Supplier *</label>
                <input type="text" required placeholder="Element Six / IIa Tech" value={regForm.supplier}
                  onChange={(e) => setRegForm({ ...regForm, supplier: e.target.value })}
                  className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Dimensions (mm)</label>
                <input type="text" value={regForm.dimensionsMm}
                  onChange={(e) => setRegForm({ ...regForm, dimensionsMm: e.target.value })}
                  className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Thickness (mm)</label>
                <input type="number" step="0.01" value={regForm.thicknessMm}
                  onChange={(e) => setRegForm({ ...regForm, thicknessMm: e.target.value })}
                  className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Orientation</label>
                <input type="text" value={regForm.orientation}
                  onChange={(e) => setRegForm({ ...regForm, orientation: e.target.value })}
                  className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--cvd-charcoal)] mb-1">Grade</label>
                <select value={regForm.grade}
                  onChange={(e) => setRegForm({ ...regForm, grade: e.target.value })}
                  className="w-full px-3 py-2 border border-[var(--cvd-border)] rounded-lg text-sm bg-[var(--cvd-surface)]">
                  <option value="TYPE_IIa">Type IIa</option>
                  <option value="TYPE_Ib">Type Ib</option>
                  <option value="ELECTRONIC">Electronic Grade</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowRegisterModal(false)}
                className="px-4 py-2 rounded-lg border border-[var(--cvd-border)] text-sm text-[var(--cvd-charcoal)] cursor-pointer">
                Cancel
              </button>
              <button type="submit"
                className="px-4 py-2 rounded-lg bg-[var(--cvd-gold)] text-white text-sm font-medium hover:opacity-90 cursor-pointer">
                Register Seed
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
