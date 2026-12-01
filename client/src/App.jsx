import { Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import { Menu, Search, Bell } from 'lucide-react';
import Sidebar from './components/Sidebar';

// ── EXACT 17 SPECIFICATION MODULES (DOC-20261129-WA0005) ─────────────────────
import CVDDashboard                 from './pages/Dashboard';                  // M1: Dashboard
import LiveMonitoring               from './pages/Reactors';                   // M2: Live Monitoring
import DefectPrediction             from './pages/DefectPrediction';           // M3 & M5: Defect Prediction & Risk Intelligence
import EarlyWarningCenter           from './pages/AlertCenter';                // M4: Early Warning
import Recommendations              from './pages/Recommendations';            // M6: AI Recommendations
import BatchDecisionCenter          from './pages/AIDecisionCenter';           // M7: Batch Decisions
import GrowthAnalytics              from './pages/QualityIntelligence';        // M8: Growth Analytics
import RootCauseAnalysis            from './pages/RootCauseAnalysis';          // M9: Root Cause Analysis
import DigitalTwin                  from './pages/DigitalTwin';                // M10: Digital Twin
import ParameterSimulator           from './pages/Simulator';                  // M11: Parameter Simulator
import HPHTIntelligence             from './pages/HPHTIntelligence';           // M12: HPHT Intelligence
import BatchComparison              from './pages/BatchComparison';            // M13: Batch Comparison
import FinancialImpact              from './pages/FinancialImpact';            // M14: Financial Impact
import ReportsCenter                from './pages/Reports';                    // M15: Reports & Industrial Certifications
import SettingsCenter               from './pages/Settings';                   // M16: Settings & Governance
import CharacterizationTraceability from './pages/CharacterizationTraceability'; // M17: Characterization & Traceability
import SeedQualityManagement        from './pages/SeedQualityManagement';      // Seed Quality Management
import DefectCountingAnalysis       from './pages/DefectCountingAnalysis';     // Defect Counting & Analysis

// Restore saved theme
const saved = localStorage.getItem('theme');
if (saved === 'dark') document.documentElement.classList.add('dark');

function TopBar({ onMenuClick }) {
  return (
    <div className="topbar-shell">
      <button className="md:hidden" onClick={onMenuClick}
        style={{ color: 'var(--cvd-charcoal)', padding: 6, marginRight: 2, background:'none', border:'none', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}
        aria-label="Open navigation">
        <Menu style={{ width: 20, height: 20 }} />
      </button>
      <div className="topbar-input-box">
        <Search style={{ width: 14, height: 14, color: 'var(--cvd-muted)', flexShrink: 0 }} />
        <input type="text" placeholder="Search Seedsight modules, reactor telemetry, stone specs…" style={{
          flex: 1, border: 'none', background: 'transparent', outline: 'none',
          fontSize: 13, color: 'var(--cvd-charcoal)', letterSpacing: '-0.01em',
          minWidth: 0,
        }} />
      </div>
      <div style={{ flex: 1 }} className="hidden sm:block" />
      <button className="topbar-btn" aria-label="Notifications">
        <Bell style={{ width: 15, height: 15 }} />
        <span style={{
          position: 'absolute', top: 7, right: 7, width: 6, height: 6,
          borderRadius: '50%', background: 'var(--cvd-gold)', border: '1.5px solid var(--cvd-bg)',
        }} />
      </button>
    </div>
  );
}

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="app-shell">
      {mobileMenuOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', zIndex: 40 }}
          className="md:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}
      <div style={{ width: 250, flexShrink: 0 }}
        className={`fixed inset-y-0 left-0 z-50 w-[250px] transform transition-transform duration-200 ease-out md:relative md:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <Sidebar onClose={() => setMobileMenuOpen(false)} />
      </div>
      <main className="workspace relative">
        <TopBar onMenuClick={() => setMobileMenuOpen(true)} />
        <div className="workspace-scroll">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* Exactly the 17 modules from the manual */}
            <Route path="/dashboard"                element={<CVDDashboard />} />
            <Route path="/live-monitoring"          element={<LiveMonitoring />} />
            <Route path="/defect-prediction"        element={<DefectPrediction />} />
            <Route path="/early-warning"            element={<EarlyWarningCenter />} />
            <Route path="/recommendations"          element={<Recommendations />} />
            <Route path="/batch-decisions"          element={<BatchDecisionCenter />} />
            <Route path="/growth-analytics"         element={<GrowthAnalytics />} />
            <Route path="/root-cause-analysis"      element={<RootCauseAnalysis />} />
            <Route path="/digital-twin"             element={<DigitalTwin />} />
            <Route path="/simulator"                element={<ParameterSimulator />} />
            <Route path="/hpht-intelligence"        element={<HPHTIntelligence />} />
            <Route path="/batch-comparison"         element={<BatchComparison />} />
            <Route path="/financial-impact"         element={<FinancialImpact />} />
            <Route path="/reports"                  element={<ReportsCenter />} />
            <Route path="/settings"                 element={<SettingsCenter />} />
            <Route path="/traceability"             element={<CharacterizationTraceability />} />
            <Route path="/seed-quality"             element={<SeedQualityManagement />} />
            <Route path="/defect-counting"          element={<DefectCountingAnalysis />} />

            {/* Aliases for quick access */}
            <Route path="/reactors"                 element={<Navigate to="/live-monitoring" replace />} />
            <Route path="/alert-center"             element={<Navigate to="/early-warning" replace />} />
            <Route path="/ai-decision-center"       element={<Navigate to="/batch-decisions" replace />} />
            <Route path="/quality-intelligence"     element={<Navigate to="/growth-analytics" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
