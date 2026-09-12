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
          const isPFG = alloc.costCenterCode.includes('PFG') || (ccDef?.company.includes('PFG') ?? false);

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
                Cost Center Reporting (PFG & Finance)
                <span className="text-[11px] font-sans font-medium px-2 py-0.5 rounded-full bg-teal-500/20 text-brand-mint border border-teal-400/30">
                  Finance Ready
                </span>
              </h2>
              <p className="text-xs text-brand-mint/90 font-sans">
                Distribution summary for Physician Faculty Group (PFG) services routed to Finance Department review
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
                <span>PFG Departments Only</span>
              </label>
            </div>

            {/* Export Button */}
            <button
              onClick={() => exportPFGCostCenterReport(selectedCycle === 'All' ? undefined : selectedCycle)}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-lg transition-colors shadow-2xs shadow-emerald-600/20"
            >
              <Download className="w-4 h-4" />
              <span>Export Finance Excel (CSV)</span>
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

        {/* Report Table */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 min-h-[300px]">
          {reportData.length === 0 ? (
            <div className="text-center py-16 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-slate-800">No Cost Center Activity Found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No session allocations match the current filters. Try selecting "All Cycles" or unchecking "PFG Departments Only".
              </p>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="p-3">Cost Center Code</th>
                    <th className="p-3">Description & Entity</th>
                    <th className="p-3">Departments</th>
                    <th className="p-3 text-center">Type</th>
                    <th className="p-3 text-right">Units</th>
                    <th className="p-3 text-right">Total Amount</th>
                    <th className="p-3 text-center">Finance Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reportData.map((item) => (
                    <tr key={item.code} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-mono font-bold text-brand-navy">
                        {item.code}
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-900">{item.desc}</div>
                        <div className="text-[11px] text-slate-500">{item.company}</div>
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1">
                          {Array.from(item.departments).map(dept => (
                            <span key={dept} className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium border border-slate-200">
                              {dept}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-3 text-center">
                        {item.isPFG ? (
                          <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 font-bold text-[10px]">
                            PFG
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[10px]">
                            Core Hospital
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-right font-mono font-medium text-slate-700">
                        {item.units.toFixed(1)}
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-slate-900">
                        ${item.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-3 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-medium">
                          <Clock className="w-3 h-3" />
                          Ready for Sign-off
                        </span>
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
            Showing <strong className="text-slate-800">{reportData.length}</strong> active cost centers for cycle <strong className="text-brand-navy">{selectedCycle}</strong>.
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
