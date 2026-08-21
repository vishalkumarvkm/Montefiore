import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SessionSubmission } from '../../types';
import { NewSubmissionModal } from './NewSubmissionModal';
import { 
  Plus, 
  Search, 
  Filter, 
  FileText, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Eye, 
  DollarSign, 
  Building2,
  Calendar,
  Layers,
  TrendingUp,
  PieChart as PieIcon,
  BarChart3
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';

export const InitiatorDashboard: React.FC = () => {
  const { submissions, currentRole } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSub, setSelectedSub] = useState<SessionSubmission | null>(null);

  // Filter submissions
  const filteredSubmissions = submissions.filter((sub) => {
    const matchesSearch = 
      sub.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.initiatorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.department.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || sub.status === statusFilter;
    const matchesDept = deptFilter === 'ALL' || sub.department === deptFilter;

    return matchesSearch && matchesStatus && matchesDept;
  });

  const totalCount = submissions.length;
  const totalSpend = submissions.reduce((acc, s) => acc + s.totalAmount, 0);

  const pendingSubmissions = submissions.filter(s => s.status === 'Pending Approval');
  const pendingCount = pendingSubmissions.length;
  const pendingAmount = pendingSubmissions.reduce((acc, s) => acc + s.totalAmount, 0);

  const approvedSubmissions = submissions.filter(s => s.status === 'Approved' || s.status === 'Validated' || s.status === 'Posted to Production' || s.status === 'Reconciled');
  const approvedCount = approvedSubmissions.length;
  const approvedAmount = approvedSubmissions.reduce((acc, s) => acc + s.totalAmount, 0);

  const exceptionSubmissions = submissions.filter(s => s.status === 'Exception');
  const exceptionCount = exceptionSubmissions.length;
  const exceptionAmount = exceptionSubmissions.reduce((acc, s) => acc + s.totalAmount, 0);

  // Department Spend Analytics Data
  const deptSpendMap: Record<string, number> = {};
  submissions.forEach((sub) => {
    deptSpendMap[sub.department] = (deptSpendMap[sub.department] || 0) + sub.totalAmount;
  });

  const deptChartData = Object.keys(deptSpendMap).map((dept) => ({
    name: dept,
    amount: deptSpendMap[dept],
  }));

  // Status Distribution Data
  const statusCounts: Record<string, number> = {};
  submissions.forEach((sub) => {
    statusCounts[sub.status] = (statusCounts[sub.status] || 0) + 1;
  });

  const statusPieData = [
    { name: 'Pending Approval', value: statusCounts['Pending Approval'] || 0, color: '#f59e0b' },
    { name: 'Approved / Validated', value: (statusCounts['Approved'] || 0) + (statusCounts['Validated'] || 0), color: '#009480' },
    { name: 'Exception Flagged', value: statusCounts['Exception'] || 0, color: '#e11d48' },
    { name: 'Workday Production', value: (statusCounts['Posted to Production'] || 0) + (statusCounts['Reconciled'] || 0), color: '#003769' },
  ].filter(d => d.value > 0);

  const getStatusBadge = (status: SessionSubmission['status']) => {
    const styles: Record<SessionSubmission['status'], string> = {
      Draft: 'badge-draft',
      Submitted: 'badge-pending',
      'Pending Approval': 'badge-pending',
      Approved: 'badge-approved',
      Rejected: 'badge-exception',
      Validated: 'badge-validated',
      Exception: 'badge-exception',
      'In EIB Batch': 'badge-eib',
      'Uploaded to Sandbox': 'badge-approved',
      'Sandbox Error': 'badge-sandbox-error',
      'Posted to Production': 'badge-production',
      Reconciled: 'badge-reconciled',
    };

    return (
      <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full ${styles[status]}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Executive Overview Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[#003769] p-6 rounded-2xl text-white shadow-xl relative overflow-hidden border border-slate-700/20">
        <div className="space-y-1.5 relative z-10">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-sans font-extrabold uppercase tracking-wider text-[#acd3c0] bg-white/10 px-2.5 py-0.5 rounded-full border border-white/20">
              Compensation Operations & Analytics
            </span>
          </div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-white">Submissions Overview</h1>
          <p className="text-xs text-slate-100 font-sans font-medium max-w-xl leading-relaxed">
            Real-time visibility into biweekly session pay, departmental spend allocations, approval governance, and Workday EIB batch readiness.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-3 bg-[#009480] hover:bg-[#008371] text-white rounded-xl text-xs font-sans font-extrabold shadow-md transition-all active:scale-98 flex items-center justify-center gap-2 self-start md:self-auto relative z-10 border border-white/20"
        >
          <Plus className="w-4 h-4" />
          New Session Pay Request
        </button>
      </div>

      {/* Executive KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Active Queue</span>
            <FileText className="w-4 h-4 text-[#003769]" />
          </div>
          <p className="text-2xl font-black text-slate-900">{totalCount} <span className="text-xs font-semibold text-slate-500">records</span></p>
          <span className="text-xs font-extrabold text-[#003769] mt-1 block">
            ${totalSpend.toLocaleString('en-US', { minimumFractionDigits: 2 })} total volume
          </span>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-amber-600 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Pending Approval</span>
            <Clock className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-slate-900">{pendingCount} <span className="text-xs font-semibold text-slate-500">records</span></p>
          <span className="text-xs font-extrabold text-amber-700 mt-1 block">
            ${pendingAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} awaiting signoff
          </span>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-teal-600 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Approved / Validated</span>
            <CheckCircle2 className="w-4 h-4 text-[#009480]" />
          </div>
          <p className="text-2xl font-black text-slate-900">{approvedCount} <span className="text-xs font-semibold text-slate-500">records</span></p>
          <span className="text-xs font-extrabold text-[#009480] mt-1 block">
            ${approvedAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} batch ready
          </span>
        </div>

        {/* Card 4 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-rose-600 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Flagged Exceptions</span>
            <AlertTriangle className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-slate-900">{exceptionCount} <span className="text-xs font-semibold text-slate-500">records</span></p>
          <span className="text-xs font-extrabold text-rose-700 mt-1 block">
            ${exceptionAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} under review
          </span>
        </div>

      </div>

      {/* Analytics Visual Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Departmental Spend Bar Chart (Left 2 cols) */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#003769]" />
              <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                Departmental Session Pay Distribution ($)
              </h3>
            </div>
            <span className="text-[11px] font-bold text-slate-400">Current Biweekly Cycle</span>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 700 }} angle={-15} textAnchor="end" />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(val: number) => `$${val.toLocaleString()}`} />
                <Bar dataKey="amount" fill="#003769" radius={[6, 6, 0, 0]}>
                  {deptChartData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={idx % 2 === 0 ? '#003769' : '#009480'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution Pie Chart (Right 1 col) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-[#009480]" />
              <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                Queue Status Breakdown
              </h3>
            </div>
          </div>

          <div className="h-52 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {statusPieData.map((entry, index) => (
                    <Cell key={`pie-cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold pt-1 border-t border-slate-100">
            {statusPieData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }}></span>
                <span className="text-slate-600 truncate">{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search submissions by ID, Initiator Name, or Department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003769]"
          />
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-bold text-slate-600">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800"
            >
              <option value="ALL">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Pending Approval">Pending Approval</option>
              <option value="Approved">Approved</option>
              <option value="Exception">Exception</option>
              <option value="Validated">Validated</option>
              <option value="Posted to Production">Posted to Production</option>
              <option value="Reconciled">Reconciled</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-bold text-slate-600">Dept:</span>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800"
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
      </div>

      {/* Submissions Directory Table Container */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
            Active Submissions Directory ({filteredSubmissions.length} Records)
          </h3>
        </div>

        {/* Mobile View: Cards Layout (< md) */}
        <div className="block md:hidden divide-y divide-slate-100">
          {filteredSubmissions.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              No submissions found matching criteria.
            </div>
          ) : (
            filteredSubmissions.map((sub) => (
              <div key={sub.id} className="p-4 space-y-3 bg-white hover:bg-slate-50/60 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#003769] text-xs">{sub.id}</span>
                  {getStatusBadge(sub.status)}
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

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    sub.requiredApprovalLevel === 'VP/SVP'
                      ? 'bg-purple-50 text-purple-800 border border-purple-200'
                      : 'bg-blue-50 text-blue-800 border border-blue-200'
                  }`}>
                    {sub.requiredApprovalLevel} Required
                  </span>

                  <button
                    onClick={() => setSelectedSub(sub)}
                    className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Details
                  </button>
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
                <th className="p-3.5">Submission ID</th>
                <th className="p-3.5">Initiator</th>
                <th className="p-3.5">Department</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5 text-right">Total Amount</th>
                <th className="p-3.5">Approval Level</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    No submissions found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors whitespace-nowrap">
                    <td className="p-3.5 font-bold text-[#003769]">{sub.id}</td>
                    <td className="p-3.5">{sub.initiatorName}</td>
                    <td className="p-3.5">{sub.department}</td>
                    <td className="p-3.5 font-mono text-slate-500">{sub.submissionDate}</td>
                    <td className="p-3.5 text-right font-extrabold text-slate-900">
                      ${sub.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-3.5">
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                        sub.requiredApprovalLevel === 'VP/SVP'
                          ? 'bg-purple-50 text-purple-800 border border-purple-200'
                          : 'bg-blue-50 text-blue-800 border border-blue-200'
                      }`}>
                        {sub.requiredApprovalLevel}
                      </span>
                    </td>
                    <td className="p-3.5">{getStatusBadge(sub.status)}</td>
                    <td className="p-3.5 text-center">
                      <button
                        onClick={() => setSelectedSub(sub)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold transition-colors inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Submission Modal */}
      <NewSubmissionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

      {/* Detail Inspection Drawer / Modal */}
      {selectedSub && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-3xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase">Submission Detail</span>
                <h3 className="text-lg font-extrabold text-slate-900">{selectedSub.id}</h3>
              </div>
              {getStatusBadge(selectedSub.status)}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
              <div>
                <span className="text-slate-500 font-bold block">Initiator</span>
                <span className="font-semibold text-slate-800">{selectedSub.initiatorName}</span>
              </div>
              <div>
                <span className="text-slate-500 font-bold block">Department</span>
                <span className="font-semibold text-slate-800">{selectedSub.department}</span>
              </div>
              <div>
                <span className="text-slate-500 font-bold block">Total Amount</span>
                <span className="font-extrabold text-slate-900">${selectedSub.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
              <div>
                <span className="text-slate-500 font-bold block">Approval Requirement</span>
                <span className="font-semibold text-purple-700">{selectedSub.requiredApprovalLevel}</span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-2">Line Items Breakdown</h4>
              <div className="space-y-2">
                {selectedSub.lineItems.map((line, idx) => (
                  <div key={line.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs space-y-2">
                    <div className="flex items-center justify-between font-bold">
                      <span>Row #{idx + 1}: {line.employeeName} ({line.employeeEzid})</span>
                      <span className="text-slate-900">${line.lineAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600 text-[11px]">
                      <span>{line.sessionTypeName} | DOS: {line.dateOfService}</span>
                      <span>{line.units} units @ ${line.unitRate}/unit</span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      <span className="font-bold">Allocations: </span>
                      {line.costCenterAllocations.map(c => `${c.costCenterCode} (${c.percentage}%)`).join(', ')}
                    </div>
                    {line.exceptionMessage && (
                      <div className="p-2 rounded bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-semibold">
                        {line.exceptionMessage}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {selectedSub.approvalComments && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900">
                <span className="font-bold block mb-1">Approver Comment:</span>
                <p>{selectedSub.approvalComments}</p>
              </div>
            )}

            <div className="pt-3 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedSub(null)}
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
