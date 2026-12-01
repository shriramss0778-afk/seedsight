import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { fetchAnomalies, updateAnomalyStatus } from '../services/api';
import { AlertTriangle, Filter, CheckCircle2, Flame, Wind, Activity } from 'lucide-react';

export default function Anomalies() {
  const { data: anomalies, isLoading, refetch } = useQuery({
    queryKey: ['anomalies'],
    queryFn: fetchAnomalies,
  });

  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState('ALL');

  if (isLoading) {
    return <div className="p-10" style={{ color: 'var(--cvd-muted)', fontSize: 13 }}>Loading anomalies…</div>;
  }

  const handleStatusChange = async (id, newStatus) => {
    await updateAnomalyStatus(id, newStatus);
    refetch();
  };

  const filtered = anomalies?.filter(a => {
    const matchCat = selectedCategory === 'ALL' || (a.category && a.category.toUpperCase() === selectedCategory);
    const matchSev = selectedSeverity === 'ALL' || a.severity === selectedSeverity;
    return matchCat && matchSev;
  }) || [];

  const gasCount = anomalies?.filter(a => a.category === 'GAS' || a.parameter?.toLowerCase().includes('flow') || a.parameter?.toLowerCase().includes('mfc') || a.parameter?.toLowerCase().includes('gas')).length || 0;
  const criticalCount = anomalies?.filter(a => a.severity === 'CRITICAL').length || 0;
  const warningCount = anomalies?.filter(a => a.severity === 'WARNING').length || 0;

  return (
    <div className="page page-fill min-w-0">
      <header className="page-header">
        <div>
          <p className="eyebrow">Process & Gas Deviation Log</p>
          <h2 className="page-title" style={{ marginTop: 8 }}>Anomalies</h2>
          <p className="page-description">
            Abnormal gas-flow fluctuations, potential leaks, MFC zero-point drifts, and process excursions.
          </p>
        </div>
        
        {/* Summary badges */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <div className="status status-running" style={{ padding: '6px 12px', fontSize: 10, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Wind style={{ width: 12, height: 12 }} />
            <span>{gasCount} Gas Deviations</span>
          </div>
          <div className="status status-warning" style={{ padding: '6px 12px', fontSize: 10 }}>
            {warningCount} WARNING
          </div>
          <div className="status status-critical" style={{ padding: '6px 12px', fontSize: 10 }}>
            {criticalCount} CRITICAL
          </div>
        </div>
      </header>

      {/* Filter Toolbar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: 'var(--cvd-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Category:</span>
          {['ALL', 'GAS', 'VACUUM', 'PROCESS', 'THERMAL'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '4px 10px',
                borderRadius: 5,
                fontSize: 10,
                fontWeight: 600,
                cursor: 'pointer',
                border: `1px solid ${selectedCategory === cat ? 'var(--cvd-charcoal)' : 'var(--cvd-border)'}`,
                background: selectedCategory === cat ? 'var(--cvd-charcoal)' : 'var(--cvd-paper)',
                color: selectedCategory === cat ? 'var(--cvd-bg)' : 'var(--cvd-muted)',
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginLeft: 'auto' }}>
          <span style={{ fontSize: 11, color: 'var(--cvd-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Severity:</span>
          {['ALL', 'CRITICAL', 'WARNING'].map(sev => (
            <button
              key={sev}
              onClick={() => setSelectedSeverity(sev)}
              style={{
                padding: '4px 10px',
                borderRadius: 5,
                fontSize: 10,
                fontWeight: 600,
                cursor: 'pointer',
                border: `1px solid ${selectedSeverity === sev ? 'var(--cvd-charcoal)' : 'var(--cvd-border)'}`,
                background: selectedSeverity === sev ? 'var(--cvd-charcoal)' : 'var(--cvd-paper)',
                color: selectedSeverity === sev ? 'var(--cvd-bg)' : 'var(--cvd-muted)',
              }}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      <div className="panel overflow-x-auto flex-1">
        <div className="panel-header">
          <h3 className="panel-title">Diagnostic Register & Gas Leak Monitor</h3>
          <span style={{ fontSize: 11, color: 'var(--cvd-muted)' }}>{filtered.length} active events</span>
        </div>
        <table className="data-table whitespace-nowrap">
          <thead>
            <tr>
              <th>Time</th>
              <th>Reactor</th>
              <th>Category</th>
              <th>Parameter</th>
              <th>Actual</th>
              <th>Expected</th>
              <th>Deviation</th>
              <th>Severity</th>
              <th>Root Cause / Diagnosis</th>
              <th>Action / Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="10" style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--cvd-muted)', fontSize: 13 }}>
                  No anomalies match the current filters.
                </td>
              </tr>
            ) : filtered.map((a) => (
              <tr key={a.id}>
                <td style={{ color: 'var(--cvd-muted)', fontSize: 12 }}>
                  {new Date(a.detectedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </td>
                <td style={{ fontWeight: 600, color: 'var(--cvd-charcoal)' }}>{a.reactor?.name || a.reactorId}</td>
                <td>
                  <span style={{
                    fontSize: 9.5,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    padding: '2px 7px',
                    borderRadius: 4,
                    background: a.category === 'GAS' ? 'rgba(184,147,90,0.15)' : 'var(--cvd-ivory)',
                    color: a.category === 'GAS' ? 'var(--cvd-gold)' : 'var(--cvd-charcoal)',
                    border: '1px solid var(--cvd-border)',
                  }}>
                    {a.category || 'PROCESS'}
                  </span>
                </td>
                <td style={{ fontWeight: 500 }}>{a.parameter}</td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{a.actualValue}</td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--cvd-muted)' }}>{a.expectedValue}</td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                  <span style={{ color: a.deviation > 0 ? 'var(--status-red)' : 'var(--status-amber)', fontWeight: 600 }}>
                    {a.deviation > 0 ? '+' : ''}{a.deviation}%
                  </span>
                </td>
                <td>
                  <span className={`status ${
                    a.severity === 'WARNING'  ? 'status-warning'  :
                    a.severity === 'CRITICAL' ? 'status-critical' :
                    'status-idle'
                  }`}>
                    <span className={`status-dot ${
                      a.severity === 'WARNING'  ? 'bg-status-amber' :
                      a.severity === 'CRITICAL' ? 'bg-status-red'   :
                      'bg-cvd-muted'
                    }`} />
                    {a.severity}
                  </span>
                </td>
                <td style={{ maxWidth: 280, whiteSpace: 'normal', fontSize: 11.5, color: 'var(--cvd-muted)' }}>
                  {a.possibleCause || 'Automated sensor anomaly detected'}
                </td>
                <td>
                  {a.status === 'RESOLVED' ? (
                    <span style={{ fontSize: 11, color: 'var(--status-green)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 style={{ width: 13, height: 13 }} /> Resolved
                    </span>
                  ) : (
                    <button
                      onClick={() => handleStatusChange(a.id, a.status === 'OPEN' ? 'ACKNOWLEDGED' : 'RESOLVED')}
                      style={{
                        padding: '3px 8px',
                        fontSize: 10,
                        fontWeight: 600,
                        borderRadius: 4,
                        border: '1px solid var(--cvd-border)',
                        background: 'var(--cvd-paper)',
                        color: 'var(--cvd-charcoal)',
                        cursor: 'pointer',
                      }}
                    >
                      {a.status === 'OPEN' ? 'Acknowledge' : 'Mark Resolved'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
