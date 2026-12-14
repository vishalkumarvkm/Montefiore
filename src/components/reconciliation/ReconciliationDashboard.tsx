import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ReconciliationRecord } from '../../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { 
  Scale, 
  CheckCircle2, 
  AlertTriangle, 
  DollarSign, 
  FileCheck, 
  Wrench,
  Search,
  Clock
} from 'lucide-react';

export const ReconciliationDashboard: React.FC = () => {
  const { reconciliationRecords, resolveReconciliation, availablePayrollCycles } = useApp();

  const [selectedRecord, setSelectedRecord] = useState<ReconciliationRecord | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [payPeriodFilter, setPayPeriodFilter] = useState<string>('ALL');

  const payPeriodOptions = Array.from(
    new Set([...availablePayrollCycles, ...reconciliationRecords.map(r => r.payPeriod)])
  );

  const filteredRecords = payPeriodFilter === 'ALL'
    ? reconciliationRecords
    : reconciliationRecords.filter(r => r.payPeriod === payPeriodFilter);

  const totalPosted = filteredRecords.reduce((acc, r) => acc + r.postedAmount, 0);
  const totalPaid = filteredRecords.reduce((acc, r) => acc + r.actualPaidAmount, 0);
  const matchedCount = filteredRecords.filter(r => r.status === 'Matched').length;
  const discrepancyCount = filteredRecords.filter(r => r.status !== 'Matched').length;
  const matchPercentage = filteredRecords.length > 0 
    ? Math.round((matchedCount / filteredRecords.length) * 100) 
    : 100;

  const chartData = [
    { name: 'Matched ($)', amount: totalPaid, color: '#0d9488' },
    { name: 'Discrepancy ($)', amount: Math.abs(totalPosted - totalPaid), color: '#e11d48' },
  ];

  const handleResolve = () => {
    if (!selectedRecord || !resolutionNotes.trim()) return;
    resolveReconciliation(selectedRecord.id, resolutionNotes);
    setSelectedRecord(null);
    setResolutionNotes('');
  };

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-[#003769] p-6 rounded-2xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-700/20">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-white/10 text-[#acd3c0] text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-white/20 uppercase tracking-wide">
              Payroll Operations
            </span>
          </div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-white mt-1">Activity Pay Detail Reconciliation</h1>
          <p className="text-xs text-slate-100 mt-1 font-medium">
            Auto-match approved session pay records against Workday Activity Pay Detail Reports and resolve variances.
          </p>
        </div>
      </div>

      {/* KPI Cards & Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* KPI Cards (Left 2 cols) */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-xs font-bold text-slate-500 uppercase">Total Posted Spend</span>
            <p className="text-2xl font-black text-slate-900 mt-1">
              ${totalPosted.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
            <span className="text-[11px] text-slate-500 font-semibold mt-1 block">Workday Production Batch Total</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-xs font-bold text-teal-600 uppercase">Total Reconciled</span>
            <p className="text-2xl font-black text-teal-700 mt-1">
              ${totalPaid.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
            <span className="text-[11px] text-teal-600 font-semibold mt-1 block">Actual Paid via Payroll</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-xs font-bold text-emerald-600 uppercase">% Reconciled Rate</span>
            <p className="text-2xl font-black text-emerald-700 mt-1">{matchPercentage}%</p>
            <span className="text-[11px] text-emerald-600 font-semibold mt-1 block">{matchedCount} of {filteredRecords.length} records clean</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-xs font-bold text-rose-600 uppercase">Discrepancy Count</span>
            <p className="text-2xl font-black text-rose-700 mt-1">{discrepancyCount}</p>
            <span className="text-[11px] text-rose-600 font-semibold mt-1 block">Requires manual audit check</span>
          </div>

        </div>

        {/* Recharts Chart Card (Right 1 col) */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
          <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider block mb-2">
            Reconciliation Spend Split
          </span>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 700 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(val: number) => `$${val.toLocaleString()}`} />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Main Reconciliation Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-teal-600" />
            Activity Pay Detail Matching Log ({filteredRecords.length} Records)
          </h3>

          {/* Pay Period Filter at top of table */}
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-bold text-slate-600">Pay Period:</span>
            <select
              value={payPeriodFilter}
              onChange={(e) => setPayPeriodFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-hidden cursor-pointer"
            >
              <option value="ALL">All Pay Periods</option>
              {payPeriodOptions.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Mobile View: Cards Layout (< md) */}
        <div className="block md:hidden divide-y divide-slate-100">
          {filteredRecords.map((r) => (
            <div key={r.id} className="p-4 space-y-2 bg-white hover:bg-slate-50/60 transition-colors text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700">{r.id} ({r.submissionId})</span>
                <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                  r.status === 'Matched' 
                    ? 'badge-validated' 
                    : 'badge-exception'
                }`}>
                  {r.status}
                </span>
              </div>

              <div className="font-semibold text-slate-900">{r.employeeName} ({r.employeeEzid})</div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 font-semibold block text-[11px]">Session Type</span>
                  <span className="font-medium text-slate-700">{r.sessionTypeName}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block text-[11px]">Pay Period</span>
                  <span className="font-mono text-slate-600">{r.payPeriod}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block text-[11px]">Posted Amount</span>
                  <span className="font-extrabold text-slate-900">${r.postedAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block text-[11px]">Actual Paid</span>
                  <span className="font-black text-teal-700">${r.actualPaidAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              {r.status !== 'Matched' && (
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => setSelectedRecord(r)}
                    className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1 shadow-2xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Resolve Discrepancy
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Desktop View: Full Data Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider whitespace-nowrap">
                <th className="p-3.5">Rec ID</th>
                <th className="p-3.5">Submission ID</th>
                <th className="p-3.5">Employee</th>
                <th className="p-3.5">Session Type</th>
                <th className="p-3.5">Pay Period</th>
                <th className="p-3.5 text-right">Posted Amt</th>
                <th className="p-3.5 text-right">Paid Amt</th>
                <th className="p-3.5">Match Status</th>
                <th className="p-3.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {filteredRecords.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/80 transition-colors whitespace-nowrap">
                  <td className="p-3.5 font-bold text-slate-700">{r.id}</td>
                  <td className="p-3.5 font-bold text-[#003769]">{r.submissionId}</td>
                  <td className="p-3.5 font-semibold">{r.employeeName} ({r.employeeEzid})</td>
                  <td className="p-3.5">{r.sessionTypeName}</td>
                  <td className="p-3.5 font-mono text-slate-500">{r.payPeriod}</td>
                  <td className="p-3.5 text-right font-extrabold text-slate-900">
                    ${r.postedAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="p-3.5 text-right font-extrabold text-teal-700">
                    ${r.actualPaidAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="p-3.5">
                    <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                      r.status === 'Matched' 
                        ? 'badge-validated' 
                        : 'badge-exception'
                    }`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-center">
                    {r.status !== 'Matched' ? (
                      <button
                        onClick={() => setSelectedRecord(r)}
                        className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[11px] font-bold transition-colors inline-flex items-center gap-1 shadow-2xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Resolve
                      </button>
                    ) : (
                      <span className="text-slate-400 font-semibold text-[11px]">Reconciled</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Discrepancy Resolver Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">Resolve Payment Variance</h3>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-1 text-amber-950">
              <span className="font-bold block">Current Discrepancy Note:</span>
              <p>{selectedRecord.resolutionNotes || 'Variance detected between posted amount and actual paid amount.'}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Resolution Explanation</label>
              <textarea
                rows={3}
                placeholder="e.g., Manual off-cycle check issued for $500 variance; verified Workday Activity Pay Detail update..."
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs font-semibold text-slate-800"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedRecord(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                disabled={!resolutionNotes.trim()}
                onClick={handleResolve}
                className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-extrabold shadow-md"
              >
                Save & Mark Reconciled
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
