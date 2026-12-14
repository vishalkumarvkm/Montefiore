import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  FileSpreadsheet, 
  UploadCloud, 
  CheckCircle2, 
  AlertOctagon, 
  Wrench, 
  Download,
  Loader2, 
  ShieldCheck,
  Clock,
  Building
} from 'lucide-react';

export const EIBWorkdaySimulator: React.FC = () => {
  const { 
    submissions, 
    generateEIBBatch, 
    exportEIBBatchExcel,
    runSandboxSimulation, 
    fixSandboxErrors, 
    promoteToProduction,
    availablePayrollCycles,
    currentPayrollCycle
  } = useApp();

  const [isSimulating, setIsSimulating] = useState(false);
  const [payPeriodFilter, setPayPeriodFilter] = useState<string>('ALL');
  const [deptFilter, setDeptFilter] = useState<string>('ALL');

  const uniqueDepartments = Array.from(new Set(submissions.map(s => s.department))).sort();

  const matchesScope = (sub: typeof submissions[number]) => {
    const matchCycle = payPeriodFilter === 'ALL' || (sub.payrollCycle || currentPayrollCycle) === payPeriodFilter;
    const matchDept = deptFilter === 'ALL' || sub.department.toLowerCase() === deptFilter.toLowerCase();
    return matchCycle && matchDept;
  };

  const validatedSubmissions = submissions.filter(s => s.status === 'Validated' && matchesScope(s));
  const batchedSubmissions = submissions.filter(
    s => (s.status === 'In EIB Batch' || s.status === 'Uploaded to Sandbox' || s.status === 'Sandbox Error') && matchesScope(s)
  );
  const sandboxErrorsExist = batchedSubmissions.some(s => s.status === 'Sandbox Error');
  const cleanSandboxAchieved = batchedSubmissions.some(s => s.status === 'Uploaded to Sandbox' && s.sandboxLoadSuccess);

  const handleSimulateSandbox = (shouldFail: boolean) => {
    setIsSimulating(true);
    setTimeout(() => {
      runSandboxSimulation(shouldFail);
      setIsSimulating(false);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-[#003769] p-6 rounded-2xl text-white shadow-xl flex flex-col xl:flex-row xl:items-center justify-between gap-4 border border-slate-700/20">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-white/10 text-[#acd3c0] text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-white/20 uppercase tracking-wide">
              Workday EIB Integration Layer
            </span>
          </div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-white mt-1">EIB Batch & Workday Sandbox Simulator</h1>
          <p className="text-xs text-slate-100 mt-1 font-medium">
            Consolidate validated submissions into Workday EIB Master format, run pre-load sandbox validation, and promote to Production.
          </p>
        </div>

        {/* Action Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-2 gap-2.5 w-full xl:w-auto shrink-0">
          <button
            onClick={() => generateEIBBatch(payPeriodFilter, deptFilter)}
            disabled={validatedSubmissions.length === 0}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl text-xs font-extrabold shadow-md transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4 shrink-0" />
            <span>Generate EIB Batch ({validatedSubmissions.length})</span>
          </button>

          <button
            onClick={() => exportEIBBatchExcel(payPeriodFilter, deptFilter)}
            disabled={batchedSubmissions.length === 0 && validatedSubmissions.length === 0}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-xl text-xs font-extrabold shadow-md transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
            title="Download consolidated file in Workday EIB v45.0 (.xlsx) template format"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Download Workday EIB (.xlsx)</span>
          </button>

          <button
            onClick={() => handleSimulateSandbox(false)}
            disabled={batchedSubmissions.length === 0 || isSimulating}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl text-xs font-extrabold shadow-md transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            {isSimulating ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : <UploadCloud className="w-4 h-4 shrink-0" />}
            <span>Upload to Sandbox (Test)</span>
          </button>

          <button
            onClick={() => handleSimulateSandbox(true)}
            disabled={batchedSubmissions.length === 0 || isSimulating}
            className="px-3.5 py-2 bg-amber-600/80 hover:bg-amber-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center whitespace-nowrap"
            title="Simulate Workday Sandbox Error Response for Demo"
          >
            <span>Test Sandbox Error Scenario</span>
          </button>
        </div>
      </div>

      {/* Pay Period & Department Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-bold text-slate-600">Pay Period:</span>
            <select
              value={payPeriodFilter}
              onChange={(e) => setPayPeriodFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-hidden"
            >
              <option value="ALL">All Pay Periods</option>
              {availablePayrollCycles.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <Building className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-bold text-slate-600">Department:</span>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-hidden"
            >
              <option value="ALL">All Departments</option>
              {uniqueDepartments.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        <span className="text-[11px] font-semibold text-slate-500">
          EIB generation &amp; export scoped to: <strong className="text-slate-800">{payPeriodFilter === 'ALL' ? 'All Pay Periods' : payPeriodFilter}</strong> &bull; <strong className="text-slate-800">{deptFilter === 'ALL' ? 'All Departments' : deptFilter}</strong>
        </span>
      </div>

      {/* Lifecycle Flow Stepper */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Step 1 */}
        <div className={`p-4 rounded-xl border ${validatedSubmissions.length > 0 ? 'bg-indigo-50 border-indigo-200 text-indigo-950' : 'bg-white border-slate-200 text-slate-500'}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase">1. Validated Pool</span>
            <span className="w-6 h-6 rounded-full bg-indigo-200 text-indigo-900 text-xs font-black flex items-center justify-center">{validatedSubmissions.length}</span>
          </div>
          <p className="text-xs font-medium">Approved & validated submissions ready for EIB batching.</p>
        </div>

        {/* Step 2 */}
        <div className={`p-4 rounded-xl border ${batchedSubmissions.length > 0 ? 'bg-indigo-50 border-indigo-200 text-indigo-950' : 'bg-white border-slate-200 text-slate-500'}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase">2. EIB Master Batch</span>
            <span className="w-6 h-6 rounded-full bg-indigo-200 text-indigo-900 text-xs font-black flex items-center justify-center">{batchedSubmissions.length}</span>
          </div>
          <p className="text-xs font-medium">Consolidated Workday EIB v45.0 (.xlsx) master file formatted.</p>
        </div>

        {/* Step 3 */}
        <div className={`p-4 rounded-xl border ${
          sandboxErrorsExist 
            ? 'bg-rose-50 border-rose-200 text-rose-950' 
            : cleanSandboxAchieved 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950' 
              : 'bg-white border-slate-200 text-slate-500'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase">3. Sandbox Result</span>
            {cleanSandboxAchieved && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
            {sandboxErrorsExist && <AlertOctagon className="w-5 h-5 text-rose-600" />}
          </div>
          <p className="text-xs font-medium">
            {sandboxErrorsExist ? 'Sandbox load returned 2 formatting/costing errors.' : cleanSandboxAchieved ? '100% Clean Load achieved in Sandbox!' : 'Pending Sandbox pre-load simulation.'}
          </p>
        </div>

        {/* Step 4 */}
        <div className="p-4 rounded-xl border bg-white border-slate-200 flex flex-col justify-between">
          <div>
            <span className="text-xs font-extrabold text-slate-800 uppercase block mb-1">4. Workday Production</span>
            <p className="text-[11px] text-slate-500 font-medium">Promote clean batch to Workday Payroll Production.</p>
          </div>
          <button
            onClick={promoteToProduction}
            disabled={!cleanSandboxAchieved || sandboxErrorsExist}
            className="mt-3 w-full py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-30 text-white rounded-xl text-xs font-extrabold shadow-md transition-all flex items-center justify-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4" />
            Promote to Production
          </button>
        </div>

      </div>

      {/* Sandbox Error Resolution Banner (If Sandbox Error state exists) */}
      {sandboxErrorsExist && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-950 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm animate-in fade-in">
          <div className="flex items-start gap-3">
            <AlertOctagon className="w-6 h-6 text-rose-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wide text-rose-900">
                Workday Sandbox Errors Detected (2 Failures)
              </h4>
              <ul className="text-xs font-medium text-rose-800 mt-1 list-disc list-inside space-y-0.5">
                <li>Workday Error 4012: Cost Center allocation <code className="bg-rose-100 px-1 rounded font-bold">CC-4521-UNK</code> is inactive in Workday costing structure.</li>
                <li>Workday Error 8011: Date of Service ranges require costing company re-alignment.</li>
              </ul>
            </div>
          </div>

          <button
            onClick={fixSandboxErrors}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-extrabold shadow-md transition-all flex items-center gap-1.5 shrink-0"
          >
            <Wrench className="w-4 h-4" />
            Auto-Fix & Re-run Sandbox Validation
          </button>
        </div>
      )}

      {/* Consolidated Master Preview Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
            Workday EIB Master File Consolidation Preview ({batchedSubmissions.length} Submissions)
          </h3>
        </div>

        {/* Mobile View: Cards Layout (< md) */}
        <div className="block md:hidden divide-y divide-slate-100">
          {batchedSubmissions.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              No submissions currently in the EIB Batch queue. Click "Generate EIB Batch" to consolidate validated submissions.
            </div>
          ) : (
            batchedSubmissions.map((sub) => (
              <div key={sub.id} className="p-4 space-y-2 bg-white hover:bg-slate-50/60 transition-colors text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-indigo-700">{sub.id}</span>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    sub.status === 'Sandbox Error' 
                      ? 'badge-sandbox-error' 
                      : sub.status === 'Uploaded to Sandbox' 
                        ? 'badge-validated' 
                        : 'badge-eib'
                  }`}>
                    {sub.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 font-semibold block text-[11px]">Initiator</span>
                    <span className="font-bold text-slate-800">{sub.initiatorName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block text-[11px]">Department</span>
                    <span className="font-semibold text-slate-700">{sub.department}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block text-[11px]">Line Items</span>
                    <span className="font-bold text-slate-800">{sub.lineItems.length} rows</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block text-[11px]">Batch Amount</span>
                    <span className="font-black text-slate-900">${sub.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 font-mono bg-slate-50 p-2 rounded-md">
                  Cost Center: {sub.lineItems[0]?.costCenterAllocations.map(c => c.costCenterCode).join(', ')}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop View: Workday EIB v45.0 Columns Preview Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[1250px]">
            <thead>
              <tr className="bg-[#333399] text-white font-bold tracking-wider whitespace-nowrap">
                <th className="p-3">Initiator*</th>
                <th className="p-3">Effective Date*</th>
                <th className="p-3">Employee*</th>
                <th className="p-3">Position</th>
                <th className="p-3">Academic Period*</th>
                <th className="p-3">Period Activity</th>
                <th className="p-3">Reason*</th>
                <th className="p-3 text-right">Assigned Qty</th>
                <th className="p-3 text-right">Unit Rate</th>
                <th className="p-3 text-right">Assigned Amount</th>
                <th className="p-3">Comment-DOS</th>
                <th className="p-3">Costing Worktag+</th>
                <th className="p-3 text-right">Dist %</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {batchedSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={14} className="p-8 text-center text-slate-400">
                    No submissions currently in the EIB Batch queue. Click "Generate EIB Batch" to consolidate validated submissions.
                  </td>
                </tr>
              ) : (
                batchedSubmissions.flatMap((sub) =>
                  sub.lineItems
                    .filter((l) => l.approvalStatus !== 'Rejected')
                    .flatMap((line) => {
                      const deptUpper = sub.department.toUpperCase();
                      const deptToken = deptUpper.replace(/[^A-Z0-9]+/g, '_');
                      const sessionToken = line.sessionTypeName.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
                      const periodActivity = `${sessionToken}_${deptToken}_Physicians`;
                      const dosSlashed = line.dateOfService.replace(/-/g, '/');
                      const allocs = line.costCenterAllocations.length > 0
                        ? line.costCenterAllocations
                        : [{ costCenterCode: '-', percentage: 100, amount: line.lineAmount }];

                      return allocs.map((alloc, aIdx) => (
                        <tr key={`${sub.id}-${line.id}-${aIdx}`} className="hover:bg-slate-50/80 transition-colors whitespace-nowrap">
                          <td className="p-3 font-semibold text-slate-800">{aIdx === 0 ? sub.initiatorName : ''}</td>
                          <td className="p-3 font-mono text-slate-600">{aIdx === 0 ? sub.submissionDate : ''}</td>
                          <td className="p-3 font-mono font-bold text-indigo-700">{aIdx === 0 ? line.employeeEzid : ''}</td>
                          <td className="p-3">{aIdx === 0 ? line.employeeName : ''}</td>
                          <td className="p-3 text-[11px]">{aIdx === 0 ? `DEPARTMENT OF ${deptUpper}` : ''}</td>
                          <td className="p-3 font-mono text-[11px] text-slate-600">{aIdx === 0 ? periodActivity : ''}</td>
                          <td className="p-3 font-mono text-[11px]">{aIdx === 0 ? 'Session_Pay' : ''}</td>
                          <td className="p-3 text-right font-bold">{aIdx === 0 ? line.units : ''}</td>
                          <td className="p-3 text-right">{aIdx === 0 ? `$${line.unitRate.toFixed(2)}` : ''}</td>
                          <td className="p-3 text-right font-extrabold text-slate-900">
                            {aIdx === 0 ? `$${line.lineAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : ''}
                          </td>
                          <td className="p-3 font-mono text-[11px] text-slate-600">{aIdx === 0 ? `${dosSlashed} - ${dosSlashed}` : ''}</td>
                          <td className="p-3 font-mono text-[11px] text-slate-700">{alloc.costCenterCode}</td>
                          <td className="p-3 text-right font-mono">{(alloc.percentage / 100).toFixed(2)}</td>
                          <td className="p-3">
                            {aIdx === 0 && (
                              <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                                sub.status === 'Sandbox Error' 
                                  ? 'badge-sandbox-error' 
                                  : sub.status === 'Uploaded to Sandbox' 
                                    ? 'badge-validated' 
                                    : 'badge-eib'
                              }`}>
                                {sub.status}
                              </span>
                            )}
                          </td>
                        </tr>
                      ));
                    })
                )
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
