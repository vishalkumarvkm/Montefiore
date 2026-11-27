import React, { createContext, useContext, useState } from 'react';
import { 
  Role, 
  SessionSubmission, 
  Employee, 
  SessionType, 
  CostCenter, 
  AuditLogEntry, 
  ReconciliationRecord,
  AgentActivity,
  SessionLineItem,
  LineItemStatus,
  ValidationFlags
} from '../types';
import { 
  initialEmployees, 
  initialCostCenters, 
  initialSessionTypes, 
  initialSubmissions, 
  initialAuditLogs, 
  initialReconciliationRecords,
  initialAgentActivities
} from '../mock/seedData';
import { downloadWorkdayEIBExcel, parseWorkdayEIBExcel } from '../utils/workdayEibExport';

export type TabType = 
  | 'dashboard' 
  | 'new_submission' 
  | 'approvals' 
  | 'workbench' 
  | 'eib' 
  | 'reconciliation' 
  | 'audit' 
  | 'admin';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
}

interface AppContextType {
  // Role & Navigation
  currentRole: Role;
  setCurrentRole: (role: Role) => void;
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;

  // Payroll Cycles
  currentPayrollCycle: string;
  setCurrentPayrollCycle: (cycle: string) => void;
  availablePayrollCycles: string[];

  // Data Collections
  employees: Employee[];
  costCenters: CostCenter[];
  sessionTypes: SessionType[];
  submissions: SessionSubmission[];
  auditLogs: AuditLogEntry[];
  reconciliationRecords: ReconciliationRecord[];
  agentActivities: AgentActivity[];

  // Modals & Navigation Drawers
  isCostCenterModalOpen: boolean;
  setIsCostCenterModalOpen: (open: boolean) => void;
  isEmployeeSearchModalOpen: boolean;
  setIsEmployeeSearchModalOpen: (open: boolean) => void;
  isAgentDrawerOpen: boolean;
  setIsAgentDrawerOpen: (open: boolean) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;

  // Toasts / Alerts
  toasts: Toast[];
  addToast: (type: Toast['type'], title: string, message: string) => void;
  removeToast: (id: string) => void;

  // Core Actions
  createSubmission: (submission: Omit<SessionSubmission, 'id' | 'submissionDate' | 'agingDays' | 'validationFlags'>) => void;
  approveSubmission: (submissionId: string, comments: string) => void;
  massApproveSubmissions: (submissionIds: string[], comments: string) => void;
  rejectSubmission: (submissionId: string, reason: string) => void;
  approveLineItem: (submissionId: string, lineItemId: string, comments?: string) => void;
  rejectLineItem: (submissionId: string, lineItemId: string, reason: string) => void;
  editApproverLineItem: (submissionId: string, lineItemId: string, updatedLine: Partial<SessionLineItem>) => void;
  resolveLineItemException: (submissionId: string, lineItemId: string, updatedLine: Partial<SessionLineItem>) => void;
  bulkValidateSubmissions: (submissionIds: string[]) => void;
  generateEIBBatch: () => void;
  exportEIBBatchExcel: () => void;
  runSandboxSimulation: (shouldFail?: boolean) => void;
  fixSandboxErrors: () => void;
  promoteToProduction: () => void;
  resolveReconciliation: (recId: string, resolutionNotes: string) => void;

  // Excel & Reporting Utilities
  exportDepartmentExcel: (department: string) => void;
  exportPFGCostCenterReport: (payrollCycle?: string) => void;
  importWorkdayEIBFile: (file: File) => Promise<void>;

  // Admin Actions
  addSessionType: (st: Omit<SessionType, 'id'>) => void;
  updateSessionType: (st: SessionType) => void;
  addCostCenter: (cc: CostCenter) => void;
  updateCostCenter: (cc: CostCenter) => void;
  adminActionOnSubmission: (submissionId: string, actionType: 'Modify' | 'Cancel' | 'Rescind', reason: string) => void;

