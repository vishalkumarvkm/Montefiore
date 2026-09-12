import { 
  Employee, 
  SessionType, 
  CostCenter, 
  SessionSubmission, 
  AuditLogEntry, 
  ReconciliationRecord,
  AgentActivity
} from '../types';

export const initialEmployees: Employee[] = [
  { ezid: 'EZ10092', name: 'Dr. Sarah Jenkins', department: 'Cardiology', status: 'Active', jobTitle: 'Attending Physician' },
  { ezid: 'EZ10144', name: 'Dr. Michael Chen', department: 'Surgery', status: 'Active', jobTitle: 'Chief Surgical Fellow' },
  { ezid: 'EZ10288', name: 'Dr. Amanda Rivera', department: 'Pediatrics', status: 'Active', jobTitle: 'Pediatric Specialist' },
  { ezid: 'EZ10355', name: 'Dr. Robert Taylor', department: 'Emergency Medicine', status: 'Active', jobTitle: 'ER Physician' },
  { ezid: 'EZ10412', name: 'Dr. Emily Vance', department: 'Oncology', status: 'Active', jobTitle: 'Oncology Fellow' },
  { ezid: 'EZ10599', name: 'Dr. David Kim', department: 'Radiology', status: 'Terminated', jobTitle: 'Radiology Specialist (Resigned)' },
  { ezid: 'EZ10633', name: 'Dr. Maria Santos', department: 'Internal Medicine', status: 'Active', jobTitle: 'Hospitalist' },
  { ezid: 'EZ10780', name: 'Dr. James Wilson', department: 'Neurology', status: 'Active', jobTitle: 'Neurologist' },
  { ezid: 'EZ10811', name: 'Dr. Lisa Patel', department: 'Cardiology', status: 'Active', jobTitle: 'Associate Director' },
  { ezid: 'EZ10940', name: 'Dr. Anthony Russo', department: 'Surgery', status: 'Terminated', jobTitle: 'Surgeon (Terminated 07/15)' },
  { ezid: 'EZ11022', name: 'Dr. Jessica Martinez', department: 'Emergency Medicine', status: 'Active', jobTitle: 'Staff Physician' },
  { ezid: 'EZ11155', name: 'Dr. Brian O\'Connor', department: 'Pediatrics', status: 'Active', jobTitle: 'Neonatal Specialist' },
  { ezid: 'EZ11290', name: 'Dr. Sophia Zhang', department: 'Radiology', status: 'Active', jobTitle: 'Interventional Radiologist' },
  { ezid: 'EZ11314', name: 'Dr. Marcus Brody', department: 'Oncology', status: 'Active', jobTitle: 'Senior Hematologist' },
  { ezid: 'EZ11450', name: 'Dr. Rachel Adams', department: 'Neurology', status: 'Terminated', jobTitle: 'Associate Physician (Inactive)' },
  { ezid: 'EZ11566', name: 'Dr. Christopher Lee', department: 'Internal Medicine', status: 'Active', jobTitle: 'Chief Resident' },
  { ezid: 'EZ11620', name: 'Dr. Hannah Abbott', department: 'Cardiology', status: 'Active', jobTitle: 'Cardiovascular Fellow' },
  { ezid: 'EZ11789', name: 'Dr. Carlos Mendez', department: 'Surgery', status: 'Active', jobTitle: 'Trauma Specialist' },
  { ezid: 'EZ11844', name: 'Dr. Patricia Moore', department: 'Emergency Medicine', status: 'Active', jobTitle: 'ER Supervisor' },
  { ezid: 'EZ11901', name: 'Dr. Kevin Sterling', department: 'Pediatrics', status: 'Active', jobTitle: 'Pediatric Cardiologist' },
];

