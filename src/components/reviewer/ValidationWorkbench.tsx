import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SessionSubmission, SessionLineItem } from '../../types';
import { 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Edit3, 
  Check, 
  Clock, 
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Search,
  Filter,
  Eye,
  Download,
  Building,
  Trash2,
  Lock
} from 'lucide-react';

export const ValidationWorkbench: React.FC = () => {
  const { 
    currentRole,
    submissions, 
    resolveLineItemException, 
    deleteSubmissionFromWorkbench,
    bulkDeleteSubmissionsFromWorkbench,
    deleteLineItemFromWorkbench,
    bulkValidateSubmissions, 
    costCenters, 
    employees, 
    sessionTypes,
    exportDepartmentExcel,
    currentPayrollCycle,
    availablePayrollCycles
  } = useApp();

  const canDeleteRecords = currentRole === 'reviewer' || currentRole === 'admin';

  const [selectedSubId, setSelectedSubId] = useState<string | null>(null);
  const selectedSub = submissions.find(s => s.id === selectedSubId) || null;
  const setSelectedSub = (sub: SessionSubmission | null) => setSelectedSubId(sub ? sub.id : null);

  const [deleteTarget, setDeleteTarget] = useState<{ submissionId?: string; submissionIds?: string[]; lineItemId?: string; label: string } | null>(null);
  const [deleteReason, setDeleteReason] = useState('');

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingLine, setEditingLine] = useState<SessionLineItem | null>(null);
  const [editUnits, setEditUnits] = useState(0);
  const [editRate, setEditRate] = useState(0);
  const [editCostCenter, setEditCostCenter] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [cycleFilter, setCycleFilter] = useState('ALL');

  // Submissions that need validation check (Approved or Attention Required)
  const validationQueue = submissions.filter((sub) => {
    const isTargetStatus = sub.status === 'Approved' || sub.status === 'Exception' || sub.status === 'Attention Required';
    if (!isTargetStatus) return false;
    const matchDept = deptFilter === 'ALL' || sub.department === deptFilter;
    const matchCycle = cycleFilter === 'ALL' || (sub.payrollCycle || currentPayrollCycle) === cycleFilter;
    return matchDept && matchCycle;
  });

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === validationQueue.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(validationQueue.map(s => s.id));
    }
  };

  const handleOpenEditLine = (line: SessionLineItem) => {
    setEditingLine(line);
    setEditUnits(line.units);
    setEditRate(line.unitRate);
    setEditCostCenter(line.costCenterAllocations[0]?.costCenterCode || costCenters[0]?.code || 'CC-1010-CARD');
  };

  const handleSaveLineFix = () => {
    if (!selectedSub || !editingLine) return;
    resolveLineItemException(selectedSub.id, editingLine.id, {
      units: editUnits,
      unitRate: editRate,
      costCenterAllocations: [{ costCenterCode: editCostCenter, percentage: 100, amount: editUnits * editRate }]
    });
    setEditingLine(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget || !deleteReason.trim() || !canDeleteRecords) return;
    if (deleteTarget.submissionIds && deleteTarget.submissionIds.length > 0) {
      bulkDeleteSubmissionsFromWorkbench(deleteTarget.submissionIds, deleteReason.trim());
      const removed = new Set(deleteTarget.submissionIds);
      setSelectedIds(prev => prev.filter(id => !removed.has(id)));
    } else if (deleteTarget.submissionId && deleteTarget.lineItemId) {
      deleteLineItemFromWorkbench(deleteTarget.submissionId, deleteTarget.lineItemId, deleteReason.trim());
    } else if (deleteTarget.submissionId) {
      deleteSubmissionFromWorkbench(deleteTarget.submissionId, deleteReason.trim());
      setSelectedIds(prev => prev.filter(id => id !== deleteTarget.submissionId));
    }
    setDeleteTarget(null);
    setDeleteReason('');
  };

  return (
    <div className="space-y-6">
      
      {/* Workbench Banner */}
      <div className="bg-[#003769] p-6 rounded-2xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-700/20">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-white/10 text-[#acd3c0] text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-white/20 uppercase tracking-wide">
              Compensation Operations
            </span>
          </div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-white mt-1">Validation Workbench & Quality Checks</h1>
          <p className="text-xs text-slate-100 mt-1 font-medium">
            AI-assisted validation engine running real-time eligibility, duplicate, termination, and cost center checks.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => bulkValidateSubmissions(selectedIds)}
            disabled={selectedIds.length === 0}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white rounded-xl text-xs font-extrabold shadow-md transition-all active:scale-98 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            Mark Selected as Validated ({selectedIds.length})
          </button>
        </div>
      </div>

      {/* Filter Toolbar & Department Export */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-bold text-slate-600">Cycle:</span>
            <select
              value={cycleFilter}
              onChange={(e) => setCycleFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-hidden"
            >
              <option value="ALL">All Cycles</option>
              {availablePayrollCycles.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <Building className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-bold text-slate-600">Dept:</span>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-hidden"
            >
              <option value="ALL">All Departments</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Surgery">Surgery</option>
              <option value="Pediatrics">Pediatrics</option>
              <option value="Emergency Medicine">Emergency Medicine</option>
              <option value="Oncology">Oncology</option>
              <option value="Radiology">Radiology</option>
              <option value="Internal Medicine">Internal Medicine</option>
              <option value="Neurology">Neurology</option>
            </select>
          </div>
        </div>

        <button
          onClick={() => exportDepartmentExcel(deptFilter === 'ALL' ? 'All' : deptFilter)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg border border-slate-300 transition-colors"
          title="Export department records for audit review"
        >
          <Download className="w-3.5 h-3.5 text-slate-500" />
          <span>Export Department Excel ({deptFilter})</span>
        </button>
      </div>

      {/* Main Validation Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
            Submissions Requiring Validation ({validationQueue.length})
          </h3>
          {canDeleteRecords && (
            <button
              onClick={() => {
                setDeleteTarget({
                  submissionIds: selectedIds,
                  label: `${selectedIds.length} selected submission(s)`
                });
                setDeleteReason('');
              }}
              disabled={selectedIds.length === 0}
              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white rounded-lg text-xs font-bold shadow-2xs transition-all flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Selected ({selectedIds.length})
            </button>
          )}
        </div>

        {/* Mobile View: Cards Layout (< md) */}
        <div className="block md:hidden divide-y divide-slate-100">
          {validationQueue.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              No submissions currently awaiting validation. All items validated!
            </div>
          ) : (
            validationQueue.map((sub) => {
              const flags = sub.validationFlags;
              const isAttention = sub.status === 'Exception' || sub.status === 'Attention Required';
              return (
                <div key={sub.id} className="p-4 space-y-3 bg-white hover:bg-slate-50/60 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(sub.id)}
                        onChange={() => toggleSelect(sub.id)}
                        className="rounded border-slate-300 text-montefiore-600 focus:ring-montefiore-500"
                      />
                      <span className="font-extrabold text-[#003769] text-xs">{sub.id}</span>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isAttention ? 'badge-attention-required' : 'badge-approved'
                    }`}>
                      {isAttention ? 'Attention Required' : sub.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-400 font-semibold block text-[11px]">Department</span>
                      <span className="font-bold text-slate-800">{sub.department}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-semibold block text-[11px]">Payroll Cycle</span>
                      <span className="font-mono font-semibold text-slate-700">{sub.payrollCycle || currentPayrollCycle}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-semibold block text-[11px]">Total Amount</span>
                      <span className="font-black text-slate-900">${sub.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-semibold block text-[11px]">SLA Aging</span>
                      <span className="font-bold text-amber-700">{sub.agingDays} days</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-1">
                      {flags.eligibility ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                      {flags.terminated ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <XCircle className="w-3.5 h-3.5 text-rose-600" />}
                      {flags.costCenter ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setSelectedSub(sub)}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Inspect
                      </button>
                      {canDeleteRecords && (
                        <button
                          onClick={() => { setDeleteTarget({ submissionId: sub.id, label: `Submission ${sub.id}` }); setDeleteReason(''); }}
                          className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1"
                          title="Delete submission (Audit Tracked)"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop View: Full Data Table (>= md) */}
        <div className="hidden md:block">
          <table className="w-full text-left text-[11px] border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                <th className="px-2 py-3 text-center w-8">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === validationQueue.length && validationQueue.length > 0}
                    onChange={toggleSelectAll}
                    className="rounded border-slate-300 text-montefiore-600 focus:ring-montefiore-500"
                  />
                </th>
                <th className="px-2 py-3">Submission</th>
                <th className="px-2 py-3">Department</th>
                <th className="px-2 py-3 text-right">Amount</th>
                <th className="px-1.5 py-3 text-center">Elig.</th>
                <th className="px-1.5 py-3 text-center">Dups</th>
                <th className="px-1.5 py-3 text-center">Term.</th>
                <th className="px-1.5 py-3 text-center">CC</th>
                <th className="px-2 py-3 text-center">SLA</th>
                <th className="px-2 py-3">Status</th>
                <th className="px-2 py-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {validationQueue.length === 0 ? (
                <tr>
                  <td colSpan={11} className="p-8 text-center text-slate-400">
                    No submissions currently awaiting validation. All items validated!
                  </td>
                </tr>
              ) : (
                validationQueue.map((sub) => {
                  const flags = sub.validationFlags;
                  const isAttention = sub.status === 'Exception' || sub.status === 'Attention Required';
                  return (
                    <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-2 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(sub.id)}
                          onChange={() => toggleSelect(sub.id)}
                          className="rounded border-slate-300 text-montefiore-600 focus:ring-montefiore-500"
                        />
                      </td>
                      <td className="px-2 py-3">
                        <div className="font-bold text-montefiore-700 leading-tight">{sub.id}</div>
                        <div className="font-mono text-[10px] text-slate-400">{sub.payrollCycle || currentPayrollCycle}</div>
                      </td>
                      <td className="px-2 py-3 font-medium">{sub.department}</td>
                      <td className="px-2 py-3 text-right font-extrabold text-slate-900 whitespace-nowrap">
                        ${sub.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>

                      {/* Flag Check Chips */}
                      <td className="px-1.5 py-3 text-center">
                        {flags.eligibility ? (
                          <span className="inline-flex items-center text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full font-bold text-[10px]">
                            <Check className="w-3 h-3" />
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded-full font-bold text-[10px]" title="Ineligible">
                            <XCircle className="w-3 h-3" />
                          </span>
                        )}
                      </td>

                      <td className="px-1.5 py-3 text-center">
                        {flags.duplicates ? (
                          <span className="inline-flex items-center text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full font-bold text-[10px]">
                            <Check className="w-3 h-3" />
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full font-bold text-[10px]" title="Duplicate Flag">
                            <AlertTriangle className="w-3 h-3" />
                          </span>
                        )}
                      </td>

                      <td className="px-1.5 py-3 text-center">
                        {flags.terminated ? (
                          <span className="inline-flex items-center text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full font-bold text-[10px]">
                            <Check className="w-3 h-3" />
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded-full font-bold text-[10px]" title="Terminated">
                            <XCircle className="w-3 h-3" />
                          </span>
                        )}
                      </td>

                      <td className="px-1.5 py-3 text-center">
                        {flags.costCenter ? (
                          <span className="inline-flex items-center text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full font-bold text-[10px]">
                            <Check className="w-3 h-3" />
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded-full font-bold text-[10px]" title="Cost Center Error">
                            <XCircle className="w-3 h-3" />
                          </span>
                        )}
                      </td>

                      {/* SLA Aging Indicator */}
                      <td className="px-2 py-3 text-center whitespace-nowrap">
                        <span className={`inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                          sub.agingDays >= 5 ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {sub.agingDays}d
                        </span>
                      </td>

                      <td className="px-2 py-3 whitespace-nowrap">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          sub.status === 'Attention Required' || sub.status === 'Exception' ? 'badge-attention-required' : 'badge-approved'
                        }`}>
                          {sub.status === 'Exception' ? 'Attention Required' : sub.status}
                        </span>
                      </td>

                      <td className="px-2 py-3 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => setSelectedSub(sub)}
                            className="px-2 py-1 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-lg text-[11px] font-bold transition-colors"
                          >
                            Resolve
                          </button>
                          {canDeleteRecords && (
                            <button
                              onClick={() => { setDeleteTarget({ submissionId: sub.id, label: `Submission ${sub.id}` }); setDeleteReason(''); }}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg transition-colors"
                              title="Delete record (Reviewer/Admin only, audit tracked)"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Resolution Detail Drawer */}
      {selectedSub && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-4xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="text-xs font-bold text-teal-700 uppercase">Reviewer Quality Inspection</span>
                <h3 className="text-lg font-extrabold text-slate-900">{selectedSub.id}</h3>
              </div>
              <button
                onClick={() => setSelectedSub(null)}
                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold"
              >
                Close
              </button>
            </div>

            {/* Line Items List with Direct Fix Actions */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Line Level Inspection</h4>
              {selectedSub.lineItems.map((line, idx) => (
                <div 
                  key={line.id}
                  className={`p-4 rounded-xl border transition-all ${
                    line.lineStatus !== 'valid' ? 'bg-amber-50/50 border-amber-200' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold text-xs mb-2">
                    <span>Row #{idx + 1}: {line.employeeName} ({line.employeeEzid})</span>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-900">${line.lineAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                      <button
                        onClick={() => handleOpenEditLine(line)}
                        className="px-2 py-1 bg-montefiore-50 hover:bg-montefiore-100 text-montefiore-700 rounded text-[11px] font-bold border border-montefiore-200 flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" /> Edit Line
                      </button>
                      {canDeleteRecords && (
                        <button
                          onClick={() => {
                            setDeleteTarget({
                              submissionId: selectedSub.id,
                              lineItemId: line.id,
                              label: `Line ${line.id} (${line.employeeName})`
                            });
                            setDeleteReason('');
                          }}
                          className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded text-[11px] font-bold border border-rose-200 flex items-center gap-1"
                          title="Delete line item (Audit Tracked)"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1">
                    <div>Session: {line.sessionTypeName} | Date of Service: {line.dateOfService}</div>
                    <div>Units: {line.units} @ ${line.unitRate}/unit</div>
                    <div className="text-[11px] text-slate-500">
                      Cost Center: {line.costCenterAllocations.map(c => `${c.costCenterCode} (${c.percentage}%)`).join(', ')}
                    </div>
                  </div>

                  {line.exceptionMessage && (
                    <div className="mt-3 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 text-xs font-semibold flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <span className="font-bold block">Attention Required - Flag Details:</span>
                        <p className="mt-0.5">{line.exceptionMessage}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => {
                  bulkValidateSubmissions([selectedSub.id]);
                  setSelectedSub(null);
                }}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-md flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                Validate Submission & Clear Flags
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Line Modal */}
      {editingLine && selectedSub && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">Edit Line Item Fix</h3>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Assigned Units</label>
              <input
                type="number"
                value={editUnits}
                onChange={(e) => setEditUnits(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Unit Rate ($)</label>
              <input
                type="number"
                value={editRate}
                onChange={(e) => setEditRate(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Cost Center Code</label>
              <select
                value={editCostCenter}
                onChange={(e) => setEditCostCenter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold"
              >
                {costCenters.map(cc => (
                  <option key={cc.code} value={cc.code}>
                    {cc.code} - {cc.description}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setEditingLine(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveLineFix}
                className="px-5 py-2 bg-montefiore-600 text-white rounded-xl text-xs font-bold shadow-md"
              >
                Save Line Correction
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Access-Controlled & Audit-Tracked Record Deletion Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-700">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Confirm Record Deletion</h3>
                <p className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Authorized Role: {currentRole === 'admin' ? 'Administrator' : 'Compensation Reviewer'} (Audit Tracked)
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600">
              You are permanently removing <span className="font-bold text-slate-900">{deleteTarget.label}</span> from the Validation Workbench. This action will be recorded in the Audit & Compliance Log.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mandatory Deletion Reason *
              </label>
              <textarea
                rows={3}
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                placeholder="e.g. Duplicate submission entered in error; confirmed with department initiator..."
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                onClick={() => { setDeleteTarget(null); setDeleteReason(''); }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                disabled={!deleteReason.trim() || !canDeleteRecords}
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white rounded-xl text-xs font-extrabold shadow-md flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete & Log Audit
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