  // Utilities
  resetDemoData: () => void;
  runAutoAgentSuite: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRole, setCurrentRole] = useState<Role>('initiator');
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [currentPayrollCycle, setCurrentPayrollCycle] = useState<string>('2026-BW17');
  const availablePayrollCycles = ['2026-BW17', '2026-BW16', '2026-BW15'];

  const [isCostCenterModalOpen, setIsCostCenterModalOpen] = useState<boolean>(false);
  const [isEmployeeSearchModalOpen, setIsEmployeeSearchModalOpen] = useState<boolean>(false);

  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [costCenters, setCostCenters] = useState<CostCenter[]>(initialCostCenters);
  const [sessionTypes, setSessionTypes] = useState<SessionType[]>(initialSessionTypes);
  const [submissions, setSubmissions] = useState<SessionSubmission[]>(initialSubmissions);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(initialAuditLogs);
  const [reconciliationRecords, setReconciliationRecords] = useState<ReconciliationRecord[]>(initialReconciliationRecords);
  const [agentActivities, setAgentActivities] = useState<AgentActivity[]>(initialAgentActivities);

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isAgentDrawerOpen, setIsAgentDrawerOpen] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  const addToast = (type: Toast['type'], title: string, message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 5000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const logAudit = (actor: string, role: string, action: string, submissionId: string, details: string) => {
    const entry: AuditLogEntry = {
      id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      actor,
      role,
      action,
      submissionId,
      details,
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const logAgentActivity = (agentName: AgentActivity['agentName'], action: string, status: AgentActivity['status'], submissionId?: string) => {
    const act: AgentActivity = {
      id: `ACT-${Math.floor(100 + Math.random() * 900)}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      agentName,
      action,
      status,
      submissionId,
    };
    setAgentActivities((prev) => [act, ...prev]);
  };

  // Helper validation logic to evaluate business rules
  const validateLineItemsAndFlags = (lineItems: SessionLineItem[], totalAmount: number): { items: SessionLineItem[], flags: ValidationFlags, hasExceptions: boolean } => {
    let hasExceptions = false;
    let eligibility = true;
    let duplicates = true;
    let terminated = true;
    let costCenterValid = true;

    // Check duplicate combinations across existing submissions
    const existingDateEmployeeMap = new Set<string>();
    submissions.forEach(sub => {
      sub.lineItems.forEach(line => {
        existingDateEmployeeMap.add(`${line.employeeEzid}_${line.dateOfService}_${line.sessionTypeId}`);
      });
    });

    const evaluatedLines = lineItems.map((line) => {
      let lineStatus: LineItemStatus = 'valid';
      let exceptionMessage: string | undefined = undefined;

      // Rule: Terminated Employee Exclusion
      const emp = employees.find(e => e.ezid.toLowerCase() === line.employeeEzid.toLowerCase() || e.name.toLowerCase() === line.employeeName.toLowerCase());
      if (emp && emp.status === 'Terminated') {
        lineStatus = 'terminated_flag';
        terminated = false;
        hasExceptions = true;
        exceptionMessage = `Terminated employee exclusion: ${emp.name} (EZID: ${emp.ezid}) is terminated in Workday. Route to Payroll off-cycle.`;
      } 
      // Rule: Duplicate prevention (same employee + date + session type)
      else if (existingDateEmployeeMap.has(`${line.employeeEzid}_${line.dateOfService}_${line.sessionTypeId}`)) {
        lineStatus = 'duplicate_flag';
        duplicates = false;
        hasExceptions = true;
        exceptionMessage = `Duplicate session flag: ${line.employeeName} already has a ${line.sessionTypeName} session recorded on ${line.dateOfService}.`;
      }
      // Rule: Cost Center Split must total 100% and exist
      const totalSplitPct = line.costCenterAllocations.reduce((acc, c) => acc + c.percentage, 0);
      const invalidCC = line.costCenterAllocations.some(c => !costCenters.some(cc => cc.code === c.costCenterCode && cc.active));
      if (totalSplitPct !== 100 || invalidCC) {
        lineStatus = 'invalid_cost_center';
        costCenterValid = false;
        hasExceptions = true;
        exceptionMessage = invalidCC 
          ? `Cost center validation error: One or more selected cost centers are invalid or inactive.`
          : `Split cost center error: Allocation percentages sum to ${totalSplitPct}%, must equal exactly 100%.`;
      }

      return {
        ...line,
        lineStatus,
        exceptionMessage
      };
    });

    const flags: ValidationFlags = {
      eligibility,
      duplicates,
      terminated,
      costCenter: costCenterValid,
      approvalThreshold: true
    };

    return { items: evaluatedLines, flags, hasExceptions };
  };

  // Helper for CSV/Excel export
  const downloadCSV = (filename: string, headers: string[], rows: (string | number)[][]) => {
    const csvContent = [
      headers.map(h => `"${String(h).replace(/"/g, '""')}"`).join(','),
      ...rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
    ].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Export Workday EIB Excel by Department
  const exportDepartmentExcel = (department: string) => {
    if (!department || department.toLowerCase() === 'all') {
      addToast('warning', 'Select Department First', 'Please select a specific department before exporting data.');
      return;
    }

    const targetSubs = submissions.filter(s => s.department.toLowerCase() === department.toLowerCase());

    if (targetSubs.length === 0) {
      addToast('warning', 'No Records Found', `No submissions found for department: ${department}`);
      return;
    }

    const safeDept = (department || 'All').replace(/[^a-zA-Z0-9]/g, '_');
    const filename = `Montefiore_Workday_EIB_${safeDept}_${new Date().toISOString().substring(0, 10)}.xlsx`;
    const count = downloadWorkdayEIBExcel(filename, targetSubs, costCenters);
    addToast('success', 'Workday EIB Export Ready', `Downloaded ${count} session pay records in Workday EIB format for ${department}.`);
  };

  // Export Master EIB Batch Excel
  const exportEIBBatchExcel = () => {
    const targetSubs = submissions.filter(
      s => s.status === 'In EIB Batch' || s.status === 'Uploaded to Sandbox' || s.status === 'Sandbox Error' || s.status === 'Validated'
    );

    if (targetSubs.length === 0) {
      addToast('warning', 'No EIB Records', 'No validated or batched submissions available to export.');
      return;
    }

    const filename = `Montefiore_Workday_EIB_Master_${new Date().toISOString().substring(0, 10)}.xlsx`;
    const count = downloadWorkdayEIBExcel(filename, targetSubs, costCenters);
    logAudit('Compensation Reviewer', 'Reviewer', 'EIB_EXCEL_EXPORTED', 'BATCH-MASTER', `Exported ${count} line items in Workday EIB v45.0 format (${filename}).`);
    addToast('success', 'Workday EIB Master Downloaded', `Exported ${count} records in Workday EIB v45.0 format.`);
  };

  // Import Workday EIB (.xlsx) file into Submissions Queue
  const importWorkdayEIBFile = async (file: File) => {
    try {
      const importedSubs = await parseWorkdayEIBExcel(file, currentPayrollCycle);
      if (importedSubs.length === 0) {
        addToast('warning', 'No Records Imported', `No valid data rows found in ${file.name}.`);
        return;
      }

      setSubmissions((prev) => [...importedSubs, ...prev]);

      // Register any new cost centers/worktags from the uploaded EIB file
      setCostCenters((prev) => {
        const existingCodes = new Set(prev.map(c => c.code));
        const newCCs: CostCenter[] = [];
        importedSubs.forEach(sub => {
          sub.lineItems.forEach(line => {
            line.costCenterAllocations.forEach(alloc => {
              if (alloc.costCenterCode && !existingCodes.has(alloc.costCenterCode)) {
                existingCodes.add(alloc.costCenterCode);
                newCCs.push({
                  code: alloc.costCenterCode,
                  description: alloc.costCenterCode.replace(/^8000\s*-\s*0+\s*/, ''),
                  company: '8000 (FPG)',
                  active: true
                });
              }
            });
          });
        });
        return newCCs.length > 0 ? [...prev, ...newCCs] : prev;
      });

      const totalLines = importedSubs.reduce((acc, s) => acc + s.lineItems.length, 0);
      logAudit('System Import', currentRole, 'EIB_EXCEL_IMPORTED', 'EIB-IMPORT', `Imported ${importedSubs.length} submissions (${totalLines} requests) from ${file.name}.`);
      logAgentActivity('Intake & Ingestion Agent', `Parsed Workday EIB file "${file.name}": loaded ${importedSubs.length} submissions (${totalLines} lines) into Approval Queue.`, 'success');
      addToast('success', 'Workday EIB Imported', `Loaded ${importedSubs.length} submissions (${totalLines} requests) from ${file.name}.`);
    } catch (err) {
      addToast('error', 'Import Failed', err instanceof Error ? err.message : 'Unable to parse Workday EIB Excel file.');
    }
  };

  // Export Cost Center Reporting for PFG & Finance
  const exportPFGCostCenterReport = (payrollCycle?: string) => {
    const cycle = payrollCycle || currentPayrollCycle;
    const targetSubs = submissions.filter(s => s.payrollCycle === cycle || !payrollCycle);

    const map = new Map<string, {
      code: string;
      desc: string;
      company: string;
      units: number;
      amount: number;
      employees: Set<string>;
      linesCount: number;
      isPFG: boolean;
      depts: Set<string>;
    }>();

    targetSubs.forEach(sub => {
      sub.lineItems.forEach(line => {
        line.costCenterAllocations.forEach(alloc => {
          const ccDef = costCenters.find(c => c.code === alloc.costCenterCode);
          const isPFG = alloc.costCenterCode.includes('PFG') || (ccDef?.company.includes('PFG') ?? false);
          
          if (!map.has(alloc.costCenterCode)) {
            map.set(alloc.costCenterCode, {
              code: alloc.costCenterCode,
              desc: ccDef?.description || 'Cost Center',
              company: ccDef?.company || 'Montefiore Health System',
              units: 0,
              amount: 0,
              employees: new Set<string>(),
              linesCount: 0,
              isPFG,
              depts: new Set<string>()
            });
          }

          const entry = map.get(alloc.costCenterCode)!;
          entry.units += line.units * (alloc.percentage / 100);
          entry.amount += alloc.amount;
          entry.employees.add(line.employeeEzid);
          entry.linesCount += 1;
          entry.depts.add(sub.department);
        });
      });
    });

    const headers = [
      'Cost Center Code',
      'Cost Center Description',
      'Operating Entity / Company',
      'Associated Departments',
      'Is PFG Group',
      'Payroll Cycle',
      'Allocated Units',
      'Total Allocated Amount ($)',
      'Physicians Count',
      'Total Session Lines',
      'Finance Review Status'
    ];

    const rows: (string | number)[][] = Array.from(map.values()).map(item => [
      item.code,
      item.desc,
      item.company,
      Array.from(item.depts).join(', '),
      item.isPFG ? 'YES (PFG Faculty)' : 'No (Hospital Core)',
      cycle,
      item.units.toFixed(1),
      item.amount.toFixed(2),
      item.employees.size,
      item.linesCount,
      'Pending Finance Approval'
    ]);

    const filename = `Montefiore_PFG_Finance_CostCenter_Report_${cycle}_${new Date().toISOString().substring(0, 10)}.csv`;
    downloadCSV(filename, headers, rows);
    addToast('success', 'PFG Finance Report Exported', `Generated Cost Center breakdown for ${rows.length} cost centers.`);
  };

  // Create New Submission
  const createSubmission = (data: Omit<SessionSubmission, 'id' | 'submissionDate' | 'agingDays' | 'validationFlags'>) => {
    const cycle = data.payrollCycle || currentPayrollCycle;
    const newId = `SUB-${cycle}-${Math.floor(1000 + Math.random() * 9000)}`;
    const requiredApprovalLevel = data.totalAmount > 2000 ? 'VP/SVP' : 'Manager/Director';
    
    const { items, flags, hasExceptions } = validateLineItemsAndFlags(data.lineItems, data.totalAmount);

    const initialStatus = data.status === 'Draft' 
      ? 'Draft' 
      : hasExceptions 
        ? 'Attention Required' 
        : 'Pending Approval';

    const newSub: SessionSubmission = {
      id: newId,
      payrollCycle: cycle,
      initiatorName: data.initiatorName || 'Dr. Sarah Jenkins',
      department: data.department,
      submissionDate: new Date().toISOString().substring(0, 10),
      status: initialStatus,
      lineItems: items,
      totalAmount: data.totalAmount,
      requiredApprovalLevel,
      approverAssigned: requiredApprovalLevel === 'VP/SVP' ? 'Dr. VP Harrison (SVP)' : 'O\'Brian (Manager)',
      agingDays: 0,
      validationFlags: flags
    };

    setSubmissions((prev) => [newSub, ...prev]);

    logAudit(
      newSub.initiatorName,
      'Initiator',
      initialStatus === 'Draft' ? 'SUBMISSION_DRAFTED' : 'SUBMISSION_CREATED',
      newId,
      `Submitted Session Pay request [Cycle: ${cycle}] totaling $${data.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} for ${data.department}. Assigned approval level: ${requiredApprovalLevel}.`
    );

    logAgentActivity(
      'Intake & Ingestion Agent',
      `Parsed submission ${newId} (Cycle: ${cycle}). Verified template structure & auto-assigned ${requiredApprovalLevel} routing rule.`,
      hasExceptions ? 'warning' : 'success',
      newId
    );

    if (hasExceptions) {
      logAgentActivity(
        'Validation Agent',
        `Auto-flagged items requiring attention on submission ${newId}: ${items.filter(i => i.lineStatus !== 'valid').map(i => i.lineStatus).join(', ')}`,
        'warning',
        newId
      );
      addToast('warning', 'Attention Required', `${newId} was flagged with items requiring review.`);
    } else {
      addToast('success', 'Submission Created', `${newId} successfully routed to ${requiredApprovalLevel} for approval.`);
    }
  };

  // Approve Single Submission
  const approveSubmission = (submissionId: string, comments: string) => {
    setSubmissions((prev) => prev.map((sub) => {
      if (sub.id === submissionId) {
        return {
          ...sub,
          status: 'Approved',
          approvalDate: new Date().toISOString().substring(0, 10),
          approvalComments: comments || 'Approved by authorized authority.'
        };
      }
      return sub;
    }));

    const roleName = currentRole === 'approver_vp' ? 'Approver (VP/SVP)' : 'Approver (Manager)';
    logAudit('O\'Brian / Dr. Harrison', roleName, 'SUBMISSION_APPROVED', submissionId, `Approved submission. Note: "${comments || 'No comments'}"`);
    logAgentActivity('Validation Agent', `Submission ${submissionId} approved by ${roleName}. Moved to Validation Workbench.`, 'success', submissionId);
    addToast('success', 'Submission Approved', `${submissionId} has been approved and moved to the Compensation Reviewer queue.`);
  };

  // Mass Approve Multiple Submissions
  const massApproveSubmissions = (submissionIds: string[], comments: string) => {
    const idSet = new Set(submissionIds);
    setSubmissions((prev) => prev.map((sub) => {
      if (idSet.has(sub.id)) {
        return {
          ...sub,
          status: 'Approved',
          approvalDate: new Date().toISOString().substring(0, 10),
          approvalComments: comments || 'Mass approved by authorized authority.'
        };
      }
      return sub;
    }));

    const roleName = currentRole === 'approver_vp' ? 'Approver (VP/SVP)' : 'Approver (Manager)';
    submissionIds.forEach(id => {
      logAudit('O\'Brian / Dr. Harrison', roleName, 'SUBMISSION_MASS_APPROVED', id, `Mass approved as part of batch (${submissionIds.length} submissions). Note: "${comments || 'Batch sign-off'}"`);
    });
    logAgentActivity('Validation Agent', `Mass approved ${submissionIds.length} submissions. Routed to Validation Workbench.`, 'success');
    addToast('success', 'Mass Approval Completed', `Successfully approved ${submissionIds.length} submissions in batch.`);
  };

  // Reject Submission
  const rejectSubmission = (submissionId: string, reason: string) => {
    setSubmissions((prev) => prev.map((sub) => {
      if (sub.id === submissionId) {
        return {
          ...sub,
          status: 'Rejected',
          rejectionReason: reason,
          lineItems: sub.lineItems.map(l => ({ ...l, approvalStatus: 'Rejected', rejectionReason: l.rejectionReason || reason }))
        };
      }
      return sub;
    }));

    const roleName = currentRole === 'approver_vp' ? 'Approver (VP/SVP)' : 'Approver (Manager)';
    logAudit('Approver', roleName, 'SUBMISSION_REJECTED', submissionId, `Rejected submission. Reason: "${reason}"`);
    logAgentActivity('Exception & Resolution Agent', `Submission ${submissionId} rejected by approver. Returned to Initiator with feedback: ${reason}`, 'error', submissionId);
    addToast('error', 'Submission Rejected', `${submissionId} rejected and returned to Initiator.`);
  };

  // Approve Individual Line Item in Approver Queue
  const approveLineItem = (submissionId: string, lineItemId: string, comments?: string) => {
    const targetSub = submissions.find(s => s.id === submissionId);
    if (!targetSub) return;

    const updatedLines = targetSub.lineItems.map(l =>
      l.id === lineItemId ? { ...l, approvalStatus: 'Approved' as const, rejectionReason: undefined } : l
    );
    const nonRejectedTotal = updatedLines
      .filter(l => l.approvalStatus !== 'Rejected')
      .reduce((acc, l) => acc + l.lineAmount, 0);
    const allDecided = updatedLines.every(l => l.approvalStatus === 'Approved' || l.approvalStatus === 'Rejected');
    const hasApproved = updatedLines.some(l => l.approvalStatus === 'Approved');
    const finalizedStatus: 'Pending Approval' | 'Approved' | 'Rejected' = allDecided
      ? (hasApproved ? 'Approved' : 'Rejected')
      : 'Pending Approval';

    setSubmissions((prev) => prev.map((sub) => {
      if (sub.id !== submissionId) return sub;
      return {
        ...sub,
        lineItems: updatedLines,
        totalAmount: nonRejectedTotal,
        status: allDecided ? finalizedStatus : sub.status,
        approvalDate: finalizedStatus === 'Approved' ? new Date().toISOString().substring(0, 10) : sub.approvalDate,
        approvalComments: finalizedStatus === 'Approved' ? (comments || sub.approvalComments || 'Approved line-by-line by authorized authority.') : sub.approvalComments
      };
    }));

    const roleName = currentRole === 'approver_vp' ? 'Approver (VP/SVP)' : 'Approver (Manager)';
    logAudit('Approver', roleName, 'LINE_ITEM_APPROVED', submissionId, `Approved individual request ${lineItemId} in ${submissionId}.`);
    if (finalizedStatus === 'Approved') {
      logAgentActivity('Validation Agent', `All requests in ${submissionId} decided. Submission approved and moved to Validation Workbench.`, 'success', submissionId);
      addToast('success', 'Submission Finalized & Approved', `Line ${lineItemId} approved. All requests in ${submissionId} are now decided.`);
    } else {
      addToast('success', 'Request Approved', `Approved individual request ${lineItemId} in ${submissionId}.`);
    }
  };

  // Reject Individual Line Item in Approver Queue
  const rejectLineItem = (submissionId: string, lineItemId: string, reason: string) => {
    const targetSub = submissions.find(s => s.id === submissionId);
    if (!targetSub) return;

    const updatedLines = targetSub.lineItems.map(l =>
      l.id === lineItemId ? { ...l, approvalStatus: 'Rejected' as const, rejectionReason: reason } : l
    );
    const nonRejectedTotal = updatedLines
      .filter(l => l.approvalStatus !== 'Rejected')
      .reduce((acc, l) => acc + l.lineAmount, 0);
    const allDecided = updatedLines.every(l => l.approvalStatus === 'Approved' || l.approvalStatus === 'Rejected');
    const hasApproved = updatedLines.some(l => l.approvalStatus === 'Approved');
    const finalizedStatus: 'Pending Approval' | 'Approved' | 'Rejected' = allDecided
      ? (hasApproved ? 'Approved' : 'Rejected')
      : 'Pending Approval';

    setSubmissions((prev) => prev.map((sub) => {
      if (sub.id !== submissionId) return sub;
      return {
        ...sub,
        lineItems: updatedLines,
        totalAmount: nonRejectedTotal,
        status: allDecided ? finalizedStatus : sub.status,
        approvalDate: finalizedStatus === 'Approved' ? new Date().toISOString().substring(0, 10) : sub.approvalDate,
        rejectionReason: finalizedStatus === 'Rejected' ? reason : sub.rejectionReason
      };
    }));

    const roleName = currentRole === 'approver_vp' ? 'Approver (VP/SVP)' : 'Approver (Manager)';
    logAudit('Approver', roleName, 'LINE_ITEM_REJECTED', submissionId, `Rejected individual request ${lineItemId} in ${submissionId}. Reason: "${reason}"`);
    if (finalizedStatus === 'Rejected') {
      addToast('error', 'Submission Rejected', `All requests in ${submissionId} were rejected.`);
    } else if (finalizedStatus === 'Approved') {
      addToast('success', 'Submission Finalized', `Rejected ${lineItemId}; remaining approved requests in ${submissionId} moved to Validation Workbench.`);
    } else {
      addToast('warning', 'Request Rejected', `Rejected individual request ${lineItemId} in ${submissionId}.`);
    }
  };

  // Edit Individual Line Item in Approver Queue before Approval
  const editApproverLineItem = (submissionId: string, lineItemId: string, updatedLine: Partial<SessionLineItem>) => {
    setSubmissions((prev) => prev.map((sub) => {
      if (sub.id !== submissionId) return sub;
      const updatedLines = sub.lineItems.map((line) => {
        if (line.id !== lineItemId) return line;
        const merged = { ...line, ...updatedLine };
        merged.lineAmount = Number((merged.units * merged.unitRate).toFixed(2));
        if (merged.costCenterAllocations && merged.costCenterAllocations.length > 0) {
          merged.costCenterAllocations = merged.costCenterAllocations.map(alloc => ({
            ...alloc,
            amount: Number(((merged.lineAmount * alloc.percentage) / 100).toFixed(2))
          }));
        }
        return merged;
      });

      const newTotal = updatedLines
        .filter(l => l.approvalStatus !== 'Rejected')
        .reduce((acc, l) => acc + l.lineAmount, 0);
      const requiredApprovalLevel = newTotal > 2000 ? 'VP/SVP' : 'Manager/Director';

      return {
        ...sub,
        lineItems: updatedLines,
        totalAmount: newTotal,
        requiredApprovalLevel
      };
    }));

    const roleName = currentRole === 'approver_vp' ? 'Approver (VP/SVP)' : 'Approver (Manager)';
    logAudit('Approver', roleName, 'APPROVER_LINE_ITEM_EDITED', submissionId, `Edited request ${lineItemId} in ${submissionId} prior to approval.`);
    addToast('success', 'Request Updated', `Saved changes to ${lineItemId} in ${submissionId}.`);
  };

  // Resolve Line Item in Reviewer Workbench
  const resolveLineItemException = (submissionId: string, lineItemId: string, updatedLine: Partial<SessionLineItem>) => {
    setSubmissions((prev) => prev.map((sub) => {
      if (sub.id === submissionId) {
        const updatedLines = sub.lineItems.map((line) => {
          if (line.id === lineItemId) {
            const merged = { ...line, ...updatedLine };
            if (updatedLine.units !== undefined || updatedLine.unitRate !== undefined) {
              merged.lineAmount = merged.units * merged.unitRate;
            }
            merged.lineStatus = 'valid';
            merged.exceptionMessage = undefined;
            return merged;
          }
          return line;
        });

        const newTotal = updatedLines.reduce((acc, l) => acc + l.lineAmount, 0);
        const remainingExceptions = updatedLines.some(l => l.lineStatus !== 'valid');

        return {
          ...sub,
          lineItems: updatedLines,
          totalAmount: newTotal,
          status: remainingExceptions ? 'Attention Required' : 'Validated',
          validationFlags: {
            ...sub.validationFlags,
            eligibility: true,
            duplicates: true,
            terminated: true,
            costCenter: true
          }
        };
      }
      return sub;
    }));

    logAudit('Compensation Reviewer', 'Reviewer', 'EXCEPTION_RESOLVED', submissionId, `Corrected line item ${lineItemId} in submission ${submissionId}.`);
    logAgentActivity('Exception & Resolution Agent', `Resolved line item on ${submissionId}. Line item updated & marked valid.`, 'success', submissionId);
    addToast('success', 'Item Resolved', `Updated line item in ${submissionId}.`);
  };

  // Bulk Validate Submissions
  const bulkValidateSubmissions = (submissionIds: string[]) => {
    setSubmissions((prev) => prev.map((sub) => {
      if (submissionIds.includes(sub.id)) {
        return {
          ...sub,
          status: 'Validated',
          validatedBy: 'Compensation Reviewer',
          validatedDate: new Date().toISOString().substring(0, 10),
          validationFlags: { eligibility: true, duplicates: true, terminated: true, costCenter: true, approvalThreshold: true }
        };
      }
      return sub;
    }));

    submissionIds.forEach(id => {
      logAudit('Compensation Reviewer', 'Reviewer', 'SUBMISSION_VALIDATED', id, `Bulk validated submission ${id}.`);
    });
    logAgentActivity('Validation Agent', `Bulk validated ${submissionIds.length} approved submissions. Ready for EIB master batching.`, 'success');
    addToast('success', 'Submissions Validated', `${submissionIds.length} submissions marked as Validated.`);
  };

  // Generate EIB Batch
  const generateEIBBatch = () => {
    let count = 0;
    setSubmissions((prev) => prev.map((sub) => {
      if (sub.status === 'Validated') {
        count++;
        return { ...sub, status: 'In EIB Batch' };
      }
      return sub;
    }));

    if (count > 0) {
      logAudit('Compensation Reviewer', 'Reviewer', 'EIB_BATCH_GENERATED', 'BATCH-MASTER', `Consolidated ${count} validated submissions into Workday EIB Master Template.`);
      logAgentActivity('EIB Generation Agent', `Auto-converted ${count} validated submissions into Workday EIB XML format.`, 'info');
      addToast('success', 'EIB Batch Generated', `${count} submissions added to Workday EIB Master File.`);
    } else {
      addToast('info', 'No Validated Submissions', 'There are no submissions in Validated status to batch.');
    }
  };

  // Run Sandbox Simulation
  const runSandboxSimulation = (shouldFail: boolean = false) => {
    let batchCount = 0;
    setSubmissions((prev) => prev.map((sub) => {
      if (sub.status === 'In EIB Batch' || sub.status === 'Uploaded to Sandbox' || sub.status === 'Sandbox Error') {
        batchCount++;
        if (shouldFail) {
          return {
            ...sub,
            status: 'Sandbox Error',
            sandboxLoadSuccess: false,
            sandboxErrors: ['Workday Error 4012: Cost Center CC-4521-UNK inactive in Costing Company hierarchy.', 'Workday Error 8011: Date of Service precedes active employment start.']
          };
        } else {
          return {
            ...sub,
            status: 'Uploaded to Sandbox',
            sandboxLoadSuccess: true,
            sandboxErrors: []
          };
        }
      }
      return sub;
    }));

    if (shouldFail) {
      logAudit('SPAA Workday Integration Agent', 'AI System Agent', 'SANDBOX_LOAD_FAILED', 'BATCH-MASTER', 'Workday Sandbox returned 2 load errors: Cost Center inactive & Date of service range mismatch.');
      logAgentActivity('Workday Integration Agent', 'Workday Sandbox validation returned 2 structural errors.', 'error');
      addToast('error', 'Sandbox Load Failed', 'Workday Sandbox returned load errors. Please resolve errors before promoting.');
    } else {
      logAudit('SPAA Workday Integration Agent', 'AI System Agent', 'SANDBOX_LOAD_SUCCESS', 'BATCH-MASTER', 'Workday Sandbox 100% Clean Load achieved. All rows validated.');
      logAgentActivity('Workday Integration Agent', 'Workday Sandbox load completed with 100% clean verification. Ready for Production promotion.', 'success');
      addToast('success', '100% Clean Sandbox Load', 'Workday Sandbox validation passed cleanly! Production promotion unlocked.');
    }
  };

  // Fix Sandbox Errors
  const fixSandboxErrors = () => {
    setSubmissions((prev) => prev.map((sub) => {
      if (sub.status === 'Sandbox Error') {
        const updatedLines = sub.lineItems.map((line) => {
          const updatedAllocations = line.costCenterAllocations.map(c => 
            c.costCenterCode === 'CC-4521-UNK' ? { ...c, costCenterCode: 'CC-9010-EXEC' } : c
          );
          return { ...line, costCenterAllocations: updatedAllocations, lineStatus: 'valid' as const };
        });
        return {
          ...sub,
          lineItems: updatedLines,
          status: 'Uploaded to Sandbox',
          sandboxLoadSuccess: true,
          sandboxErrors: []
        };
      }
      return sub;
    }));

    logAudit('Compensation Reviewer', 'Reviewer', 'SANDBOX_ERRORS_RESOLVED', 'BATCH-MASTER', 'Corrected invalid cost center allocation CC-4521-UNK -> CC-9010-EXEC.');
    logAgentActivity('Workday Integration Agent', 'Autonomous correction applied to Sandbox error patterns. Re-verified 100% clean load.', 'success');
    addToast('success', 'Sandbox Errors Corrected', 'Updated cost center allocations to active Workday costing structure.');
  };

  // Promote to Production
  const promoteToProduction = () => {
    let count = 0;
    const today = new Date().toISOString().substring(0, 10);

    setSubmissions((prev) => prev.map((sub) => {
      if (sub.status === 'Uploaded to Sandbox' && sub.sandboxLoadSuccess) {
        count++;
        return {
          ...sub,
          status: 'Posted to Production',
          postedDate: today
        };
      }
      return sub;
    }));

    if (count > 0) {
      logAudit('SPAA Workday Integration Agent', 'AI System Agent', 'POSTED_TO_PRODUCTION', 'WORKDAY-PROD', `Promoted ${count} clean submissions to Workday Payroll Production.`);
      logAgentActivity('Workday Integration Agent', `Successfully posted ${count} submissions to Workday Payroll Production for upcoming biweekly run.`, 'success');
      addToast('success', 'Posted to Workday Production', `${count} session pay submissions posted to Production Payroll!`);
    } else {
      addToast('warning', 'No Clean Sandbox Batch', 'Must achieve 100% Clean Sandbox Load before promoting to Production.');
    }
  };

  // Resolve Reconciliation Discrepancy
  const resolveReconciliation = (recId: string, resolutionNotes: string) => {
    setReconciliationRecords((prev) => prev.map((r) => {
      if (r.id === recId) {
        return {
          ...r,
          status: 'Matched',
          actualPaidAmount: r.postedAmount,
          resolutionNotes: `Resolved: ${resolutionNotes}`
        };
      }
      return r;
    }));

    logAudit('Compensation Reviewer', 'Reviewer', 'RECONCILIATION_RESOLVED', recId, `Resolved payroll discrepancy: ${resolutionNotes}`);
    logAgentActivity('Reconciliation & Audit Agent', `Reconciliation record ${recId} resolved and matched to Workday Activity Pay Detail.`, 'success');
    addToast('success', 'Reconciliation Resolved', `Updated payment record ${recId}.`);
  };

  // Admin Actions
  const addSessionType = (st: Omit<SessionType, 'id'>) => {
    const id = `ST-${Math.floor(10 + Math.random() * 90)}`;
    const newSt = { ...st, id };
    setSessionTypes((prev) => [...prev, newSt]);
    logAudit('Administrator', 'Admin', 'SESSION_TYPE_CREATED', id, `Created session type "${st.name}" with rate $${st.defaultRate}`);
    addToast('success', 'Session Type Added', `Added ${st.name} to rate reference table.`);
  };

  const updateSessionType = (st: SessionType) => {
    setSessionTypes((prev) => prev.map(item => item.id === st.id ? st : item));
    logAudit('Administrator', 'Admin', 'SESSION_TYPE_UPDATED', st.id, `Updated rate table for ${st.name}`);
    addToast('success', 'Session Type Updated', `Saved changes for ${st.name}`);
  };

  const addCostCenter = (cc: CostCenter) => {
    setCostCenters((prev) => [...prev, cc]);
    logAudit('Administrator', 'Admin', 'COST_CENTER_CREATED', cc.code, `Added cost center ${cc.code}`);
    addToast('success', 'Cost Center Added', `Added ${cc.code} to costing company hierarchy.`);
  };

  const updateCostCenter = (cc: CostCenter) => {
    setCostCenters((prev) => prev.map(c => c.code === cc.code ? cc : c));
    logAudit('Administrator', 'Admin', 'COST_CENTER_UPDATED', cc.code, `Updated cost center ${cc.code}`);
    addToast('success', 'Cost Center Updated', `Saved updates for ${cc.code}`);
  };

  const adminActionOnSubmission = (submissionId: string, actionType: 'Modify' | 'Cancel' | 'Rescind', reason: string) => {
    setSubmissions((prev) => prev.map((sub) => {
      if (sub.id === submissionId) {
        return {
          ...sub,
          status: actionType === 'Cancel' ? 'Rejected' : actionType === 'Rescind' ? 'Draft' : sub.status,
          rejectionReason: actionType === 'Cancel' ? `Cancelled by Admin: ${reason}` : sub.rejectionReason
        };
      }
      return sub;
    }));

    logAudit('Administrator', 'Admin', `SUBMISSION_${actionType.toUpperCase()}`, submissionId, `Admin executed ${actionType} on ${submissionId}. Mandatory Reason: "${reason}"`);
    logAgentActivity('Exception & Resolution Agent', `Admin override: ${actionType} applied to ${submissionId}. Reason: ${reason}`, 'warning', submissionId);
    addToast('info', `Submission ${actionType}ed`, `Admin action ${actionType} recorded for ${submissionId}.`);
  };

  // Reset Demo Data
  const resetDemoData = () => {
    setEmployees(initialEmployees);
    setCostCenters(initialCostCenters);
    setSessionTypes(initialSessionTypes);
    setSubmissions(initialSubmissions);
    setAuditLogs(initialAuditLogs);
    setReconciliationRecords(initialReconciliationRecords);
    setAgentActivities(initialAgentActivities);
    addToast('info', 'Demo State Reset', 'Restored all seed submissions, audit logs, and reference tables.');
  };

  // Trigger SPAA Auto-Agent Suite Simulation
  const runAutoAgentSuite = () => {
    setIsAgentDrawerOpen(true);
    logAgentActivity('Intake & Ingestion Agent', 'Initiated automated biweekly intake scan across department portals.', 'info');
    setTimeout(() => {
      logAgentActivity('Validation Agent', 'Ran automated eligibility, duplicate, and cost center checks across active queue.', 'success');
      logAgentActivity('EIB Generation Agent', 'Prepared master EIB batch candidate list.', 'info');
      addToast('success', 'SPAA Agent Suite Triggered', '6 Autonomous Agents scanned queue and executed business rule checks.');
    }, 1200);
  };

  return (
    <AppContext.Provider value={{
      currentRole,
      setCurrentRole,
      activeTab,
      setActiveTab,
      currentPayrollCycle,
      setCurrentPayrollCycle,
      availablePayrollCycles,
      employees,
      costCenters,
      sessionTypes,
      submissions,
      auditLogs,
      reconciliationRecords,
      agentActivities,
      isCostCenterModalOpen,
      setIsCostCenterModalOpen,
      isEmployeeSearchModalOpen,
      setIsEmployeeSearchModalOpen,
      toasts,
      addToast,
      removeToast,
      createSubmission,
      approveSubmission,
      massApproveSubmissions,
      rejectSubmission,
      approveLineItem,
      rejectLineItem,
      editApproverLineItem,
      resolveLineItemException,
      bulkValidateSubmissions,
      generateEIBBatch,
      exportEIBBatchExcel,
      runSandboxSimulation,
      fixSandboxErrors,
      promoteToProduction,
      resolveReconciliation,
      exportDepartmentExcel,
      exportPFGCostCenterReport,
      importWorkdayEIBFile,
      addSessionType,
      updateSessionType,
      addCostCenter,
      updateCostCenter,
      adminActionOnSubmission,
      resetDemoData,
      runAutoAgentSuite,
      isAgentDrawerOpen,
      setIsAgentDrawerOpen,
      isMobileMenuOpen,
      setIsMobileMenuOpen
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