export const initialCostCenters: CostCenter[] = [
  { code: 'CC-1010-CARD', description: 'Cardiology Operating Fund', company: 'Montefiore Medical Center', active: true },
  { code: 'CC-2040-SURG', description: 'General Surgery Clinical Fund', company: 'Montefiore Medical Center', active: true },
  { code: 'CC-3050-PED', description: 'Pediatric Special Care Unit', company: 'Montefiore Medical Center', active: true },
  { code: 'CC-4060-EMERG', description: 'Emergency Trauma Services', company: 'Montefiore Medical Center', active: true },
  { code: 'CC-5080-ONC', description: 'Oncology Clinical Trials', company: 'Montefiore Einstein Center', active: true },
  { code: 'CC-6090-RAD', description: 'Diagnostic Imaging Unit', company: 'Montefiore Medical Center', active: true },
  { code: 'CC-7012-INT', description: 'Hospitalist Services Fund', company: 'Montefiore Medical Center', active: true },
  { code: 'CC-8025-NEURO', description: 'Neurology Special Programs', company: 'Montefiore Medical Center', active: true },
  { code: 'CC-PFG-CARD-110', description: 'PFG Cardiology Clinical Faculty', company: 'Montefiore Physician Faculty Group (PFG)', active: true },
  { code: 'CC-PFG-SURG-220', description: 'PFG Surgical Practice Fund', company: 'Montefiore Physician Faculty Group (PFG)', active: true },
  { code: 'CC-PFG-PED-330', description: 'PFG Pediatrics Specialist Group', company: 'Montefiore Physician Faculty Group (PFG)', active: true },
  { code: 'CC-4521-UNK', description: 'Legacy Allocation Pool (Inactive)', company: 'Montefiore Medical Center', active: false },
  { code: 'CC-9010-EXEC', description: 'Compensation Administrative Pool', company: 'Montefiore Health System', active: true },
];

export const initialSessionTypes: SessionType[] = [
  { id: 'ST-01', name: 'On-Call Shift Coverage', defaultRate: 175.00, department: 'All', editable: false },
  { id: 'ST-02', name: 'Moonlighting - Departmental', defaultRate: 250.00, department: 'All', editable: true }, // EDITABLE ONLY
  { id: 'ST-03', name: 'Extra Clinical Session (4 Hr)', defaultRate: 320.00, department: 'Clinical', editable: false },
  { id: 'ST-04', name: 'Surgical Overtime Assistance', defaultRate: 450.00, department: 'Surgery', editable: false },
  { id: 'ST-05', name: 'Weekend Hospitalist Rounding', defaultRate: 280.00, department: 'Internal Medicine', editable: false },
  { id: 'ST-06', name: 'Pediatric Tele-Consult Bonus', defaultRate: 150.00, department: 'Pediatrics', editable: false },
  { id: 'ST-07', name: 'Trauma Call Premium', defaultRate: 500.00, department: 'Emergency Medicine', editable: false },
  { id: 'ST-08', name: 'Oncology Research Session', defaultRate: 300.00, department: 'Oncology', editable: false },
];

