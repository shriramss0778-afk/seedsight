import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign, TrendingDown, ArrowUpRight, Zap, Flame, ShieldAlert,
  Coins, CheckCircle, FileText, Info, Download
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { FINANCIAL_IMPACT_METRICS, GROWTH_ANALYTICS } from '../data/cvdAiData';

const MONTHLY_FINANCIAL_TREND = [
  { month: 'Jun', totalLoss: 182, hphtCost: 94, preventedSavings: 42 },
  { month: 'Jul', totalLoss: 174, hphtCost: 91, preventedSavings: 58 },
  { month: 'Aug', totalLoss: 162, hphtCost: 85, preventedSavings: 74 },
  { month: 'Sep', totalLoss: 148, hphtCost: 76, preventedSavings: 96 },
  { month: 'Oct', totalLoss: 125, hphtCost: 65, preventedSavings: 114 },
  { month: 'Nov', totalLoss: 98,  hphtCost: 48, preventedSavings: 148 },
];

export default function FinancialImpact() {
  const [activeTab, setActiveTab] = useState('SUMMARY'); // SUMMARY, LEDGER, ASSUMPTIONS

  const ledger = FINANCIAL_IMPACT_METRICS.earlyTerminationSavingsLedger;
  const totalLedgerSavings = ledger.reduce((acc, row) => acc + row.netSavingsINR, 0);
  const totalRoiShare = ledger.reduce((acc, row) => acc + row.roiCreditINR, 0);

  // CSV Export Functionality ( and File Download requirement)
  const exportLedgerCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8," +
      ["Event ID,Date,Reactor,Batch ID,Hours Saved,Power Saved (kWh),Methane Saved (Litres),Net Savings (INR),ROI-Share Credit 20% (INR),Audited Rationale"]
      .concat(ledger.map(row => `"${row.eventId}","${row.date}","${row.reactor}","${row.batchId}",${row.hoursSaved},${row.powerSavedKwh},${row.methaneSavedL},${row.netSavingsINR},${row.roiCreditINR},"${row.rationale}"`))
      .join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `CVD_AI_Early_Termination_Savings_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportFinancialSummaryJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(FINANCIAL_IMPACT_METRICS, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `CVD_AI_Financial_Impact_Audit_${new Date().toISOString().split('T')[0]}.json`);
    dlAnchorElem.click();
  };

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--cvd-border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--cvd-muted)] font-mono">Financial Exposure & ROI-Sharing Ledger</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--cvd-charcoal)] mt-1">
            Financial Impact & Loss Prevention
          </h1>
          <p className="text-sm text-[var(--cvd-muted)] mt-0.5">
            Verified ledger of defect-related write-off losses, avoided HPHT remediation fees, and demonstrated early termination power savings.
          </p>
        </div>

        {/* Action Buttons: Export & Tab View Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={exportLedgerCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] text-xs font-mono font-bold text-[var(--cvd-charcoal)] hover:border-[var(--cvd-gold)] transition-all"
          >
            <Download className="w-3.5 h-3.5 text-[var(--cvd-gold)]" /> Export Savings CSV
          </button>
          <button
            onClick={exportFinancialSummaryJSON}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] text-xs font-mono font-bold text-[var(--cvd-charcoal)] hover:border-[var(--cvd-gold)] transition-all"
          >
            <FileText className="w-3.5 h-3.5 text-blue-500" /> Export JSON Audit
          </button>

          <div className="flex items-center gap-1 bg-[var(--cvd-ivory)] p-1 rounded-xl border border-[var(--cvd-border)] text-xs font-mono">
            <button
              onClick={() => setActiveTab('SUMMARY')}
              className={`px-3 py-1 rounded-lg transition-all ${activeTab === 'SUMMARY' ? 'bg-[var(--cvd-gold)] text-white font-semibold' : 'text-[var(--cvd-muted)] hover:text-[var(--cvd-charcoal)]'}`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('LEDGER')}
              className={`px-3 py-1 rounded-lg transition-all ${activeTab === 'LEDGER' ? 'bg-[var(--cvd-gold)] text-white font-semibold' : 'text-[var(--cvd-muted)] hover:text-[var(--cvd-charcoal)]'}`}
            >
              Savings Ledger
            </button>
            <button
              onClick={() => setActiveTab('ASSUMPTIONS')}
              className={`px-3 py-1 rounded-lg transition-all ${activeTab === 'ASSUMPTIONS' ? 'bg-[var(--cvd-gold)] text-white font-semibold' : 'text-[var(--cvd-muted)] hover:text-[var(--cvd-charcoal)]'}`}
            >
              Lineage & Formulas
            </button>
          </div>
        </div>
      </div>

      {/* High-Level Financial Impact Banners */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.15 }} className="panel p-4">
          <div className="flex items-center justify-between text-xs text-[var(--cvd-muted)]">
            <span>India Addressable Annual Loss</span>
            <Coins className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-mono mt-1 text-amber-600">
            {FINANCIAL_IMPACT_METRICS.addressableAnnualLossIndia}
          </div>
          <div className="text-[11px] text-[var(--cvd-muted)] mt-1 font-mono">Industry defect write-offs</div>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.15 }} className="panel p-4">
          <div className="flex items-center justify-between text-xs text-[var(--cvd-muted)]">
            <span>Plant Monthly Defect Loss</span>
            <TrendingDown className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-bold font-mono mt-1 text-red-600">
            ₹{(FINANCIAL_IMPACT_METRICS.plantMonthlyDefectLossINR / 100000).toFixed(2)} Lakh
          </div>
          <div className="text-[11px] text-[var(--cvd-muted)] mt-1 font-mono">Current 64.2% as-grown brown output</div>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.15 }} className="panel p-4">
          <div className="flex items-center justify-between text-xs text-[var(--cvd-muted)]">
            <span>Prevented Scrap Value (MTD)</span>
            <DollarSign className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-mono mt-1 text-emerald-600">
            ₹{(FINANCIAL_IMPACT_METRICS.preventedScrapValueINR / 100000).toFixed(2)} Lakh
          </div>
          <div className="text-[11px] text-emerald-700 mt-1 font-mono">Through in-situ recipe corrections</div>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.15 }} className="panel p-4">
          <div className="flex items-center justify-between text-xs text-[var(--cvd-muted)]">
            <span>Investment Payback Period</span>
            <CheckCircle className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold font-mono mt-1 text-blue-600">
            {FINANCIAL_IMPACT_METRICS.paybackPeriodMonths}
          </div>
          <div className="text-[11px] text-[var(--cvd-muted)] mt-1 font-mono">Rapid ROI on monitoring deployment</div>
        </motion.div>
      </div>

      {activeTab === 'SUMMARY' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Monthly Trend Chart */}
          <div className="lg:col-span-8 panel p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--cvd-border)] pb-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono">
                Monthly Defect Exposure vs. Prevention Value (₹ in Thousands)
              </h3>
              <span className="text-xs text-[var(--cvd-muted)] font-mono">6-Month Trend</span>
            </div>

            <div style={{ height: 280, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={MONTHLY_FINANCIAL_TREND} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--cvd-muted)' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--cvd-muted)' }} />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--cvd-bg)',
                      border: '1px solid var(--cvd-border)',
                      borderRadius: 8,
                      fontSize: 12,
                      fontFamily: 'var(--font-mono)'
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, fontFamily: 'var(--font-mono)' }} />
                  <Bar dataKey="totalLoss" name="Defect Loss (₹k)" fill="#ef4444" radius={[4, 4, 0, 0]} opacity={0.8} />
                  <Bar dataKey="hphtCost" name="HPHT Fee (₹k)" fill="#f59e0b" radius={[4, 4, 0, 0]} opacity={0.8} />
                  <Bar dataKey="preventedSavings" name="Value Saved by Seedsight (₹k)" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Value Dashboard Summary */}
          <div className="lg:col-span-4 panel p-6 space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono border-b border-[var(--cvd-border)] pb-3">
              Value Dashboard Highlights
            </h3>
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)]">
                <div className="text-xs text-[var(--cvd-muted)] font-mono">Brown Rate Reduction</div>
                <div className="text-xl font-bold font-mono text-emerald-600 mt-1">68.2% → 46.1%</div>
                <div className="text-[11px] text-[var(--cvd-muted)] mt-0.5 font-mono">-22.1% across 6 months</div>
              </div>
              <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)]">
                <div className="text-xs text-[var(--cvd-muted)] font-mono">Avoided HPHT Expenditure</div>
                <div className="text-xl font-bold font-mono text-emerald-600 mt-1">₹8.94 Lakh / Mo</div>
                <div className="text-[11px] text-[var(--cvd-muted)] mt-0.5 font-mono">Saved on 2,128 carats treated as-grown D-F</div>
              </div>
              <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)]">
                <div className="text-xs text-[var(--cvd-muted)] font-mono">Active Subscribed Fleet</div>
                <div className="text-xl font-bold font-mono text-[var(--cvd-charcoal)] mt-1">8 / 10 Reactors</div>
                <div className="text-[11px] text-[var(--cvd-muted)] mt-0.5 font-mono">CVD01–04, CVD07–09 Active</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'LEDGER' && (
        <div className="panel p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--cvd-border)] pb-3">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono">
                Early Termination Savings Ledger (DOC-20261129-WA0005 Module 14 & )
              </h3>
              <p className="text-xs text-[var(--cvd-muted)] font-mono">
                Audited calculation of counterfactual power & feedstock gas saved when aborting unviable runs early.
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono text-[var(--cvd-muted)]">Total Audited Savings:</span>
              <div className="text-base font-bold font-mono text-emerald-600">₹{totalLedgerSavings.toLocaleString()}</div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="data-table whitespace-nowrap w-full">
              <thead>
                <tr>
                  <th>Event ID</th>
                  <th>Date</th>
                  <th>Reactor / Batch</th>
                  <th style={{ textAlign: 'right' }}>Hours Saved</th>
                  <th style={{ textAlign: 'right' }}>Power Saved</th>
                  <th style={{ textAlign: 'right' }}>CH4 Saved</th>
                  <th style={{ textAlign: 'right' }}>Direct Net Savings</th>
                  <th style={{ textAlign: 'right' }}>ROI-Share (20%)</th>
                  <th>Audited Rationale</th>
                </tr>
              </thead>
              <tbody>
                {ledger.map((row) => (
                  <tr key={row.eventId}>
                    <td className="font-mono font-bold text-[var(--cvd-charcoal)]">{row.eventId}</td>
                    <td className="font-mono text-xs text-[var(--cvd-muted)]">{row.date}</td>
                    <td className="font-mono text-xs">{row.reactor} • {row.batchId}</td>
                    <td style={{ textAlign: 'right' }} className="font-mono font-semibold text-emerald-600">+{row.hoursSaved} hrs</td>
                    <td style={{ textAlign: 'right' }} className="font-mono">{row.powerSavedKwh} kWh</td>
                    <td style={{ textAlign: 'right' }} className="font-mono">{row.methaneSavedL} L</td>
                    <td style={{ textAlign: 'right' }} className="font-mono font-bold text-emerald-600">₹{row.netSavingsINR.toLocaleString()}</td>
                    <td style={{ textAlign: 'right' }} className="font-mono font-bold text-blue-600">₹{row.roiCreditINR.toLocaleString()}</td>
                    <td className="text-xs text-[var(--cvd-muted)] max-w-xs truncate" title={row.rationale}>{row.rationale}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'ASSUMPTIONS' && (
        <div className="panel p-6 space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono border-b border-[var(--cvd-border)] pb-3 flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-500" />
            Financial Calculation Provenance & Lineage
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="p-4 rounded-xl bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] space-y-2">
              <h4 className="font-bold text-[var(--cvd-charcoal)]">Early Termination Savings Formula</h4>
              <p className="text-[var(--cvd-muted)]">
                Savings = (ScheduledHours - AbortHour) × (Power × ElecTariff + GasFlow × GasRate)
              </p>
              <ul className="list-disc pl-4 text-[var(--cvd-muted)] space-y-1">
                <li>Gujarat Industrial Tariff: ₹8.20 per kWh</li>
                <li>Research Grade Methane (99.9995%): ₹48.00 per m³</li>
                <li>On-site Hydrogen: ₹18.50 per m³</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] space-y-2">
              <h4 className="font-bold text-[var(--cvd-charcoal)]">Avoided Post-Growth Remediation Formula</h4>
              <p className="text-[var(--cvd-muted)]">
                RemediationSavings = ΔCarats(D-F) × (HPHT_Cost + BreakageRiskDiscount)
              </p>
              <ul className="list-disc pl-4 text-[var(--cvd-muted)] space-y-1">
                <li>Surat HPHT fee: ₹420 / carat ($5.10 / ct)</li>
                <li>Laser cutting/slicing breakage discount: ₹180 / carat</li>
                <li>Excludes batches with unverified laboratory color grades.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
