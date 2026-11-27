export type Role = 
  | 'initiator' 
  | 'approver_manager' 
  | 'approver_vp' 
  | 'reviewer' 
  | 'admin';

export type EmploymentStatus = 'Active' | 'Terminated';

export interface Employee {
  ezid: string;
  name: string;
  department: string;
  status: EmploymentStatus;
  jobTitle: string;
}

export interface SessionType {
  id: string;
  name: string;
  defaultRate: number;
  department: string;
  editable: boolean; // true ONLY for Moonlighting
}

export interface CostCenter {
  code: string;
  description: string;
  company: string;
  active: boolean;
}

export interface CostAllocation {
  costCenterCode: string;
  percentage: number;
  amount: number;
}

export type LineItemStatus = 
  | 'valid' 
  | 'duplicate_flag' 
  | 'terminated_flag' 
  | 'rate_override_flag' 
  | 'invalid_cost_center';

export interface SessionLineItem {
  id: string;
  employeeEzid: string;
  employeeName: string;
  orgUnit: string;
  sessionTypeId: string;
  sessionTypeName: string;
  dateOfService: string;
  units: number;
  unitRate: number;
  lineAmount: number;
  costCenterAllocations: CostAllocation[];
  lineStatus: LineItemStatus;
  exceptionMessage?: string;
  approvalStatus?: 'Pending' | 'Approved' | 'Rejected';
  rejectionReason?: string;
}

export type SubmissionStatus =
  | 'Draft'
  | 'Submitted'
  | 'Pending Approval'
  | 'Approved'
  | 'Rejected'
  | 'Validated'
  | 'Exception'
  | 'Attention Required'
  | 'In EIB Batch'
  | 'Uploaded to Sandbox'
  | 'Sandbox Error'
  | 'Posted to Production'
  | 'Reconciled';

export interface ValidationFlags {
  eligibility: boolean; // true = passed
  duplicates: boolean;
  terminated: boolean;
  costCenter: boolean;
  approvalThreshold: boolean;
}

export interface SessionSubmission {
  id: string;
  payrollCycle: string; // e.g. '2026-BW17'
  initiatorName: string;
  department: string;
  submissionDate: string;
  status: SubmissionStatus;
  lineItems: SessionLineItem[];
  totalAmount: number;
  requiredApprovalLevel: 'Manager/Director' | 'VP/SVP';
  approverAssigned?: string;
  approvalDate?: string;
  approvalComments?: string;
  rejectionReason?: string;
  validatedBy?: string;
  validatedDate?: string;
  sandboxLoadSuccess?: boolean;
  sandboxErrors?: string[];
  postedDate?: string;
  agingDays: number;
  validationFlags: ValidationFlags;
}

export interface PFGCostCenterSummary {
  costCenterCode: string;
  costCenterDescription: string;
  company: string;
  department: string;
  totalUnits: number;
  totalAmount: number;
  employeeCount: number;
  lineItemCount: number;
  isPFG: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  submissionId: string;
  details: string;
  beforeState?: string;
  afterState?: string;
}

export interface ReconciliationRecord {
  id: string;
  submissionId: string;
  employeeEzid: string;
  employeeName: string;
  sessionTypeName: string;
  postedAmount: number;
  actualPaidAmount: number;
  payPeriod: string;
  status: 'Matched' | 'Amount Discrepancy' | 'Missing Payment' | 'Unapproved Paid';
  resolutionNotes?: string;
}

export type AgentName = 
  | 'Intake & Ingestion Agent'
  | 'Validation Agent'
  | 'Exception & Resolution Agent'
  | 'EIB Generation Agent'
  | 'Workday Integration Agent'
  | 'Reconciliation & Audit Agent';

export interface AgentActivity {
  id: string;
  timestamp: string;
  agentName: AgentName;
  action: string;
  status: 'info' | 'success' | 'warning' | 'error';
  submissionId?: string;
}