export const initialSubmissions: SessionSubmission[] = [
  {
    id: 'SUB-2026-BW17-0801',
    payrollCycle: '2026-BW17',
    initiatorName: 'Dr. Sarah Jenkins',
    department: 'Cardiology',
    submissionDate: '2026-08-18',
    status: 'Pending Approval',
    totalAmount: 1875.00,
    requiredApprovalLevel: 'Manager/Director',
    approverAssigned: 'O\'Brian (Manager)',
    agingDays: 3,
    validationFlags: { eligibility: true, duplicates: true, terminated: true, costCenter: true, approvalThreshold: true },
    lineItems: [
      {
        id: 'L-101',
        employeeEzid: 'EZ10092',
        employeeName: 'Dr. Sarah Jenkins',
        orgUnit: 'Cardiology Outpatient',
        sessionTypeId: 'ST-01',
        sessionTypeName: 'On-Call Shift Coverage',
        dateOfService: '2026-08-14',
        units: 5,
        unitRate: 175.00,
        lineAmount: 875.00,
        costCenterAllocations: [{ costCenterCode: 'CC-PFG-CARD-110', percentage: 100, amount: 875.00 }],
        lineStatus: 'valid'
      },
      {
        id: 'L-102',
        employeeEzid: 'EZ10811',
        employeeName: 'Dr. Lisa Patel',
        orgUnit: 'Cardiology IC Unit',
        sessionTypeId: 'ST-03',
        sessionTypeName: 'Extra Clinical Session (4 Hr)',
        dateOfService: '2026-08-15',
        units: 3,
        unitRate: 320.00,
        lineAmount: 960.00,
        costCenterAllocations: [
          { costCenterCode: 'CC-1010-CARD', percentage: 50, amount: 480.00 },
          { costCenterCode: 'CC-PFG-CARD-110', percentage: 50, amount: 480.00 }
        ],
        lineStatus: 'valid'
      }
    ]
  },
  {
    id: 'SUB-2026-BW17-0802',
    payrollCycle: '2026-BW17',
    initiatorName: 'Dr. Michael Chen',
    department: 'Surgery',
    submissionDate: '2026-08-19',
    status: 'Pending Approval',
    totalAmount: 3800.00, // >$2,000 threshold requires VP/SVP!
    requiredApprovalLevel: 'VP/SVP',
    approverAssigned: 'Dr. VP Harrison (SVP Health System)',
    agingDays: 2,
    validationFlags: { eligibility: true, duplicates: true, terminated: true, costCenter: true, approvalThreshold: true },
    lineItems: [
      {
        id: 'L-201',
        employeeEzid: 'EZ10144',
        employeeName: 'Dr. Michael Chen',
        orgUnit: 'Surgical Suite A',
        sessionTypeId: 'ST-04',
        sessionTypeName: 'Surgical Overtime Assistance',
        dateOfService: '2026-08-16',
        units: 4,
        unitRate: 450.00,
        lineAmount: 1800.00,
        costCenterAllocations: [{ costCenterCode: 'CC-PFG-SURG-220', percentage: 100, amount: 1800.00 }],
        lineStatus: 'valid'
      },
      {
        id: 'L-202',
        employeeEzid: 'EZ11789',
        employeeName: 'Dr. Carlos Mendez',
        orgUnit: 'Trauma Surgery',
        sessionTypeId: 'ST-04',
        sessionTypeName: 'Surgical Overtime Assistance',
        dateOfService: '2026-08-17',
        units: 4,
        unitRate: 450.00,
        lineAmount: 1800.00,
        costCenterAllocations: [{ costCenterCode: 'CC-2040-SURG', percentage: 100, amount: 1800.00 }],
        lineStatus: 'valid'
      }
    ]
  },
  {
    id: 'SUB-2026-BW17-0803',
    payrollCycle: '2026-BW17',
    initiatorName: 'Dr. Amanda Rivera',
    department: 'Pediatrics',
    submissionDate: '2026-08-16',
    status: 'Attention Required', // Pre-seeded Attention Required: Terminated employee & duplicate service date
    totalAmount: 1900.00,
    requiredApprovalLevel: 'Manager/Director',
    agingDays: 5,
    validationFlags: { eligibility: false, duplicates: false, terminated: false, costCenter: true, approvalThreshold: true },
    lineItems: [
      {
        id: 'L-301',
        employeeEzid: 'EZ10599', // Terminated employee!
        employeeName: 'Dr. David Kim (Terminated)',
        orgUnit: 'Radiology Imaging',
        sessionTypeId: 'ST-01',
        sessionTypeName: 'On-Call Shift Coverage',
        dateOfService: '2026-08-10',
        units: 4,
        unitRate: 175.00,
        lineAmount: 700.00,
        costCenterAllocations: [{ costCenterCode: 'CC-6090-RAD', percentage: 100, amount: 700.00 }],
        lineStatus: 'terminated_flag',
        exceptionMessage: 'CRITICAL: Employee EZ10599 is marked Terminated in Workday HRIS (Resigned 06/30/2026). Exclude from Session Pay batch and route to Payroll off-cycle.'
      },
      {
        id: 'L-302',
        employeeEzid: 'EZ10288',
        employeeName: 'Dr. Amanda Rivera',
        orgUnit: 'Pediatric Clinic',
        sessionTypeId: 'ST-06',
        sessionTypeName: 'Pediatric Tele-Consult Bonus',
        dateOfService: '2026-08-12',
        units: 8,
        unitRate: 150.00,
        lineAmount: 1200.00,
        costCenterAllocations: [{ costCenterCode: 'CC-3050-PED', percentage: 100, amount: 1200.00 }],
        lineStatus: 'duplicate_flag',
        exceptionMessage: 'DUPLICATE WARNING: Dr. Amanda Rivera already submitted Pediatric Tele-Consult on 2026-08-12 in SUB-2026-0780.'
      }
    ]
  },
  {
    id: 'SUB-2026-BW17-0804',
    payrollCycle: '2026-BW17',
    initiatorName: 'Dr. Robert Taylor',
    department: 'Emergency Medicine',
    submissionDate: '2026-08-15',
    status: 'Approved',
    totalAmount: 1500.00,
    requiredApprovalLevel: 'Manager/Director',
    approverAssigned: 'O\'Brian (Manager)',
    approvalDate: '2026-08-17',
    approvalComments: 'Verified ER call log and staffing emergency. Approved.',
    agingDays: 4,
    validationFlags: { eligibility: true, duplicates: true, terminated: true, costCenter: true, approvalThreshold: true },
    lineItems: [
      {
        id: 'L-401',
        employeeEzid: 'EZ10355',
        employeeName: 'Dr. Robert Taylor',
        orgUnit: 'Emergency Trauma Center',
        sessionTypeId: 'ST-07',
        sessionTypeName: 'Trauma Call Premium',
        dateOfService: '2026-08-13',
        units: 3,
        unitRate: 500.00,
        lineAmount: 1500.00,
        costCenterAllocations: [{ costCenterCode: 'CC-4060-EMERG', percentage: 100, amount: 1500.00 }],
        lineStatus: 'valid'
      }
    ]
  },
  {
    id: 'SUB-2026-BW17-0805',
    payrollCycle: '2026-BW17',
    initiatorName: 'Dr. Emily Vance',
    department: 'Oncology',
    submissionDate: '2026-08-12',
    status: 'Validated',
    totalAmount: 2400.00,
    requiredApprovalLevel: 'VP/SVP',
    approverAssigned: 'Dr. VP Harrison (SVP)',
    approvalDate: '2026-08-14',
    approvalComments: 'Research protocol extra session approved.',
    validatedBy: 'Compensation Reviewer Team',
    validatedDate: '2026-08-15',
    agingDays: 7,
    validationFlags: { eligibility: true, duplicates: true, terminated: true, costCenter: true, approvalThreshold: true },
    lineItems: [
      {
        id: 'L-501',
        employeeEzid: 'EZ10412',
        employeeName: 'Dr. Emily Vance',
        orgUnit: 'Clinical Trials Lab',
        sessionTypeId: 'ST-08',
        sessionTypeName: 'Oncology Research Session',
        dateOfService: '2026-08-11',
        units: 8,
        unitRate: 300.00,
        lineAmount: 2400.00,
        costCenterAllocations: [{ costCenterCode: 'CC-5080-ONC', percentage: 100, amount: 2400.00 }],
        lineStatus: 'valid'
      }
    ]
  },
  {
    id: 'SUB-2026-BW16-0806',
    payrollCycle: '2026-BW16',
    initiatorName: 'Dr. Maria Santos',
    department: 'Internal Medicine',
    submissionDate: '2026-08-10',
    status: 'In EIB Batch',
    totalAmount: 1400.00,
    requiredApprovalLevel: 'Manager/Director',
    agingDays: 9,
    validationFlags: { eligibility: true, duplicates: true, terminated: true, costCenter: true, approvalThreshold: true },
    lineItems: [
      {
        id: 'L-601',
        employeeEzid: 'EZ10633',
        employeeName: 'Dr. Maria Santos',
        orgUnit: 'Inpatient Hospitalist Unit',
        sessionTypeId: 'ST-05',
        sessionTypeName: 'Weekend Hospitalist Rounding',
        dateOfService: '2026-08-08',
        units: 5,
        unitRate: 280.00,
        lineAmount: 1400.00,
        costCenterAllocations: [{ costCenterCode: 'CC-7012-INT', percentage: 100, amount: 1400.00 }],
        lineStatus: 'valid'
      }
    ]
  },
  {
    id: 'SUB-2026-BW16-0807',
    payrollCycle: '2026-BW16',
    initiatorName: 'Dr. James Wilson',
    department: 'Neurology',
    submissionDate: '2026-08-08',
    status: 'Posted to Production',
    totalAmount: 1750.00,
    requiredApprovalLevel: 'Manager/Director',
    postedDate: '2026-08-14',
    agingDays: 13,
    validationFlags: { eligibility: true, duplicates: true, terminated: true, costCenter: true, approvalThreshold: true },
    lineItems: [
      {
        id: 'L-701',
        employeeEzid: 'EZ10780',
        employeeName: 'Dr. James Wilson',
        orgUnit: 'Neurology Clinic',
        sessionTypeId: 'ST-01',
        sessionTypeName: 'On-Call Shift Coverage',
        dateOfService: '2026-08-05',
        units: 10,
        unitRate: 175.00,
        lineAmount: 1750.00,
        costCenterAllocations: [{ costCenterCode: 'CC-8025-NEURO', percentage: 100, amount: 1750.00 }],
        lineStatus: 'valid'
      }
    ]
  },
  {
    id: 'SUB-2026-BW15-0808',
    payrollCycle: '2026-BW15',
    initiatorName: 'Dr. Sarah Jenkins',
    department: 'Cardiology',
    submissionDate: '2026-08-05',
    status: 'Reconciled',
    totalAmount: 2500.00,
    requiredApprovalLevel: 'VP/SVP',
    postedDate: '2026-08-10',
    agingDays: 16,
    validationFlags: { eligibility: true, duplicates: true, terminated: true, costCenter: true, approvalThreshold: true },
    lineItems: [
      {
        id: 'L-801',
        employeeEzid: 'EZ10092',
        employeeName: 'Dr. Sarah Jenkins',
        orgUnit: 'Cardiology Outpatient',
        sessionTypeId: 'ST-02',
        sessionTypeName: 'Moonlighting - Departmental',
        dateOfService: '2026-08-01',
        units: 10,
        unitRate: 250.00,
        lineAmount: 2500.00,
        costCenterAllocations: [{ costCenterCode: 'CC-1010-CARD', percentage: 100, amount: 2500.00 }],
        lineStatus: 'valid'
      }
    ]
  }
];

