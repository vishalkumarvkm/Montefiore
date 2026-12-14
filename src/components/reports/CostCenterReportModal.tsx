import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  X, 
  Download, 
  Building2, 
  Filter, 
  FileSpreadsheet, 
  DollarSign, 
  Users, 
  CheckCircle2,
  Clock,
  Briefcase
} from 'lucide-react';

export const CostCenterReportModal: React.FC = () => {
  const { 
    isCostCenterModalOpen, 
    setIsCostCenterModalOpen, 
    submissions, 
    costCenters,
    availablePayrollCycles,
    currentPayrollCycle,
    exportPFGCostCenterReport 
  } = useApp();

  const [selectedCycle, setSelectedCycle] = useState<string>(currentPayrollCycle);
  const [pfgOnlyFilter, setPfgOnlyFilter] = useState<boolean>(true);
  const [departmentFilter, setDepartmentFilter] = useState<string>('All');

  // Aggregate cost centers based on selected cycle and filters
  const reportData = useMemo(() => {
    const cycleSubs = submissions.filter(s => {
      const matchCycle = selectedCycle === 'All' || s.payrollCycle === selectedCycle;
      const matchDept = departmentFilter === 'All' || s.department.toLowerCase() === departmentFilter.toLowerCase();
      return matchCycle && matchDept;
    });

    const ccMap = new Map<string, {
      code: string;
      desc: string;
      company: string;
      units: number;
      amount: number;
      employees: Set<string>;
      departments: Set<string>;
      lineCount: number;
      isPFG: boolean;
    }>();

    cycleSubs.forEach(sub => {
      sub.lineItems.forEach(line => {
        line.costCenterAllocations.forEach(alloc => {
          const ccDef = costCenters.find(c => c.code === alloc.costCenterCode);
          const isPFG =
            alloc.costCenterCode.includes('PFG') ||
            alloc.costCenterCode.includes('FPG') ||
            (ccDef?.company.includes('PFG') ?? false) ||
            (ccDef?.company.includes('FPG') ?? false);

          if (pfgOnlyFilter && !isPFG) return;

          if (!ccMap.has(alloc.costCenterCode)) {
            ccMap.set(alloc.costCenterCode, {
              code: alloc.costCenterCode,
              desc: ccDef?.description || 'Operational Cost Center',
              company: ccDef?.company || 'Montefiore Health System',
              units: 0,
              amount: 0,
              employees: new Set<string>(),
              departments: new Set<string>(),
              lineCount: 0,
              isPFG
            });
          }

          const entry = ccMap.get(alloc.costCenterCode)!;
          entry.units += line.units * (alloc.percentage / 100);
          entry.amount += alloc.amount;
          entry.employees.add(line.employeeEzid);
          entry.departments.add(sub.department);
          entry.lineCount += 1;
        });
      });
    });

    return Array.from(ccMap.values());
  }, [submissions, costCenters, selectedCycle, departmentFilter, pfgOnlyFilter]);

  const totalAmount = reportData.reduce((acc, curr) => acc + curr.amount, 0);
  const totalUnits = reportData.reduce((acc, curr) => acc + curr.units, 0);
  const totalPhysicians = new Set(reportData.flatMap(r => Array.from(r.employees))).size;

  const eibPreviewRows = useMemo(() => {
    const rows: {
      key: string;
      initiator: string;
      effectiveDate: string;
      employeeId: string;
      position: string;
      academicPeriod: string;
      periodActivity: string;
      reason: string;
      qty: number;
      rate: number;
      amount: number;
      commentDos: string;
      worktag: string;
      distPct: number;
      distAmount: number;
    }[] = [];

    submissions
      .filter((s) => {
        const matchCycle = selectedCycle === 'All' || s.payrollCycle === selectedCycle;
        const matchDept = departmentFilter === 'All' || s.department.toLowerCase() === departmentFilter.toLowerCase();
        return matchCycle && matchDept;
      })
      .forEach((sub) => {
        const deptUpper = sub.department.toUpperCase();
        const deptToken = deptUpper.replace(/[^A-Z0-9]+/g, '_');

        sub.lineItems
          .filter((l) => l.approvalStatus !== 'Rejected')
          .forEach((line) => {
            const sessionToken = line.sessionTypeName.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
            const periodActivity = `${sessionToken}_${deptToken}_Physicians`;
            const dosSlashed = line.dateOfService.replace(/-/g, '/');

            line.costCenterAllocations.forEach((alloc, aIdx) => {
              const ccDef = costCenters.find((c) => c.code === alloc.costCenterCode);
              const isFPG =
                alloc.costCenterCode.includes('PFG') ||
                alloc.costCenterCode.includes('FPG') ||
                (ccDef?.company.includes('PFG') ?? false) ||
                (ccDef?.company.includes('FPG') ?? false);
              if (pfgOnlyFilter && !isFPG) return;

              const worktag = alloc.costCenterCode.startsWith('8000')
                ? alloc.costCenterCode
                : ccDef
                  ? `${alloc.costCenterCode} - ${ccDef.description}`
                  : alloc.costCenterCode;

              rows.push({
                key: `${sub.id}-${line.id}-${aIdx}`,
                initiator: sub.initiatorName,
                effectiveDate: sub.submissionDate,
                employeeId: line.employeeEzid,
                position: line.employeeName,
                academicPeriod: `DEPARTMENT OF ${deptUpper}`,
                periodActivity,
                reason: 'Session_Pay',
                qty: line.units,
                rate: line.unitRate,
                amount: line.lineAmount,
                commentDos: `${dosSlashed} - ${dosSlashed}`,
                worktag,
                distPct: alloc.percentage / 100,
                distAmount: alloc.amount
              });
            });
          });
      });

    return rows;
  }, [submissions, costCenters, selectedCycle, departmentFilter, pfgOnlyFilter]);

  const uniqueDepartments = Array.from(new Set(submissions.map(s => s.department)));

  if (!isCostCenterModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] shadow-2xl flex flex-col overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="p-5 sm:p-6 bg-brand-navy text-white flex items-center justify-between shrink-0 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/10 text-brand-mint border border-white/20 flex items-center justify-center shadow-inner">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-serif font-bold tracking-tight text-white flex items-center gap-2">
                FPG Finance File (Cost Center Reporting)
                <span className="text-[11px] font-sans font-medium px-2 py-0.5 rounded-full bg-teal-500/20 text-brand-mint border border-teal-400/30">
                  EIB Aligned (.xlsx)
                </span>
              </h2>
              <p className="text-xs text-brand-mint/90 font-sans">
                Faculty Practice Group (FPG) distribution summary aligned with the Workday EIB v45.0 Master File format
              </p>
            </div>
          </div>
          
          <button
            onClick={() => setIsCostCenterModalOpen(false)}
            className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Controls & Filters */}
        <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {/* Payroll Cycle Select */}
              <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 shadow-2xs">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span>Payroll Cycle:</span>
                <select
                  value={selectedCycle}
                  onChange={(e) => setSelectedCycle(e.target.value)}
                  className="bg-transparent font-semibold text-brand-navy focus:outline-hidden cursor-pointer"
                >
                  <option value="All">All Cycles</option>
                  {availablePayrollCycles.map(cycle => (
                    <option key={cycle} value={cycle}>{cycle}</option>
                  ))}
                </select>
              </div>

              {/* Department Select */}
              <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 shadow-2xs">
                <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                <span>Dept:</span>
                <select
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                  className="bg-transparent font-semibold text-brand-navy focus:outline-hidden cursor-pointer max-w-[150px]"
                >
                  <option value="All">All Departments</option>
                  {uniqueDepartments.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              {/* PFG Only Filter Toggle */}
              <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-medium text-slate-700 cursor-pointer hover:bg-slate-50 select-none shadow-2xs">
                <input
                  type="checkbox"
                  checked={pfgOnlyFilter}
                  onChange={(e) => setPfgOnlyFilter(e.target.checked)}
                  className="rounded border-slate-300 text-teal-600 focus:ring-teal-500 w-3.5 h-3.5"
                />
                <span>FPG Departments Only</span>
              </label>
            </div>

            {/* Export Button */}
            <button
              onClick={() => exportPFGCostCenterReport(selectedCycle === 'All' ? undefined : selectedCycle, departmentFilter, pfgOnlyFilter)}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-lg transition-colors shadow-2xs shadow-emerald-600/20"
            >
              <Download className="w-4 h-4" />
              <span>Export FPG Finance File (.xlsx)</span>
            </button>
          </div>

          {/* Metric Cards Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Dollar Exposure</p>
                <p className="text-xl font-bold font-serif text-brand-navy mt-0.5">
                  ${totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Allocated Units</p>
                <p className="text-xl font-bold font-serif text-slate-900 mt-0.5">
                  {totalUnits.toFixed(1)} <span className="text-xs font-sans font-normal text-slate-500">units</span>
                </p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-brand-navy border border-blue-200 flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Physicians Served</p>
                <p className="text-xl font-bold font-serif text-slate-900 mt-0.5">
                  {totalPhysicians} <span className="text-xs font-sans font-normal text-slate-500">physicians</span>
                </p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
          </div>
        </div>

        {/* EIB-Aligned Preview Table */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 min-h-[300px]">
          {eibPreviewRows.length === 0 ? (
            <div className="text-center py-16 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-slate-800">No FPG Finance Activity Found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No session allocations match the current filters. Try selecting "All Cycles" or unchecking "FPG Departments Only".
              </p>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
              <table className="w-full text-left text-xs border-collapse min-w-[1250px]">
                <thead>
                  <tr className="bg-[#333399] text-white font-bold tracking-wider whitespace-nowrap text-[11px]">
                    <th className="p-2.5">Initiator*</th>
                    <th className="p-2.5">Effective Date*</th>
                    <th className="p-2.5">Employee*</th>
                    <th className="p-2.5">Position</th>
                    <th className="p-2.5">Academic Period*</th>
                    <th className="p-2.5">Period Activity</th>
                    <th className="p-2.5">Reason*</th>
                    <th className="p-2.5 text-right">Assigned Qty</th>
                    <th className="p-2.5 text-right">Unit Rate</th>
                    <th className="p-2.5 text-right">Assigned Amt</th>
                    <th className="p-2.5">Comment-DOS</th>
                    <th className="p-2.5">Costing Worktag+</th>
                    <th className="p-2.5 text-right">Dist %</th>
                    <th className="p-2.5 text-right">Dist Amt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 whitespace-nowrap">
                  {eibPreviewRows.map((row) => (
                    <tr key={row.key} className="hover:bg-slate-50 transition-colors">
                      <td className="p-2.5 font-semibold text-slate-800">{row.initiator}</td>
                      <td className="p-2.5 font-mono text-slate-600">{row.effectiveDate}</td>
                      <td className="p-2.5 font-mono font-bold text-indigo-700">{row.employeeId}</td>
                      <td className="p-2.5 text-slate-900">{row.position}</td>
                      <td className="p-2.5 text-[11px] text-slate-700">{row.academicPeriod}</td>
                      <td className="p-2.5 font-mono text-[11px] text-slate-600">{row.periodActivity}</td>
                      <td className="p-2.5 font-mono text-[11px] text-slate-700">{row.reason}</td>
                      <td className="p-2.5 text-right font-bold">{row.qty}</td>
                      <td className="p-2.5 text-right font-mono">${row.rate.toFixed(2)}</td>
                      <td className="p-2.5 text-right font-mono font-bold text-slate-900">${row.amount.toFixed(2)}</td>
                      <td className="p-2.5 font-mono text-[11px] text-slate-600">{row.commentDos}</td>
                      <td className="p-2.5 font-mono text-[11px] text-slate-700">{row.worktag}</td>
                      <td className="p-2.5 text-right font-mono">{row.distPct.toFixed(2)}</td>
                      <td className="p-2.5 text-right font-mono font-bold text-emerald-700">${row.distAmount.toFixed(2)}</td>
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
            Showing <strong className="text-slate-800">{eibPreviewRows.length}</strong> EIB-aligned rows across <strong className="text-slate-800">{reportData.length}</strong> cost centers for cycle <strong className="text-brand-navy">{selectedCycle}</strong>.
          </div>
          <button
            onClick={() => setIsCostCenterModalOpen(false)}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-medium transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
