import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SessionLineItem, CostAllocation } from '../../types';
import { 
  X, 
  Plus, 
  Trash2, 
  AlertCircle, 
  CheckCircle2, 
  ShieldAlert, 
  DollarSign, 
  User, 
  Building, 
  Calendar,
  Layers,
  HelpCircle
} from 'lucide-react';

import { CustomScrollableSelect, SelectOption } from '../common/CustomScrollableSelect';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const NewSubmissionModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { 
    employees, 
    costCenters, 
    sessionTypes, 
    createSubmission, 
    submissions,
    currentPayrollCycle,
    availablePayrollCycles
  } = useApp();

  const [initiatorName, setInitiatorName] = useState('Dr. Sarah Jenkins');
  const [department, setDepartment] = useState('Cardiology');
  const [payrollCycle, setPayrollCycle] = useState<string>(currentPayrollCycle || '2026-BW17');

  const employeeOptions: SelectOption[] = employees.map(e => ({
    value: e.ezid,
    label: `${e.ezid} - ${e.name}`,
    badge: e.status === 'Terminated' ? 'TERMINATED' : undefined,
    badgeColor: 'bg-rose-100 text-rose-800'
  }));

  const sessionTypeOptions: SelectOption[] = sessionTypes.map(st => ({
    value: st.id,
    label: `${st.name} ($${st.defaultRate}${st.editable ? ' - Variable' : ''})`
  }));

  const costCenterOptions: SelectOption[] = costCenters.map(cc => ({
    value: cc.code,
    label: `${cc.code} - ${cc.description}`,
    badge: !cc.active ? 'INACTIVE' : undefined,
    badgeColor: 'bg-amber-100 text-amber-800'
  }));

  // Initial line item state
  const [lineItems, setLineItems] = useState<SessionLineItem[]>([
    {
      id: 'LINE-1',
      employeeEzid: 'EZ10092',
      employeeName: 'Dr. Sarah Jenkins',
      orgUnit: 'Cardiology Outpatient',
      sessionTypeId: 'ST-01',
      sessionTypeName: 'On-Call Shift Coverage',
      dateOfService: new Date().toISOString().substring(0, 10),
      units: 4,
      unitRate: 175.00,
      lineAmount: 700.00,
      costCenterAllocations: [{ costCenterCode: 'CC-1010-CARD', percentage: 100, amount: 700.00 }],
      lineStatus: 'valid'
    }
  ]);

  if (!isOpen) return null;

  // Recalculate submission total
  const submissionTotal = lineItems.reduce((sum, item) => sum + (item.units * item.unitRate), 0);
  const requiredApproval = submissionTotal > 2000 ? 'VP/SVP' : 'Manager/Director';

  // Add new line item
  const handleAddLineItem = () => {
    const defaultSt = sessionTypes[0];
    const defaultEmp = employees[0];
    const newLine: SessionLineItem = {
      id: `LINE-${lineItems.length + 1}-${Math.random().toString(36).substring(2, 5)}`,
      employeeEzid: defaultEmp ? defaultEmp.ezid : 'EZ10092',
      employeeName: defaultEmp ? defaultEmp.name : 'Dr. Sarah Jenkins',
      orgUnit: `${department} Clinical Unit`,
      sessionTypeId: defaultSt ? defaultSt.id : 'ST-01',
      sessionTypeName: defaultSt ? defaultSt.name : 'On-Call Shift Coverage',
      dateOfService: new Date().toISOString().substring(0, 10),
      units: 2,
      unitRate: defaultSt ? defaultSt.defaultRate : 175,
      lineAmount: defaultSt ? 2 * defaultSt.defaultRate : 350,
      costCenterAllocations: [{ costCenterCode: costCenters[0]?.code || 'CC-1010-CARD', percentage: 100, amount: defaultSt ? 2 * defaultSt.defaultRate : 350 }],
      lineStatus: 'valid'
    };
    setLineItems([...lineItems, newLine]);
  };

  // Remove line item
  const handleRemoveLineItem = (id: string) => {
    if (lineItems.length === 1) return;
    setLineItems(lineItems.filter(item => item.id !== id));
  };

  // Update line item details
  const updateLine = (id: string, updates: Partial<SessionLineItem>) => {
    setLineItems(lineItems.map(item => {
      if (item.id === id) {
        const updated = { ...item, ...updates };

        // Handle Employee EZID change
        if (updates.employeeEzid !== undefined) {
          const matchedEmp = employees.find(e => e.ezid.toLowerCase() === updates.employeeEzid?.toLowerCase());
          if (matchedEmp) {
            updated.employeeName = matchedEmp.name;
          }
        }

        // Handle Session Type change
        if (updates.sessionTypeId !== undefined) {
          const st = sessionTypes.find(s => s.id === updates.sessionTypeId);
          if (st) {
            updated.sessionTypeName = st.name;
            // Lock rate unless Moonlighting (ST-02 or st.editable)
            if (!st.editable) {
              updated.unitRate = st.defaultRate;
            }
          }
        }

        // Recalculate line amount
        const units = updates.units !== undefined ? updates.units : item.units;
        const rate = updates.unitRate !== undefined ? updates.unitRate : item.unitRate;
        updated.lineAmount = units * rate;

        // Recalculate cost center allocation dollar amounts
        updated.costCenterAllocations = updated.costCenterAllocations.map(c => ({
          ...c,
          amount: (updated.lineAmount * c.percentage) / 100
        }));

        return updated;
      }
      return item;
    }));
  };

  // Split Cost Center Allocations
  const updateCostSplit = (lineId: string, allocIdx: number, updates: Partial<CostAllocation>) => {
    setLineItems(lineItems.map(line => {
      if (line.id === lineId) {
        const newAllocations = line.costCenterAllocations.map((alloc, idx) => {
          if (idx === allocIdx) {
            const updated = { ...alloc, ...updates };
            if (updates.percentage !== undefined) {
              updated.amount = (line.lineAmount * updates.percentage) / 100;
            }
            return updated;
          }
          return alloc;
        });
        return { ...line, costCenterAllocations: newAllocations };
      }
      return line;
    }));
  };

  const addCostSplitRow = (lineId: string) => {
    setLineItems(lineItems.map(line => {
      if (line.id === lineId) {
        const unusedCC = costCenters.find(cc => !line.costCenterAllocations.some(a => a.costCenterCode === cc.code));
        const newCode = unusedCC ? unusedCC.code : costCenters[0]?.code || 'CC-9010-EXEC';
        return {
          ...line,
          costCenterAllocations: [
            ...line.costCenterAllocations,
            { costCenterCode: newCode, percentage: 0, amount: 0 }
          ]
        };
      }
      return line;
    }));
  };

  const removeCostSplitRow = (lineId: string, idxToRemove: number) => {
    setLineItems(lineItems.map(line => {
      if (line.id === lineId && line.costCenterAllocations.length > 1) {
        const filtered = line.costCenterAllocations.filter((_, idx) => idx !== idxToRemove);
        return { ...line, costCenterAllocations: filtered };
      }
      return line;
    }));
  };

  // Check live line validation warnings
  const getLineWarnings = (line: SessionLineItem) => {
    const warnings: string[] = [];
    const emp = employees.find(e => e.ezid.toLowerCase() === line.employeeEzid.toLowerCase());
    
    if (emp && emp.status === 'Terminated') {
      warnings.push(`TERMINATED EMPLOYEE: ${emp.name} is inactive in Workday HRIS. System will exclude from batch.`);
    }

    // Duplicate check
    const isDup = submissions.some(sub => 
      sub.lineItems.some(l => 
        l.employeeEzid.toLowerCase() === line.employeeEzid.toLowerCase() && 
        l.dateOfService === line.dateOfService &&
        l.sessionTypeId === line.sessionTypeId
      )
    );
    if (isDup) {
      warnings.push(`DUPLICATE WARNING: A ${line.sessionTypeName} session already exists for ${line.employeeEzid} on ${line.dateOfService}.`);
    }

    const splitSum = line.costCenterAllocations.reduce((sum, c) => sum + (c.percentage || 0), 0);
    if (splitSum !== 100) {
      warnings.push(`SPLIT ERROR: Cost center percentages sum to ${splitSum}%. Must total 100%.`);
    }

    return warnings;
  };

  const handleSubmit = (isDraft: boolean = false) => {
    createSubmission({
      payrollCycle,
      initiatorName,
      department,
      status: isDraft ? 'Draft' : 'Pending Approval',
      lineItems,
      totalAmount: submissionTotal,
      requiredApprovalLevel: requiredApproval
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-montefiore-100 text-montefiore-700 flex items-center justify-center font-bold">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">New Session Pay Request</h2>
              <p className="text-xs text-slate-500 font-medium">Multi-Session Entry & Client-Side Validation Workbench</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/50 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Header Metadata Form */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50/80 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Initiator Name</label>
              <div className="relative">
                <input
                  type="text"
                  value={initiatorName}
                  onChange={(e) => setInitiatorName(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-montefiore-500 focus:outline-none"
                />
                <User className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Department Scope</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-montefiore-500 focus:outline-none"
              >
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

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Payroll Cycle</label>
              <select
                value={payrollCycle}
                onChange={(e) => setPayrollCycle(e.target.value)}
                className="w-full bg-teal-50/50 border border-teal-300 rounded-lg px-3 py-1.5 text-xs font-bold text-teal-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                {availablePayrollCycles.map(c => (
                  <option key={c} value={c}>
                    {c} {c === currentPayrollCycle ? '(Active)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Tracking Format</label>
              <div className="bg-slate-100 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-montefiore-800">
                SUB-{payrollCycle}-XXXX
              </div>
            </div>
          </div>

          {/* Live Auto-Derived Approval Threshold Banner */}
          <div className={`p-4 rounded-xl border flex items-center justify-between transition-all ${
            submissionTotal > 2000 
              ? 'bg-purple-50 border-purple-200 text-purple-900' 
              : 'bg-blue-50 border-blue-200 text-blue-900'
          }`}>
            <div className="flex items-center gap-3">
              <ShieldAlert className={`w-5 h-5 ${submissionTotal > 2000 ? 'text-purple-600' : 'text-blue-600'}`} />
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wide">
                  Approval Routing Rule: {requiredApproval} Required
                </h4>
                <p className="text-xs font-medium text-slate-600 mt-0.5">
                  {submissionTotal > 2000 
                    ? `Total ($${submissionTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}) exceeds $2,000 threshold. Will route to VP/SVP for approval.`
                    : `Total ($${submissionTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}) is ≤ $2,000. Manager/Director approval is sufficient.`}
                </p>
              </div>
            </div>
            <span className="text-lg font-black tracking-tight">
              ${submissionTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>

          {/* Line Items Table Builder */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-montefiore-600" />
                Session Line Items ({lineItems.length})
              </h3>
              <button
                type="button"
                onClick={handleAddLineItem}
                className="px-3 py-1.5 rounded-lg bg-montefiore-50 hover:bg-montefiore-100 text-montefiore-700 text-xs font-bold border border-montefiore-200 transition-colors flex items-center gap-1.5 shadow-2xs"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Session Row
              </button>
            </div>

            <div className="space-y-4">
              {lineItems.map((line, idx) => {
                const st = sessionTypes.find(s => s.id === line.sessionTypeId);
                const isEditableRate = st?.editable || false;
                const warnings = getLineWarnings(line);
                const hasError = warnings.length > 0;

                return (
                  <div 
                    key={line.id}
                    className={`bg-white rounded-xl border p-4 transition-all ${
                      hasError ? 'border-amber-300 ring-2 ring-amber-100' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
                      <span className="text-xs font-extrabold text-slate-500 uppercase">Row #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveLineItem(line.id)}
                        disabled={lineItems.length === 1}
                        className="text-slate-400 hover:text-rose-600 disabled:opacity-30 p-1 transition-colors"
                        title="Remove line item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Fields Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3 mb-3">
                      
                      {/* Employee EZID Selector */}
                      <div className="md:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Employee EZID / Name</label>
                        <CustomScrollableSelect
                          options={employeeOptions}
                          value={line.employeeEzid}
                          onChange={(val) => updateLine(line.id, { employeeEzid: val })}
                          placeholder="Select Employee..."
                        />
                      </div>

                      {/* Session Type */}
                      <div className="md:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Session Type</label>
                        <CustomScrollableSelect
                          options={sessionTypeOptions}
                          value={line.sessionTypeId}
                          onChange={(val) => updateLine(line.id, { sessionTypeId: val })}
                          placeholder="Select Session Type..."
                        />
                      </div>

                      {/* Date of Service */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Date of Service</label>
                        <input
                          type="date"
                          value={line.dateOfService}
                          onChange={(e) => updateLine(line.id, { dateOfService: e.target.value })}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-montefiore-500 focus:outline-none"
                        />
                      </div>

                      {/* Units */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Assigned Units</label>
                        <input
                          type="number"
                          min="1"
                          max="50"
                          value={line.units}
                          onChange={(e) => updateLine(line.id, { units: parseFloat(e.target.value) || 0 })}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-montefiore-500 focus:outline-none"
                        />
                      </div>

                    </div>

                    {/* Rates & Calculations Row */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200/80 mb-3">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[11px] font-bold text-slate-600">Unit Rate ($)</label>
                          {isEditableRate ? (
                            <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-full font-bold">Moonlighting (Editable)</span>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-semibold">Locked</span>
                          )}
                        </div>
                        <input
                          type="number"
                          disabled={!isEditableRate}
                          value={line.unitRate}
                          onChange={(e) => updateLine(line.id, { unitRate: parseFloat(e.target.value) || 0 })}
                          className={`w-full border rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                            isEditableRate 
                              ? 'bg-white border-amber-400 text-slate-900 focus:ring-2 focus:ring-amber-500' 
                              : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                          }`}
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Line Amount (Units x Rate)</label>
                        <div className="text-sm font-extrabold text-slate-900 bg-white border border-slate-200 rounded-lg px-3 py-1 text-right flex items-center justify-between">
                          <span className="text-slate-400 text-xs">{line.units} × ${line.unitRate} =</span>
                          <span>${(line.units * line.unitRate).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Org Unit</label>
                        <input
                          type="text"
                          value={line.orgUnit}
                          onChange={(e) => updateLine(line.id, { orgUnit: e.target.value })}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-semibold text-slate-800"
                        />
                      </div>
                    </div>

                    {/* Split Cost Center Allocations Builder */}
                    <div className="bg-slate-50/60 rounded-lg p-3 border border-slate-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                          <DollarSign className="w-3.5 h-3.5 text-teal-600" />
                          Cost Center Funding Breakdown
                        </span>
                        <button
                          type="button"
                          onClick={() => addCostSplitRow(line.id)}
                          className="text-[11px] text-montefiore-600 hover:text-montefiore-800 font-bold flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" /> Split Cost Center
                        </button>
                      </div>

                      <div className="space-y-2">
                        {line.costCenterAllocations.map((alloc, aIdx) => (
                          <div key={aIdx} className="flex items-center gap-2">
                            <CustomScrollableSelect
                              options={costCenterOptions}
                              value={alloc.costCenterCode}
                              onChange={(val) => updateCostSplit(line.id, aIdx, { costCenterCode: val })}
                              placeholder="Select Cost Center..."
                              className="flex-1"
                            />

                            <div className="w-24 flex items-center gap-1">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={alloc.percentage}
                                onChange={(e) => updateCostSplit(line.id, aIdx, { percentage: parseFloat(e.target.value) || 0 })}
                                className="w-full bg-white border border-slate-300 rounded-md px-2 py-1 text-xs font-bold text-slate-800 text-center"
                              />
                              <span className="text-xs font-bold text-slate-500">%</span>
                            </div>

                            <span className="w-28 text-right text-xs font-semibold text-slate-600">
                              ${((line.lineAmount * alloc.percentage) / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </span>

                            {line.costCenterAllocations.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeCostSplitRow(line.id, aIdx)}
                                className="text-slate-400 hover:text-rose-600 p-1"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Line Warnings Banner */}
                    {warnings.map((w, wIdx) => (
                      <div key={wIdx} className="mt-3 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                        <span>{w}</span>
                      </div>
                    ))}

                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleSubmit(true)}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-300 transition-colors"
          >
            Save as Draft
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-200/60 text-xs font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleSubmit(false)}
              className="px-5 py-2 rounded-xl bg-montefiore-600 hover:bg-montefiore-700 text-white text-xs font-extrabold shadow-md transition-all active:scale-98 flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              Submit Session Pay Request
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