export const initialAuditLogs: AuditLogEntry[] = [
  {
    id: 'AUD-9001',
    timestamp: '2026-08-19 14:32:10',
    actor: 'Dr. Michael Chen',
    role: 'Initiator',
    action: 'SUBMISSION_CREATED',
    submissionId: 'SUB-2026-BW17-0802',
    details: 'Submitted biweekly surgical overtime session pay totaling $3,800.00. Routed to VP/SVP approval (> $2,000 threshold).'
  },
  {
    id: 'AUD-9002',
    timestamp: '2026-08-18 10:15:22',
    actor: 'Dr. Sarah Jenkins',
    role: 'Initiator',
    action: 'SUBMISSION_CREATED',
    submissionId: 'SUB-2026-BW17-0801',
    details: 'Submitted Cardiology session pay request totaling $1,875.00 across 2 line items.'
  },
  {
    id: 'AUD-9003',
    timestamp: '2026-08-17 16:45:00',
    actor: 'O\'Brian (Assistant Director)',
    role: 'Approver (Manager)',
    action: 'SUBMISSION_APPROVED',
    submissionId: 'SUB-2026-BW17-0804',
    details: 'Approved ER trauma call premium submission ($1,500.00). Comment: "Verified ER call log and staffing emergency. Approved."'
  },
  {
    id: 'AUD-9004',
    timestamp: '2026-08-16 09:20:11',
    actor: 'SPAA Validation Agent',
    role: 'AI System Agent',
    action: 'ATTENTION_FLAGGED',
    submissionId: 'SUB-2026-BW17-0803',
    details: 'Flagged 2 items requiring attention on submission SUB-2026-BW17-0803: Terminated employee EZ10599 and Duplicate service date for EZ10288.'
  },
  {
    id: 'AUD-9005',
    timestamp: '2026-08-15 11:30:00',
    actor: 'Compensation Reviewer',
    role: 'Reviewer',
    action: 'SUBMISSION_VALIDATED',
    submissionId: 'SUB-2026-BW17-0805',
    details: 'Validated submission SUB-2026-BW17-0805 following successful eligibility, cost center, and rate checks.'
  },
  {
    id: 'AUD-9006',
    timestamp: '2026-08-14 17:00:45',
    actor: 'SPAA Workday Integration Agent',
    role: 'AI System Agent',
    action: 'PRODUCTION_POSTED',
    submissionId: 'SUB-2026-BW16-0807',
    details: 'Successfully promoted EIB Master File to Workday Production for pay period ending 08/14/2026.'
  }
];

