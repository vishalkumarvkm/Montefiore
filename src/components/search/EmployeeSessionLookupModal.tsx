import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  X, 
  Search, 
  User, 
  Calendar, 
  DollarSign, 
  CheckCircle2, 
  AlertTriangle, 
  Download, 
  Clock, 
  FileSpreadsheet,
  Building,
  Briefcase
} from 'lucide-react';

export const EmployeeSessionLookupModal: React.FC = () => {
  const { 
    isEmployeeSearchModalOpen, 
    setIsEmployeeSearchModalOpen, 
    employees, 
    submissions,
    currentPayrollCycle 
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEzid, setSelectedEzid] = useState<string>('EZ10092'); // Default to Dr. Sarah Jenkins for demo
  const [asOfDate, setAsOfDate] = useState<string>(new Date().toISOString().substring(0, 10));

  // Matching employees for the search query
  const matchingEmployees = employees.filter(emp => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return emp.name.toLowerCase().includes(q) || emp.ezid.toLowerCase().includes(q) || emp.department.toLowerCase().includes(q);
  });

  const selectedEmployee = employees.find(e => e.ezid === selectedEzid) || employees[0];

  // Extract all session line items for this employee as of the date
  const employeeSessions = useMemo(() => {
    if (!selectedEmployee) return [];

    const results: Array<{
      submissionId: string;
      payrollCycle: string;
      submissionDate: string;
      submissionStatus: string;
      lineId: string;
      dateOfService: string;
      sessionTypeName: string;
      orgUnit: string;
      units: number;
      unitRate: number;
      lineAmount: number;
      costCenters: string;
      lineStatus: string;
      exceptionMessage?: string;
    }> = [];

    submissions.forEach(sub => {
      sub.lineItems.forEach(line => {
        if (line.employeeEzid === selectedEmployee.ezid) {
          // Check as-of date filter (only sessions up to the selected date)
          if (!asOfDate || line.dateOfService <= asOfDate) {
            results.push({
              submissionId: sub.id,
              payrollCycle: sub.payrollCycle || 'Current Cycle',
              submissionDate: sub.submissionDate,
              submissionStatus: sub.status,
              lineId: line.id,
              dateOfService: line.dateOfService,
              sessionTypeName: line.sessionTypeName,
              orgUnit: line.orgUnit,
              units: line.units,
              unitRate: line.unitRate,
              lineAmount: line.lineAmount,
              costCenters: line.costCenterAllocations.map(c => `${c.costCenterCode} (${c.percentage}%)`).join(', '),
              lineStatus: line.lineStatus,
              exceptionMessage: line.exceptionMessage
            });
          }
        }
      });
    });

    return results.sort((a, b) => b.dateOfService.localeCompare(a.dateOfService));
  }, [submissions, selectedEmployee, asOfDate]);

  // Aggregate stats
  const totalAmount = employeeSessions.reduce((acc, s) => acc + s.lineAmount, 0);
  const totalUnits = employeeSessions.reduce((acc, s) => acc + s.units, 0);
  const approvedAmount = employeeSessions
    .filter(s => ['Approved', 'Validated', 'In EIB Batch', 'Posted to Production', 'Reconciled'].includes(s.submissionStatus))
    .reduce((acc, s) => acc + s.lineAmount, 0);
  const pendingAmount = employeeSessions
    .filter(s => ['Pending Approval', 'Draft'].includes(s.submissionStatus))
    .reduce((acc, s) => acc + s.lineAmount, 0);
  const attentionCount = employeeSessions.filter(s => s.lineStatus !== 'valid' || s.submissionStatus === 'Exception' || s.submissionStatus === 'Attention Required').length;

  const exportEmployeeCSV = () => {
    if (employeeSessions.length === 0) return;

    const headers = [
      'Employee EZID',
      'Employee Name',
      'Department',
      'Employment Status',
      'Submission ID',
      'Payroll Cycle',
      'Date of Service',
      'Session Type',
      'Units',
      'Unit Rate ($)',
      'Line Total ($)',
      'Cost Centers',
      'Submission Status',
      'Line Status',
      'Notes'
    ];

    const rows = employeeSessions.map(s => [
      selectedEmployee.ezid,
      selectedEmployee.name,
      selectedEmployee.department,
      selectedEmployee.status,
      s.submissionId,
      s.payrollCycle,
      s.dateOfService,
      s.sessionTypeName,
      s.units,
      s.unitRate.toFixed(2),
      s.lineAmount.toFixed(2),
      s.costCenters,
      s.submissionStatus === 'Exception' ? 'Attention Required' : s.submissionStatus,
      s.lineStatus,
      s.exceptionMessage || ''
    ]);

    const csvContent = [
      headers.map(h => `"${String(h).replace(/"/g, '""')}"`).join(','),
      ...rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
    ].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Montefiore_SessionPay_${selectedEmployee.ezid}_AsOf_${asOfDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!isEmployeeSearchModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] shadow-2xl flex flex-col overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="p-5 sm:p-6 bg-brand-navy text-white flex items-center justify-between shrink-0 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/10 text-brand-mint border border-white/20 flex items-center justify-center shadow-inner">
              <Search className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-serif font-bold tracking-tight text-white flex items-center gap-2">
                Employee Session Pay Lookup
                <span className="text-[11px] font-sans font-medium px-2 py-0.5 rounded-full bg-blue-500/20 text-brand-mint border border-blue-400/30">
                  Real-Time History
                </span>
              </h2>
              <p className="text-xs text-brand-mint/90 font-sans">
                Review all Session Pay & Biweekly Bonus services per physician as of the current date
              </p>
            </div>
          </div>
          
          <button
            onClick={() => setIsEmployeeSearchModalOpen(false)}
            className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar & As-Of Date Filter */}
        <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-1 flex-wrap items-center gap-2 sm:gap-3 min-w-[280px]">
              
              {/* Typeahead Search Input */}
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter doctor by name, EZID, or department..."
                  className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                />
              </div>

              {/* Employee Selector Dropdown */}
              <select
                value={selectedEzid}
                onChange={(e) => setSelectedEzid(e.target.value)}
                className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-hidden max-w-[260px]"
              >
                {matchingEmployees.map(e => (
                  <option key={e.ezid} value={e.ezid}>
                    {e.ezid} - {e.name} ({e.department}) {e.status === 'Terminated' ? ' [TERMINATED]' : ''}
                  </option>
                ))}
              </select>

              {/* As Of Date Input */}
              <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 shadow-2xs">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>As of Date:</span>
                <input
                  type="date"
                  value={asOfDate}
                  onChange={(e) => setAsOfDate(e.target.value)}
                  className="bg-transparent font-semibold text-brand-navy focus:outline-hidden cursor-pointer"
                />
              </div>
            </div>

            {/* Export CSV Button */}
            <button
              onClick={exportEmployeeCSV}
              disabled={employeeSessions.length === 0}
              className="flex items-center gap-2 px-4 py-2 bg-brand-navy hover:bg-slate-800 disabled:opacity-50 text-white font-medium text-xs rounded-lg transition-colors shadow-2xs"
            >
              <Download className="w-4 h-4" />
              <span>Export Records (Excel/CSV)</span>
            </button>
          </div>

          {/* Employee Profile Header Card */}
          {selectedEmployee && (
            <div className="mt-4 p-4 rounded-xl bg-white border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-brand-navy/10 text-brand-navy flex items-center justify-center font-serif font-bold text-lg border border-brand-navy/20">
                  {selectedEmployee.name.replace('Dr. ', '').charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold font-serif text-slate-900">{selectedEmployee.name}</h3>
                    <span className="px-2 py-0.5 rounded bg-slate-100 font-mono text-slate-700 text-[11px] font-bold border border-slate-300">
                      {selectedEmployee.ezid}
                    </span>
                    {selectedEmployee.status === 'Terminated' ? (
                      <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-bold border border-rose-300">
                        Terminated (Route to Payroll Off-Cycle)
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold border border-emerald-300">
                        Active Employee
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
                    <span className="flex items-center gap-1">
                      <Building className="w-3.5 h-3.5 text-slate-400" />
                      {selectedEmployee.department}
                    </span>
                    <span className="flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                      {selectedEmployee.jobTitle}
                    </span>
                  </div>
                </div>
              </div>

              {/* KPI Summary Chips */}
              <div className="flex items-center gap-2 sm:gap-4 text-right">
                <div className="bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Total Services</p>
                  <p className="text-base font-serif font-bold text-slate-900">{employeeSessions.length} <span className="text-xs font-sans text-slate-500">({totalUnits.toFixed(0)} units)</span></p>
                </div>
                <div className="bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Total Earned</p>
                  <p className="text-base font-serif font-bold text-brand-navy">${totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                </div>
                <div className="bg-emerald-50/50 px-3 py-2 rounded-lg border border-emerald-200">
                  <p className="text-[10px] uppercase font-bold text-emerald-700">Approved / Paid</p>
                  <p className="text-base font-serif font-bold text-emerald-800">${approvedAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                </div>
                {pendingAmount > 0 && (
                  <div className="bg-amber-50/50 px-3 py-2 rounded-lg border border-amber-200">
                    <p className="text-[10px] uppercase font-bold text-amber-700">Pending Approval</p>
                    <p className="text-base font-serif font-bold text-amber-800">${pendingAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                  </div>
                )}
                {attentionCount > 0 && (
                  <div className="bg-rose-50 px-3 py-2 rounded-lg border border-rose-200">
                    <p className="text-[10px] uppercase font-bold text-rose-700">Attention Needed</p>
                    <p className="text-base font-serif font-bold text-rose-800">{attentionCount} line(s)</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sessions Activity Table */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 min-h-[250px]">
          {employeeSessions.length === 0 ? (
            <div className="text-center py-16 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <FileSpreadsheet className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-slate-800">No Session Activity Found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No session pay records were submitted for {selectedEmployee?.name} on or before {asOfDate}.
              </p>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="p-3">Date of Service</th>
                    <th className="p-3">Session Type</th>
                    <th className="p-3">Submission / Cycle</th>
                    <th className="p-3 text-right">Units</th>
                    <th className="p-3 text-right">Rate</th>
                    <th className="p-3 text-right">Total Amount</th>
                    <th className="p-3">Cost Centers</th>
                    <th className="p-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employeeSessions.map((session) => (
                    <tr key={`${session.submissionId}-${session.lineId}`} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-semibold text-slate-900 whitespace-nowrap">
                        {session.dateOfService}
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-900">{session.sessionTypeName}</div>
                        <div className="text-[11px] text-slate-500">{session.orgUnit}</div>
                        {session.exceptionMessage && (
                          <div className="mt-1 p-1 bg-amber-50 border border-amber-200 text-amber-900 text-[10px] rounded">
                            {session.exceptionMessage}
                          </div>
                        )}
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <span className="font-mono font-bold text-brand-navy block text-[11px]">
                          {session.submissionId}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">
                          Cycle: {session.payrollCycle}
                        </span>
                      </td>
                      <td className="p-3 text-right font-mono font-medium text-slate-700">
                        {session.units}
                      </td>
                      <td className="p-3 text-right font-mono text-slate-600">
                        ${session.unitRate.toFixed(2)}
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-slate-900">
                        ${session.lineAmount.toFixed(2)}
                      </td>
                      <td className="p-3 text-[11px] text-slate-600 max-w-xs truncate">
                        {session.costCenters}
                      </td>
                      <td className="p-3 text-center whitespace-nowrap">
                        {session.submissionStatus === 'Approved' && (
                          <span className="badge-approved px-2 py-0.5 rounded-full text-[10px] font-semibold">
                            Approved
                          </span>
                        )}
                        {session.submissionStatus === 'Pending Approval' && (
                          <span className="badge-pending px-2 py-0.5 rounded-full text-[10px] font-semibold">
                            Pending Approval
                          </span>
                        )}
                        {(session.submissionStatus === 'Exception' || session.submissionStatus === 'Attention Required') && (
                          <span className="badge-attention-required px-2 py-0.5 rounded-full text-[10px] font-bold">
                            Attention Required
                          </span>
                        )}
                        {['Validated', 'In EIB Batch', 'Posted to Production', 'Reconciled'].includes(session.submissionStatus) && (
                          <span className="badge-validated px-2 py-0.5 rounded-full text-[10px] font-semibold">
                            {session.submissionStatus}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <div>
            Showing <strong className="text-slate-800">{employeeSessions.length}</strong> records as of <strong className="text-brand-navy">{asOfDate}</strong> for <strong className="text-slate-900">{selectedEmployee?.name}</strong>.
          </div>
          <button
            onClick={() => setIsEmployeeSearchModalOpen(false)}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-medium transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
