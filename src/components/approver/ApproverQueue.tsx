import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SessionSubmission, SessionLineItem, CostAllocation } from '../../types';
import { 
  CheckCircle2, 
  XCircle, 
  Eye, 
  Edit3,
  Save,
  Plus,
  Trash2,
  AlertCircle, 
  Building,
  Download,
  Upload,
  Clock
} from 'lucide-react';

export const ApproverQueue: React.FC = () => {
  const { 
    currentRole, 
    submissions, 
    employees,
    sessionTypes,
    costCenters,
    approveSubmission, 
    massApproveSubmissions,
    rejectSubmission,
    approveLineItem,
    rejectLineItem,
    editApproverLineItem,
    exportDepartmentExcel,
    importWorkdayEIBFile,
    currentPayrollCycle,
    availablePayrollCycles 
  } = useApp();

  const [selectedSubId, setSelectedSubId] = useState<string | null>(null);
  const selectedSub = submissions.find(s => s.id === selectedSubId) || null;

  const [rejectingSub, setRejectingSub] = useState<SessionSubmission | null>(null);
  const [rejectComment, setRejectComment] = useState('');
  const [approveComment, setApproveComment] = useState('Reviewed & approved based on department budget alignment.');

  // Individual line item edit state
  const [editingLineId, setEditingLineId] = useState<string | null>(null);
  const [editEmployeeEzid, setEditEmployeeEzid] = useState('');
  const [editSessionTypeId, setEditSessionTypeId] = useState('');
  const [editDos, setEditDos] = useState('');
  const [editUnits, setEditUnits] = useState<number>(1);
  const [editRate, setEditRate] = useState<number>(0);
  const [editAllocations, setEditAllocations] = useState<CostAllocation[]>([]);

  // Individual line item reject state
  const [rejectingLineId, setRejectingLineId] = useState<string | null>(null);
  const [lineRejectReason, setLineRejectReason] = useState('');
  
  // Mass approval & filter state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isMassModalOpen, setIsMassModalOpen] = useState(false);
  const [massApproveComment, setMassApproveComment] = useState('Batch verified and approved across all departmental cost centers.');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [cycleFilter, setCycleFilter] = useState('ALL');

  const openReviewModal = (sub: SessionSubmission, autoEditFirstLine = false) => {
    setSelectedSubId(sub.id);
    setRejectingLineId(null);
    setLineRejectReason('');
    if (autoEditFirstLine && sub.lineItems.length > 0) {
      startEditLine(sub.lineItems[0]);
    } else {
      setEditingLineId(null);
    }
  };

  const startEditLine = (line: SessionLineItem) => {
    setEditingLineId(line.id);
    setRejectingLineId(null);
    setEditEmployeeEzid(line.employeeEzid);
    setEditSessionTypeId(line.sessionTypeId);
    setEditDos(line.dateOfService);
    setEditUnits(line.units);
    setEditRate(line.unitRate);
    setEditAllocations(
      line.costCenterAllocations.length > 0
        ? line.costCenterAllocations.map(a => ({ ...a }))
        : [{ costCenterCode: costCenters[0]?.code || 'CC-1010-CARD', percentage: 100, amount: line.lineAmount }]
    );
  };

  const handleSessionTypeChange = (newTypeId: string) => {
    setEditSessionTypeId(newTypeId);
    const st = sessionTypes.find(s => s.id === newTypeId);
    if (st) {
      setEditRate(st.defaultRate);
    }
  };

  const handleSaveLineEdit = () => {
    if (!selectedSub || !editingLineId) return;
    const totalPct = editAllocations.reduce((sum, a) => sum + Number(a.percentage || 0), 0);
    if (totalPct !== 100) return;

    const emp = employees.find(e => e.ezid === editEmployeeEzid);
    const st = sessionTypes.find(s => s.id === editSessionTypeId);
    const lineAmount = Number((editUnits * editRate).toFixed(2));

    editApproverLineItem(selectedSub.id, editingLineId, {
      employeeEzid: editEmployeeEzid,
      employeeName: emp?.name || selectedSub.lineItems.find(l => l.id === editingLineId)?.employeeName || '',
      sessionTypeId: editSessionTypeId,
      sessionTypeName: st?.name || selectedSub.lineItems.find(l => l.id === editingLineId)?.sessionTypeName || '',
      dateOfService: editDos,
      units: editUnits,
      unitRate: editRate,
      lineAmount,
      costCenterAllocations: editAllocations.map(a => ({
        costCenterCode: a.costCenterCode,
        percentage: Number(a.percentage),
        amount: Number(((lineAmount * Number(a.percentage)) / 100).toFixed(2))
      }))
    });
    setEditingLineId(null);
  };

  const handleConfirmLineReject = (lineId: string) => {
    if (!selectedSub || !lineRejectReason.trim()) return;
    rejectLineItem(selectedSub.id, lineId, lineRejectReason.trim());
    setRejectingLineId(null);
    setLineRejectReason('');
  };

  // Filter submissions by current approver role threshold and filters
  const pendingApprovals = submissions.filter((sub) => {
    if (sub.status !== 'Pending Approval') return false;

    // Role threshold filter
    if (currentRole === 'approver_manager') {
      if (sub.totalAmount > 2000) return false;
    } else if (currentRole === 'approver_vp') {
      if (sub.totalAmount <= 2000) return false;
    }

    const matchesDept = deptFilter === 'ALL' || sub.department === deptFilter;
    const matchesCycle = cycleFilter === 'ALL' || (sub.payrollCycle || currentPayrollCycle) === cycleFilter;

    return matchesDept && matchesCycle;
  });

  const handleToggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSelectAll = () => {
    if (selectedIds.length === pendingApprovals.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(pendingApprovals.map(s => s.id));
    }
  };

  const handleConfirmMassApprove = () => {
    if (selectedIds.length === 0) return;
    massApproveSubmissions(selectedIds, massApproveComment);
    setSelectedIds([]);
    setIsMassModalOpen(false);
  };

  const handleApprove = (sub: SessionSubmission) => {
    approveSubmission(sub.id, approveComment);
    setSelectedSubId(null);
  };

  const handleConfirmReject = () => {
    if (!rejectingSub) return;
    if (!rejectComment.trim()) return;
    rejectSubmission(rejectingSub.id, rejectComment);
    setRejectingSub(null);
    setRejectComment('');
    setSelectedSubId(null);
  };

  const selectedSubsData = pendingApprovals.filter(s => selectedIds.includes(s.id));
  const massTotalAmount = selectedSubsData.reduce((sum, s) => sum + s.totalAmount, 0);

  return (
    <div className="space-y-6">
      
      {/* Approver Header Banner */}
      <div className="bg-[#003769] p-6 rounded-2xl text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-slate-700/20">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-white/10 text-[#acd3c0] text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-white/20 uppercase tracking-wide">
              {currentRole === 'approver_vp' ? 'VP / SVP Approval Governance' : 'Manager / Director Approval Queue'}
            </span>
            <span className="bg-teal-500/20 text-[#acd3c0] text-xs font-bold px-2.5 py-0.5 rounded-full border border-teal-400/30">
              Active Cycle: {currentPayrollCycle}
            </span>
          </div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-white mt-1">Pending Approval Queue</h1>
          <p className="text-xs text-slate-100 mt-1 font-medium">
            {currentRole === 'approver_vp' 
              ? 'Review high-value session pay submissions (> $2,000 threshold).'
              : 'Review standard departmental session pay submissions (≤ $2,000 threshold).'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 text-right">
            <span className="text-[11px] font-bold text-slate-300 block uppercase">Submissions Pending</span>
            <span className="text-2xl font-black text-white">{pendingApprovals.length}</span>
          </div>
        </div>
      </div>

      {/* Toolbar & Mass Action Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        
        {/* Left: Department & Cycle Filters */}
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

        {/* Right: Actions (Import EIB, Mass Approve & Department Excel Export) */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <label
            className="flex items-center gap-1.5 px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl border border-indigo-200 transition-colors cursor-pointer"
            title="Import a Workday EIB (.xlsx) file into the queue"
          >
            <Upload className="w-4 h-4 text-indigo-600" />
            <span>Import EIB (.xlsx)</span>
            <input
              type="file"
              accept=".xlsx"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  importWorkdayEIBFile(file);
                  e.target.value = '';
                }
              }}
            />
          </label>

          <button
            onClick={() => exportDepartmentExcel(deptFilter === 'ALL' ? 'All' : deptFilter)}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-300 transition-colors"
            title="Download department spreadsheet for offline review"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Export Department Excel</span>
          </button>

          <button
            onClick={() => setIsMassModalOpen(true)}
            disabled={selectedIds.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:pointer-events-none text-white font-extrabold text-xs rounded-xl transition-all shadow-md shadow-emerald-600/20"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Mass Approve ({selectedIds.length}) Selected</span>
          </button>
        </div>
      </div>

      {/* Table of Submissions Awaiting Approval */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
            Submissions Requiring Action ({pendingApprovals.length})
          </h3>
        </div>

        {/* Mobile View: Cards Layout (< md) */}
        <div className="block md:hidden divide-y divide-slate-100">
          {pendingApprovals.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              No submissions pending approval for your authorization level.
            </div>
          ) : (
            pendingApprovals.map((sub) => (
              <div key={sub.id} className="p-4 space-y-3 bg-white hover:bg-slate-50/60 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#003769] text-xs">{sub.id}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    sub.totalAmount > 2000 
                      ? 'bg-purple-100 text-purple-800 border border-purple-200' 
                      : 'bg-blue-100 text-blue-800 border border-blue-200'
                  }`}>
                    {sub.requiredApprovalLevel} Required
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
                    <span className="text-slate-400 font-semibold block text-[11px]">Submission Date</span>
                    <span className="font-mono text-slate-600">{sub.submissionDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block text-[11px]">Total Amount</span>
                    <span className="font-black text-slate-900">${sub.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openReviewModal(sub)}
                      className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" /> Details
                    </button>
                    <button
                      onClick={() => openReviewModal(sub, true)}
                      className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleApprove(sub)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1 shadow-2xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => setRejectingSub(sub)}
                      className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop View: Full Data Table (>= md) */}
        <div className="hidden md:block">
          <table className="w-full text-left text-[11px] border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                <th className="px-2 py-3 w-8 text-center">
                  <input
                    type="checkbox"
                    checked={pendingApprovals.length > 0 && selectedIds.length === pendingApprovals.length}
                    onChange={handleSelectAll}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                  />
                </th>
                <th className="px-2 py-3">Submission</th>
                <th className="px-2 py-3">Initiator</th>
                <th className="px-2 py-3">Department</th>
                <th className="px-2 py-3">Date</th>
                <th className="px-2 py-3 text-right">Amount</th>
                <th className="px-2 py-3">Level</th>
                <th className="px-2 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {pendingApprovals.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    No submissions pending approval for your authorization level.
                  </td>
                </tr>
              ) : (
                pendingApprovals.map((sub) => (
                  <tr 
                    key={sub.id} 
                    className={`hover:bg-slate-50/80 transition-colors ${
                      selectedIds.includes(sub.id) ? 'bg-emerald-50/40' : ''
                    }`}
                  >
                    <td className="px-2 py-3 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(sub.id)}
                        onChange={() => handleToggleSelect(sub.id)}
                        className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                      />
                    </td>
                    <td className="px-2 py-3">
                      <div className="font-bold text-[#003769] leading-tight">{sub.id}</div>
                      <div className="font-mono text-[10px] text-slate-400">{sub.payrollCycle || currentPayrollCycle}</div>
                    </td>
                    <td className="px-2 py-3">{sub.initiatorName}</td>
                    <td className="px-2 py-3">{sub.department}</td>
                    <td className="px-2 py-3 font-mono text-slate-500 whitespace-nowrap">{sub.submissionDate}</td>
                    <td className="px-2 py-3 text-right font-extrabold text-slate-900 whitespace-nowrap">
                      ${sub.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap">
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${
                        sub.totalAmount > 2000 
                          ? 'bg-purple-100 text-purple-800 border border-purple-200' 
                          : 'bg-blue-100 text-blue-800 border border-blue-200'
                      }`}>
                        {sub.requiredApprovalLevel}
                      </span>
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => openReviewModal(sub)}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" /> Review
                        </button>
                        <button
                          onClick={() => openReviewModal(sub, true)}
                          className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1"
                          title="Edit individual request data before approving"
                        >
                          <Edit3 className="w-3 h-3" /> Edit
                        </button>
                        <button
                          onClick={() => handleApprove(sub)}
                          className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1 shadow-2xs"
                        >
                          <CheckCircle2 className="w-3 h-3" /> Approve
                        </button>
                        <button
                          onClick={() => setRejectingSub(sub)}
                          className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1"
                        >
                          <XCircle className="w-3 h-3" /> Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mass Approval Modal */}
      {isMassModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Confirm Mass Approval</h3>
                <p className="text-xs text-slate-500">
                  You are approving {selectedIds.length} submissions in a single batch action.
                </p>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Total Submissions:</span>
                <span className="font-bold text-slate-800">{selectedIds.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Dollar Exposure:</span>
                <span className="font-black text-emerald-700">${massTotalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Affected Departments:</span>
                <span className="font-semibold text-slate-800">{Array.from(new Set(selectedSubsData.map(s => s.department))).join(', ')}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Approval Remarks / Audit Comments
              </label>
              <textarea
                value={massApproveComment}
                onChange={(e) => setMassApproveComment(e.target.value)}
                rows={3}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                placeholder="Enter audit approval remarks..."
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                onClick={() => setIsMassModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmMassApprove}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
              >
                <CheckCircle2 className="w-4 h-4" />
                Confirm & Mass Approve
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Review & Individual Request Edit/Approve/Reject Modal */}
      {selectedSub && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="text-xs font-bold text-purple-700 uppercase">{selectedSub.requiredApprovalLevel} Approval Required</span>
                <h3 className="text-lg font-extrabold text-slate-900">{selectedSub.id}</h3>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="text-[11px] font-semibold text-slate-500 block">Approved / Active Total</span>
                  <span className="text-lg font-black text-slate-900">
                    ${selectedSub.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <button
                  onClick={() => { setSelectedSubId(null); setEditingLineId(null); setRejectingLineId(null); }}
                  className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-bold"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
              <div>
                <span className="text-slate-500 font-bold block">Initiator</span>
                <span className="font-semibold text-slate-800">{selectedSub.initiatorName}</span>
              </div>
              <div>
                <span className="text-slate-500 font-bold block">Department</span>
                <span className="font-semibold text-slate-800">{selectedSub.department}</span>
              </div>
              <div>
                <span className="text-slate-500 font-bold block">Submission Date</span>
                <span className="font-mono text-slate-700">{selectedSub.submissionDate}</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                  Individual Requests ({selectedSub.lineItems.length}) — Edit, Approve, or Reject Individually
                </h4>
                <div className="flex items-center gap-2 text-[11px] font-bold">
                  <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    Pending: {selectedSub.lineItems.filter(l => !l.approvalStatus || l.approvalStatus === 'Pending').length}
                  </span>
                  <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Approved: {selectedSub.lineItems.filter(l => l.approvalStatus === 'Approved').length}
                  </span>
                  <span className="text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                    Rejected: {selectedSub.lineItems.filter(l => l.approvalStatus === 'Rejected').length}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {selectedSub.lineItems.map((line, idx) => {
                  const isEditing = editingLineId === line.id;
                  const isRejecting = rejectingLineId === line.id;
                  const lineStatus = line.approvalStatus || 'Pending';
                  const allocSum = editAllocations.reduce((s, a) => s + Number(a.percentage || 0), 0);

                  return (
                    <div
                      key={line.id}
                      className={`p-3.5 rounded-xl border text-xs space-y-2.5 transition-colors ${
                        lineStatus === 'Approved'
                          ? 'border-emerald-200 bg-emerald-50/30'
                          : lineStatus === 'Rejected'
                            ? 'border-rose-200 bg-rose-50/40 opacity-80'
                            : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">
                            Row #{idx + 1}: {line.employeeName} ({line.employeeEzid})
                          </span>
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                            lineStatus === 'Approved'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : lineStatus === 'Rejected'
                                ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                          }`}>
                            {lineStatus}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`font-black text-sm ${lineStatus === 'Rejected' ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                            ${line.lineAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>

                      {!isEditing ? (
                        <>
                          <div className="text-slate-600 text-[11px] flex flex-wrap items-center justify-between gap-2">
                            <span>{line.sessionTypeName} | DOS: <span className="font-mono font-semibold">{line.dateOfService}</span></span>
                            <span className="font-semibold">{line.units} units × ${line.unitRate}/unit</span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            <span className="font-bold text-slate-700">Cost Center Allocations: </span>
                            {line.costCenterAllocations.map(c => `${c.costCenterCode} (${c.percentage}%)`).join(', ')}
                          </div>
                          {line.rejectionReason && (
                            <div className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5 font-medium">
                              <span className="font-bold">Rejection Reason:</span> {line.rejectionReason}
                            </div>
                          )}

                          {/* Per-line Action Buttons */}
                          {selectedSub.status === 'Pending Approval' && (
                            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
                              <button
                                onClick={() => startEditLine(line)}
                                className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-[11px] font-bold flex items-center gap-1"
                              >
                                <Edit3 className="w-3 h-3" /> Edit Request
                              </button>
                              {lineStatus !== 'Approved' && (
                                <button
                                  onClick={() => approveLineItem(selectedSub.id, line.id, approveComment)}
                                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1"
                                >
                                  <CheckCircle2 className="w-3 h-3" /> Approve Request
                                </button>
                              )}
                              {lineStatus !== 'Rejected' && (
                                <button
                                  onClick={() => { setRejectingLineId(line.id); setEditingLineId(null); setLineRejectReason(''); }}
                                  className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-[11px] font-bold flex items-center gap-1"
                                >
                                  <XCircle className="w-3 h-3" /> Reject Request
                                </button>
                              )}
                            </div>
                          )}

                          {/* Inline Line-Item Rejection Reason Input */}
                          {isRejecting && (
                            <div className="mt-2 p-3 bg-rose-50 border border-rose-200 rounded-xl space-y-2">
                              <label className="block text-[11px] font-bold text-rose-900">
                                Reason for rejecting this individual request:
                              </label>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={lineRejectReason}
                                  onChange={(e) => setLineRejectReason(e.target.value)}
                                  placeholder="e.g. Incorrect unit count or unapproved shift..."
                                  className="flex-1 bg-white border border-rose-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-hidden"
                                />
                                <button
                                  onClick={() => setRejectingLineId(null)}
                                  className="px-3 py-1.5 bg-white text-slate-600 border border-slate-200 rounded-lg text-[11px] font-bold"
                                >
                                  Cancel
                                </button>
                                <button
                                  disabled={!lineRejectReason.trim()}
                                  onClick={() => handleConfirmLineReject(line.id)}
                                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white rounded-lg text-[11px] font-bold"
                                >
                                  Confirm Reject
                                </button>
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        /* Inline Line-Item Edit Form */
                        <div className="p-3 bg-blue-50/50 border border-blue-200 rounded-xl space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-extrabold text-blue-900 uppercase">Editing Request {line.id}</span>
                            <span className="text-xs font-black text-blue-900">
                              New Line Total: ${(editUnits * editRate).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">Employee</label>
                              <select
                                value={editEmployeeEzid}
                                onChange={(e) => setEditEmployeeEzid(e.target.value)}
                                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                              >
                                {employees.map(emp => (
                                  <option key={emp.ezid} value={emp.ezid}>{emp.name} ({emp.ezid})</option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">Session Type</label>
                              <select
                                value={editSessionTypeId}
                                onChange={(e) => handleSessionTypeChange(e.target.value)}
                                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                              >
                                {sessionTypes.map(st => (
                                  <option key={st.id} value={st.id}>{st.name} (${st.defaultRate})</option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">Date of Service</label>
                              <input
                                type="date"
                                value={editDos}
                                onChange={(e) => setEditDos(e.target.value)}
                                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">Units</label>
                              <input
                                type="number"
                                min={0.5}
                                step={0.5}
                                value={editUnits}
                                onChange={(e) => setEditUnits(Number(e.target.value) || 0)}
                                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">Unit Rate ($)</label>
                              <input
                                type="number"
                                min={0}
                                step={1}
                                value={editRate}
                                onChange={(e) => setEditRate(Number(e.target.value) || 0)}
                                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold"
                              />
                            </div>
                          </div>

                          {/* Cost Center Allocations */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <label className="text-[10px] font-bold text-slate-600">
                                Cost Center Allocation (Total: {allocSum}% {allocSum !== 100 && <span className="text-rose-600">— must equal 100%</span>})
                              </label>
                              <button
                                type="button"
                                onClick={() => setEditAllocations([...editAllocations, { costCenterCode: costCenters[0]?.code || 'CC-1010-CARD', percentage: 0, amount: 0 }])}
                                className="text-[10px] font-bold text-blue-700 hover:underline flex items-center gap-0.5"
                              >
                                <Plus className="w-3 h-3" /> Add Split
                              </button>
                            </div>

                            {editAllocations.map((alloc, aIdx) => (
                              <div key={aIdx} className="flex items-center gap-2">
                                <select
                                  value={alloc.costCenterCode}
                                  onChange={(e) => {
                                    const next = [...editAllocations];
                                    next[aIdx] = { ...next[aIdx], costCenterCode: e.target.value };
                                    setEditAllocations(next);
                                  }}
                                  className="flex-1 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                                >
                                  {costCenters.filter(c => c.active).map(cc => (
                                    <option key={cc.code} value={cc.code}>{cc.code} — {cc.description}</option>
                                  ))}
                                </select>
                                <input
                                  type="number"
                                  min={0}
                                  max={100}
                                  value={alloc.percentage}
                                  onChange={(e) => {
                                    const next = [...editAllocations];
                                    next[aIdx] = { ...next[aIdx], percentage: Number(e.target.value) || 0 };
                                    setEditAllocations(next);
                                  }}
                                  className="w-20 bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-bold text-right"
                                />
                                <span className="text-xs font-bold text-slate-500">%</span>
                                {editAllocations.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => setEditAllocations(editAllocations.filter((_, i) => i !== aIdx))}
                                    className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>

                          <div className="flex items-center justify-end gap-2 pt-2 border-t border-blue-200">
                            <button
                              type="button"
                              onClick={() => setEditingLineId(null)}
                              className="px-3 py-1.5 bg-white text-slate-700 border border-slate-300 rounded-lg text-[11px] font-bold"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={allocSum !== 100 || editUnits <= 0}
                              onClick={handleSaveLineEdit}
                              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-lg text-[11px] font-bold flex items-center gap-1"
                            >
                              <Save className="w-3.5 h-3.5" /> Save Changes
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Approval Comment (Optional)</label>
              <input
                type="text"
                value={approveComment}
                onChange={(e) => setApproveComment(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800"
              />
            </div>

            <div className="pt-3 border-t border-slate-200 flex justify-end gap-3">
              <button
                onClick={() => setRejectingSub(selectedSub)}
                className="px-4 py-2 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold"
              >
                Reject Entire Submission
              </button>
              <button
                onClick={() => handleApprove(selectedSub)}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md"
              >
                Approve All Pending & Finalize
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mandatory Rejection Comment Modal */}
      {rejectingSub && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertCircle className="w-6 h-6" />
              <h3 className="text-base font-extrabold text-slate-900">Rejection Reason Mandatory</h3>
            </div>

            <p className="text-xs text-slate-600 font-medium">
              Please enter a mandatory rejection comment explaining why submission <span className="font-bold text-slate-900">{rejectingSub.id}</span> is being returned to the initiator.
            </p>

            <textarea
              rows={3}
              placeholder="e.g. Rate override requires departmental approval documentation; missing cost center confirmation..."
              value={rejectComment}
              onChange={(e) => setRejectComment(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => { setRejectingSub(null); setRejectComment(''); }}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                disabled={!rejectComment.trim()}
                onClick={handleConfirmReject}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white rounded-xl text-xs font-extrabold shadow-md"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