export const initialReconciliationRecords: ReconciliationRecord[] = [
  {
    id: 'REC-501',
    submissionId: 'SUB-2026-BW15-0808',
    employeeEzid: 'EZ10092',
    employeeName: 'Dr. Sarah Jenkins',
    sessionTypeName: 'Moonlighting - Departmental',
    postedAmount: 2500.00,
    actualPaidAmount: 2500.00,
    payPeriod: '2026-BW15',
    status: 'Matched'
  },
  {
    id: 'REC-502',
    submissionId: 'SUB-2026-BW16-0807',
    employeeEzid: 'EZ10780',
    employeeName: 'Dr. James Wilson',
    sessionTypeName: 'On-Call Shift Coverage',
    postedAmount: 1750.00,
    actualPaidAmount: 1750.00,
    payPeriod: '2026-BW16',
    status: 'Matched'
  },
  {
    id: 'REC-503',
    submissionId: 'SUB-2026-BW16-0806',
    employeeEzid: 'EZ10355',
    employeeName: 'Dr. Robert Taylor',
    sessionTypeName: 'Trauma Call Premium',
    postedAmount: 1500.00,
    actualPaidAmount: 1000.00,
    payPeriod: '2026-BW16',
    status: 'Amount Discrepancy',
    resolutionNotes: 'Workday Activity Pay Detail processed 2 units instead of approved 3 units ($500 variance).'
  },
  {
    id: 'REC-504',
    submissionId: 'SUB-2026-BW17-0802',
    employeeEzid: 'EZ10144',
    employeeName: 'Dr. Michael Chen',
    sessionTypeName: 'Surgical Overtime Assistance',
    postedAmount: 1800.00,
    actualPaidAmount: 0.00,
    payPeriod: '2026-BW17',
    status: 'Missing Payment',
    resolutionNotes: 'Line item dropped during Workday batch run; pending off-cycle adjustment.'
  }
];

