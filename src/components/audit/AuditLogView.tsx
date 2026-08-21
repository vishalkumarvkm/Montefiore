import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AuditLogEntry } from '../../types';
import { 
  History, 
  Search, 
  Download, 
  Filter, 
  ShieldCheck, 
  Eye, 
  FileText,
  User,
  Calendar
} from 'lucide-react';

export const AuditLogView: React.FC = () => {
  const { auditLogs } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);

  const filteredLogs = auditLogs.filter((log) => {
    const matchesSearch = 
      log.submissionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.actor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAction = actionFilter === 'ALL' || log.action === actionFilter;

    return matchesSearch && matchesAction;
  });

  // Client-side CSV Exporter
  const handleExportCSV = () => {
    const headers = ['Audit ID', 'Timestamp', 'Actor', 'Role', 'Action', 'Submission ID', 'Details'];
    const rows = filteredLogs.map(l => [
      l.id,
      l.timestamp,
      `"${l.actor}"`,
      `"${l.role}"`,
      l.action,
      l.submissionId,
      `"${l.details.replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Montefiore_SPAA_Audit_Trail_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-[#003769] p-6 rounded-2xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-700/20">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-white/10 text-[#acd3c0] text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-white/20 uppercase tracking-wide">
              Immutable Governance Log
            </span>
          </div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-white mt-1">Audit & Compliance Trail</h1>
          <p className="text-xs text-slate-100 mt-1 font-medium">
            Centralized timestamped audit log of every submission, approval, exception resolution, and Workday posting.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white rounded-xl text-xs font-extrabold shadow-md transition-all active:scale-98 flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Export Audit Log (CSV)
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Actor, Submission ID, or detail text..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-montefiore-500"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-bold text-slate-600">Action Type:</span>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800"
            >
              <option value="ALL">All Actions</option>
              <option value="SUBMISSION_CREATED">Submission Created</option>
              <option value="SUBMISSION_APPROVED">Submission Approved</option>
              <option value="SUBMISSION_REJECTED">Submission Rejected</option>
              <option value="EXCEPTION_FLAGGED">Exception Flagged</option>
              <option value="EXCEPTION_RESOLVED">Exception Resolved</option>
              <option value="SUBMISSION_VALIDATED">Submission Validated</option>
              <option value="EIB_BATCH_GENERATED">EIB Batch Generated</option>
              <option value="PRODUCTION_POSTED">Posted to Production</option>
              <option value="RECONCILIATION_RESOLVED">Reconciliation Resolved</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Audit Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <History className="w-4 h-4 text-montefiore-600" />
            System Audit Log ({filteredLogs.length} Events)
          </h3>
        </div>

        {/* Mobile View: Cards Layout (< md) */}
        <div className="block md:hidden divide-y divide-slate-100">
          {filteredLogs.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              No audit log records match the search filter.
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div key={log.id} className="p-4 space-y-2 bg-white hover:bg-slate-50/60 transition-colors text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-slate-600">{log.id}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                    {log.role}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-500 font-mono text-[11px]">
                  <span>{log.timestamp}</span>
                  {log.submissionId && <span className="font-bold text-[#003769]">{log.submissionId}</span>}
                </div>

                <div className="font-bold text-slate-900">{log.actor}</div>
                <div className="text-slate-600 text-[11px] bg-slate-50 p-2 rounded-lg border border-slate-200">{log.details}</div>
              </div>
            ))
          )}
        </div>

        {/* Desktop View: Full Data Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[850px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider whitespace-nowrap">
                <th className="p-3.5">Log ID</th>
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">Actor</th>
                <th className="p-3.5">Role</th>
                <th className="p-3.5">Action Event</th>
                <th className="p-3.5">Affected Submission</th>
                <th className="p-3.5">Details</th>
                <th className="p-3.5 text-center">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    No audit log records match the search filter.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition-colors whitespace-nowrap">
                    <td className="p-3.5 font-mono font-bold text-slate-600">{log.id}</td>
                    <td className="p-3.5 font-mono text-slate-500">{log.timestamp}</td>
                    <td className="p-3.5 font-semibold text-slate-900">{log.actor}</td>
                    <td className="p-3.5">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {log.role}
                      </span>
                    </td>
                    <td className="p-3.5"><span className="font-mono text-[11px] font-bold text-[#003769]">{log.action}</span></td>
                    <td className="p-3.5 font-mono font-bold text-[#003769]">{log.submissionId || '-'}</td>
                    <td className="p-3.5 max-w-xs truncate" title={log.details}>{log.details}</td>
                    <td className="p-3.5 text-center">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold transition-colors inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase">Audit Entry Detail</span>
                <h3 className="text-base font-extrabold text-slate-900">{selectedLog.id}</h3>
              </div>
              <span className="font-mono text-xs font-bold text-montefiore-700 bg-montefiore-50 px-2.5 py-1 rounded-lg">
                {selectedLog.action}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="font-bold text-slate-500 block">Timestamp</span>
                <span className="font-mono text-slate-800">{selectedLog.timestamp}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 block">Actor & Role</span>
                <span className="font-semibold text-slate-900">{selectedLog.actor} ({selectedLog.role})</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 block">Affected Submission</span>
                <span className="font-bold text-teal-700">{selectedLog.submissionId}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 block">Complete Event Description</span>
                <p className="mt-1 p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-800 leading-relaxed font-medium">
                  {selectedLog.details}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
