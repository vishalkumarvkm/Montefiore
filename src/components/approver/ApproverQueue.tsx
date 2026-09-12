import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SessionSubmission } from '../../types';
import { 
  CheckCircle2, 
  XCircle, 
  Eye, 
  ShieldCheck, 
  AlertCircle, 
  DollarSign, 
  Calendar,
  Building,
  User,
  Download,
  CheckSquare,
  Square,
  Layers,
  Clock,
  Filter
} from 'lucide-react';

export const ApproverQueue: React.FC = () => {
  const { 
    currentRole, 
    submissions, 
    approveSubmission, 
    massApproveSubmissions,
    rejectSubmission,
    exportDepartmentExcel,
    currentPayrollCycle,
    availablePayrollCycles 
  } = useApp();

  const [selectedSub, setSelectedSub] = useState<SessionSubmission | null>(null);
  const [rejectingSub, setRejectingSub] = useState<SessionSubmission | null>(null);
  const [rejectComment, setRejectComment] = useState('');
  const [approveComment, setApproveComment] = useState('Reviewed & approved based on department budget alignment.');
  
  // Mass approval & filter state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isMassModalOpen, setIsMassModalOpen] = useState(false);
  const [massApproveComment, setMassApproveComment] = useState('Batch verified and approved across all departmental cost centers.');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [cycleFilter, setCycleFilter] = useState('ALL');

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
    setSelectedSub(null);
  };

  const handleConfirmReject = () => {
    if (!rejectingSub) return;
    if (!rejectComment.trim()) return;
    rejectSubmission(rejectingSub.id, rejectComment);
    setRejectingSub(null);
    setRejectComment('');
    setSelectedSub(null);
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

        {/* Right: Actions (Mass Approve & Department Excel Export) */}
        <div className="flex items-center gap-2.5 flex-wrap">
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
                  <button
                    onClick={() => setSelectedSub(sub)}
                    className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> Details
                  </button>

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
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[850px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider whitespace-nowrap">
                <th className="p-3.5 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={pendingApprovals.length > 0 && selectedIds.length === pendingApprovals.length}
                    onChange={handleSelectAll}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                  />
                </th>
                <th className="p-3.5">Submission ID</th>
                <th className="p-3.5">Payroll Cycle</th>
                <th className="p-3.5">Initiator</th>
                <th className="p-3.5">Department</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5 text-right">Total Amount</th>
                <th className="p-3.5">Threshold Level</th>
                <th className="p-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {pendingApprovals.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400">
                    No submissions pending approval for your authorization level.
                  </td>
                </tr>
              ) : (
                pendingApprovals.map((sub) => (
                  <tr 
                    key={sub.id} 
                    className={`hover:bg-slate-50/80 transition-colors whitespace-nowrap ${
                      selectedIds.includes(sub.id) ? 'bg-emerald-50/40' : ''
                    }`}
                  >
                    <td className="p-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(sub.id)}
                        onChange={() => handleToggleSelect(sub.id)}
                        className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                      />
                    </td>
                    <td className="p-3.5 font-bold text-[#003769]">{sub.id}</td>
                    <td className="p-3.5 font-mono text-slate-600 font-semibold">{sub.payrollCycle || currentPayrollCycle}</td>
                    <td className="p-3.5">{sub.initiatorName}</td>
                    <td className="p-3.5">{sub.department}</td>
                    <td className="p-3.5 font-mono text-slate-500">{sub.submissionDate}</td>
                    <td className="p-3.5 text-right font-extrabold text-slate-900">
                      ${sub.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-3.5">
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                        sub.totalAmount > 2000 
                          ? 'bg-purple-100 text-purple-800 border border-purple-200' 
                          : 'bg-blue-100 text-blue-800 border border-blue-200'
                      }`}>
                        {sub.requiredApprovalLevel}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setSelectedSub(sub)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" /> Review
                        </button>
                        <button
                          onClick={() => handleApprove(sub)}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1 shadow-2xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => setRejectingSub(sub)}
                          className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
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

      {/* Detail Review Modal */}
      {selectedSub && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-3xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="text-xs font-bold text-purple-700 uppercase">{selectedSub.requiredApprovalLevel} Approval Required</span>
                <h3 className="text-lg font-extrabold text-slate-900">{selectedSub.id}</h3>
              </div>
              <span className="text-lg font-black text-slate-900">
                ${selectedSub.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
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
              <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-2">Line Item Audit & Funding Split</h4>
              <div className="space-y-2">
                {selectedSub.lineItems.map((line, idx) => (
                  <div key={line.id} className="p-3 rounded-xl border border-slate-200 bg-white text-xs space-y-1.5">
                    <div className="flex items-center justify-between font-bold">
                      <span>Row #{idx + 1}: {line.employeeName} ({line.employeeEzid})</span>
                      <span className="text-slate-900">${line.lineAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="text-slate-600 text-[11px] flex items-center justify-between">
                      <span>{line.sessionTypeName} | DOS: {line.dateOfService}</span>
                      <span>{line.units} units × ${line.unitRate}/unit</span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      <span className="font-bold text-slate-700">Cost Center Allocations: </span>
                      {line.costCenterAllocations.map(c => `${c.costCenterCode} (${c.percentage}%)`).join(', ')}
                    </div>
                  </div>
                ))}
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
                Reject Request
              </button>
              <button
                onClick={() => handleApprove(selectedSub)}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md"
              >
                Approve Submission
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