export const initialAgentActivities: AgentActivity[] = [
  {
    id: 'ACT-101',
    timestamp: '2026-08-19 14:32:11',
    agentName: 'Intake & Ingestion Agent',
    action: 'Ingested submission SUB-2026-BW17-0802 from Dr. Michael Chen; auto-calculated approval routing to VP/SVP ($3,800.00).',
    status: 'info',
    submissionId: 'SUB-2026-BW17-0802'
  },
  {
    id: 'ACT-102',
    timestamp: '2026-08-18 10:15:25',
    agentName: 'Validation Agent',
    action: 'Ran real-time eligibility check on SUB-2026-BW17-0801: 2/2 employees active, cost centers valid.',
    status: 'success',
    submissionId: 'SUB-2026-BW17-0801'
  },
  {
    id: 'ACT-103',
    timestamp: '2026-08-16 09:20:12',
    agentName: 'Exception & Resolution Agent',
    action: 'Detected Terminated Employee EZ10599 & Duplicate date on SUB-2026-BW17-0803. Sent SLA alert to Compensation.',
    status: 'warning',
    submissionId: 'SUB-2026-BW17-0803'
  },
  {
    id: 'ACT-104',
    timestamp: '2026-08-15 14:00:00',
    agentName: 'EIB Generation Agent',
    action: 'Consolidated 4 validated submissions into Workday EIB Master Template (Batch #EIB-2026-08B).',
    status: 'info'
  },
  {
    id: 'ACT-105',
    timestamp: '2026-08-14 17:00:00',
    agentName: 'Workday Integration Agent',
    action: 'Workday Sandbox pre-load simulation passed with 100% clean load. Promoted to Production.',
    status: 'success',
    submissionId: 'SUB-2026-BW16-0807'
  },
  {
    id: 'ACT-106',
    timestamp: '2026-08-10 18:30:00',
    agentName: 'Reconciliation & Audit Agent',
    action: 'Reconciled 2026-BW15 Activity Pay Detail Report against posted submissions. 2 discrepancies flagged.',
    status: 'info'
  }
];
