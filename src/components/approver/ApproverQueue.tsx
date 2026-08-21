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
  User
} from 'lucide-react';

export const ApproverQueue: React.FC = () => {
  const { currentRole, submissions, approveSubmission, rejectSubmission } = useApp();

  const [selectedSub, setSelectedSub] = useState<SessionSubmission | null>(null);
  const [rejectingSub, setRejectingSub] = useState<SessionSubmission | null>(null);
  const [rejectComment, setRejectComment] = useState('');
  const [approveComment, setApproveComment] = useState('Reviewed & approved based on department budget alignment.');

  // Filter submissions by current approver role threshold
  const pendingApprovals = submissions.filter((sub) => {
    if (sub.status !== 'Pending Approval') return false;

    if (currentRole === 'approver_manager') {
      return sub.totalAmount <= 2000;
    } else if (currentRole === 'approver_vp') {
      return sub.totalAmount > 2000;
    }
    return true; // Admin or Reviewer sees all
  });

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

  return (
    <div className="space-y-6">
      
      {/* Approver Header Banner */}
      <div className="bg-[#003769] p-6 rounded-2xl text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-slate-700/20">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-white/10 text-[#acd3c0] text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-white/20 uppercase tracking-wide">
              {currentRole === 'approver_vp' ? 'VP / SVP Approval Governance' : 'Manager / Director Approval Queue'}
            </span>
          </div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-white mt-1">Pending Approval Queue</h1>
          <p className="text-xs text-slate-100 mt-1 font-medium">
            {currentRole === 'approver_vp' 
              ? 'Review high-value session pay submissions (> $2,000 threshold).'
              : 'Review standard departmental session pay submissions (≤ $2,000 threshold).'}
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 text-right">
          <span className="text-[11px] font-bold text-slate-300 block uppercase">Submissions Pending</span>
          <span className="text-2xl font-black text-white">{pendingApprovals.length}</span>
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
          <table className="w-full text-left text-xs border-collapse min-w-[750px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider whitespace-nowrap">
                <th className="p-3.5">Submission ID</th>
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
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    No submissions pending approval for your authorization level.
                  </td>
                </tr>
              ) : (
                pendingApprovals.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors whitespace-nowrap">
                    <td className="p-3.5 font-bold text-montefiore-700">{sub.id}</td>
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
