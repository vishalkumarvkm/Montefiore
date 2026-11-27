import ExcelJS from 'exceljs';
import { CostCenter, SessionLineItem, SessionSubmission } from '../types';

const OLIVE_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FF75923C' }
};

const NAVY_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FF333399' }
};

const DARK_NAVY_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FF000066' }
};

const META_TINT_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'lightHorizontal',
  fgColor: { argb: 'FFFFFFCC' },
  bgColor: { argb: 'FFFFFFFF' }
};

const WHITE_BOLD_FONT: Partial<ExcelJS.Font> = {
  name: 'Aptos Narrow',
  size: 11,
  bold: true,
  color: { argb: 'FFFFFFFF' }
};

const META_GRAY_FONT: Partial<ExcelJS.Font> = {
  name: 'Aptos Narrow',
  size: 10,
  bold: false,
  color: { argb: 'FF808080' }
};

const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: 'FFD9D9D9' } },
  left: { style: 'thin', color: { argb: 'FFD9D9D9' } },
  bottom: { style: 'thin', color: { argb: 'FFD9D9D9' } },
  right: { style: 'thin', color: { argb: 'FFD9D9D9' } }
};

/**
 * Generates and downloads a styled Workday EIB-formatted .xlsx file matching
 * "Manage Period Activity Pay Assignments - v45.0" (33 columns, A..AG) and its
 * olive-green / navy-blue / cream-gray color theme.
 */
export function downloadWorkdayEIBExcel(
  filename: string,
  submissions: SessionSubmission[],
  costCenters: CostCenter[],
  defaultInitiator = 'Eli Torres - FPG'
): number {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Sheet1');

  // Row 1: Template Title
  const r1 = ws.addRow(['Manage Period Activity Pay Assignments - v45.0']);
  r1.height = 22;
  r1.getCell(1).font = {
    name: 'Arial',
    size: 14,
    bold: true,
    color: { argb: 'FF000066' }
  };

  // Row 2: Area
  const row2Values: (string | null)[] = new Array(33).fill(null);
  row2Values[0] = 'Area';
  row2Values[1] = 'All';
  row2Values[8] = 'Period Activity Pay Assignment+ (All)';
  row2Values[26] = 'Allocation Detail for Period Pay+ (All > Period Activity Pay Assignment+ > Period Activity Pay Costing)';
  const r2 = ws.addRow(row2Values);
  r2.height = 15;
  r2.getCell(1).fill = OLIVE_FILL;
  r2.getCell(1).font = WHITE_BOLD_FONT;
  r2.getCell(2).fill = NAVY_FILL;
  r2.getCell(2).font = WHITE_BOLD_FONT;
  r2.getCell(9).fill = DARK_NAVY_FILL;
  r2.getCell(9).font = WHITE_BOLD_FONT;
  r2.getCell(27).fill = NAVY_FILL;
  r2.getCell(27).font = { name: 'Arial', size: 8, bold: true, color: { argb: 'FFFFFFFF' } };

  // Row 3: Restrictions
  const r3 = ws.addRow([
    'Restrictions',
    'Required', 'Required', 'Required', 'Optional', 'Required', 'Required', 'Required',
    'Required', 'Optional', 'Optional', 'Optional', 'Optional', 'Optional', 'Optional',
    'Optional', 'Optional', 'Optional', 'Optional', 'Optional', 'Optional', 'Optional',
    'Optional', 'Optional', 'Optional', 'Optional',
    'Required', 'Optional', 'Optional', 'Optional. May have multiples', 'Optional', 'Optional', 'Optional'
  ]);
  r3.height = 15;
  for (let c = 1; c <= 33; c++) {
    const cell = r3.getCell(c);
    if (c === 1) {
      cell.fill = OLIVE_FILL;
      cell.font = WHITE_BOLD_FONT;
    } else {
      cell.fill = META_TINT_FILL;
      cell.font = META_GRAY_FONT;
      cell.border = THIN_BORDER;
    }
  }

  // Row 4: Format
  const r4 = ws.addRow([
    'Format',
    'Text', 'YYYY-MM-DD', 'Employee_ID', 'Position_ID', 'Academic_Period_ID',
    'Period_Activity_Rate_Matrix_ID', 'General_Event_Subcategory_ID', 'Text', 'Y/N',
    'Period_Activity_Assignment_ID', 'Period_Activity_ID', 'Academic_Period_ID',
    'YYYY-MM-DD', 'YYYY-MM-DD', 'Number (5,2)', 'Number (6,2)', 'Number (5,2)',
    'Currency_ID', 'Number (36,6)', 'Number (16,6)', 'Number (26,6)',
    'YYYY-MM-DD', 'YYYY-MM-DD', 'Y/N', 'Text', 'Text', 'Text',
    'Company_Reference_ID', 'Cost_Center_Reference_ID', 'FLSA_Workweek_Calendar_ID',
    'Number (9,6)', 'Number (38,12)'
  ]);
  r4.height = 15;
  for (let c = 1; c <= 33; c++) {
    const cell = r4.getCell(c);
    if (c === 1) {
      cell.fill = OLIVE_FILL;
      cell.font = WHITE_BOLD_FONT;
    } else {
      cell.fill = META_TINT_FILL;
      cell.font = META_GRAY_FONT;
      cell.border = THIN_BORDER;
    }
  }

  // Row 5: Fields
  const r5 = ws.addRow([
    'Fields',
    'Initiator*',
    'Effective Date*',
    'Employee*',
    'Position',
    'Academic Period*',
    'Period Activity Rate Matrix*',
    'Reason*',
    'Row ID**',
    'Delete',
    'Period Activity Pay Assignment',
    'Period Activity',
    'Period Activity Task or Course Section',
    'Period Activity Start Date',
    'Period Activity End Date',
    'Work Hours Per Week',
    'Work Hours Per Activity Period',
    'Weekly Service Hours',
    'Currency',
    'Assigned Amount',
    'Assigned Quantity',
    'Assigned Unit Rate',
    'Payment Start Date',
    'Payment End Date',
    'Do Not Pay',
    'Comment-DOS',
    'Row ID**',
    'Order',
    'Costing Company',
    'Costing Worktag+',
    'FLSA Workweek Calendar',
    'Distribution Percent',
    'Distribution Amount'
  ]);
  r5.height = 16;
  for (let c = 1; c <= 33; c++) {
    const cell = r5.getCell(c);
    cell.fill = c === 1 ? OLIVE_FILL : NAVY_FILL;
    cell.font = WHITE_BOLD_FONT;
    cell.border = THIN_BORDER;
  }

  // Auto-filter on Row 5 headers (B5:AG5)
  ws.autoFilter = 'B5:AG5';

  let exportedLineCount = 0;
  let lastInitiator = '';

  submissions.forEach((sub) => {
    const activeLines = sub.lineItems.filter((l) => l.approvalStatus !== 'Rejected');
    const deptUpper = sub.department.toUpperCase();
    const deptToken = deptUpper.replace(/[^A-Z0-9]+/g, '_');

    activeLines.forEach((line) => {
      exportedLineCount++;
      const currentInitiator = sub.initiatorName || defaultInitiator;
      const showInitiator = currentInitiator !== lastInitiator;
      if (showInitiator) {
        lastInitiator = currentInitiator;
      }
      const sessionToken = line.sessionTypeName.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
      const periodActivity = `${sessionToken}_${deptToken}_Physicians`;
      const dosSlashed = line.dateOfService.replace(/-/g, '/');
      const allocations = line.costCenterAllocations.length > 0
        ? line.costCenterAllocations
        : [{ costCenterCode: '', percentage: 100, amount: line.lineAmount }];

      allocations.forEach((alloc, allocIdx) => {
        const ccDef = costCenters.find((c) => c.code === alloc.costCenterCode);
        const companyId = (ccDef?.company?.includes('PFG') || ccDef?.company?.includes('FPG') || ccDef?.company?.includes('8000'))
          ? '8000'
          : (ccDef?.company || '8000');
        const worktag = alloc.costCenterCode.startsWith('8000')
          ? alloc.costCenterCode
          : (ccDef ? `${alloc.costCenterCode} - ${ccDef.description}` : alloc.costCenterCode);
        const distPct = Number((alloc.percentage / 100).toFixed(6));

        if (allocIdx === 0) {
          const dataRow: (string | number | null)[] = new Array(33).fill(null);
          dataRow[0] = 1;
          dataRow[1] = showInitiator ? currentInitiator : null;
          dataRow[2] = sub.submissionDate;
          dataRow[3] = line.employeeEzid;
          dataRow[4] = line.employeeName;
          dataRow[5] = `DEPARTMENT OF ${deptUpper}`;
          dataRow[6] = `DEPARTMENT OF ${deptUpper} - Physicians`;
          dataRow[7] = 'Session_Pay';
          dataRow[8] = line.id;
          dataRow[11] = periodActivity;
          dataRow[13] = line.dateOfService;
          dataRow[14] = line.dateOfService;
          dataRow[18] = 'USD';
          dataRow[19] = Number(line.lineAmount.toFixed(2));
          dataRow[20] = String(line.units);
          dataRow[21] = Number(line.unitRate.toFixed(2));
          dataRow[25] = `${dosSlashed} - ${dosSlashed}`;
          dataRow[26] = `${line.id}-${allocIdx + 1}`;
          dataRow[27] = String(allocIdx + 1);
          dataRow[28] = companyId;
          dataRow[29] = worktag;
          dataRow[31] = distPct;
          dataRow[32] = Number(alloc.amount.toFixed(2));
          ws.addRow(dataRow);
        } else {
          const splitRow: (string | number | null)[] = new Array(33).fill(null);
          splitRow[0] = 1;
          splitRow[26] = `${line.id}-${allocIdx + 1}`;
          splitRow[27] = String(allocIdx + 1);
          splitRow[28] = companyId;
          splitRow[29] = worktag;
          splitRow[31] = distPct;
          splitRow[32] = Number(alloc.amount.toFixed(2));
          ws.addRow(splitRow);
        }
      });

      // Secondary Department Worktag row
      const deptWorktagRow: (string | number | null)[] = new Array(33).fill(null);
      deptWorktagRow[0] = 1;
      deptWorktagRow[29] = `DEPARTMENT_OF_${deptToken}_WORKTAG`;
      ws.addRow(deptWorktagRow);

      // Blank separator row
      const sepRow: (string | number | null)[] = new Array(33).fill(null);
      sepRow[0] = 1;
      ws.addRow(sepRow);
    });
  });

  // Set clean column widths matching the template
  const colWidths = [
    12, 22, 15, 14, 22, 26, 34, 15, 12, 10,
    28, 48, 32, 22, 22, 18, 24, 18, 12, 16,
    16, 16, 18, 18, 12, 24, 12, 10, 18, 42,
    24, 18, 18
  ];
  colWidths.forEach((w, idx) => {
    ws.getColumn(idx + 1).width = w;
  });

  wb.xlsx.writeBuffer().then((buffer) => {
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  });

  return exportedLineCount;
}

function formatExcelDate(val: unknown): string {
  if (val instanceof Date && !isNaN(val.getTime())) {
    return val.toISOString().substring(0, 10);
  }
  const str = String(val ?? '').trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.substring(0, 10);
  if (/^\d{4}\/\d{2}\/\d{2}/.test(str)) return str.substring(0, 10).replace(/\//g, '-');
  return new Date().toISOString().substring(0, 10);
}

function mapAcademicPeriodToDept(academicPeriod: string): string {
  const upper = academicPeriod.toUpperCase();
  if (upper.includes('CARDIOLOGY')) return 'Cardiology';
  if (upper.includes('EMERGENCY')) return 'Emergency Medicine';
  if (upper.includes('SURGERY')) return 'Surgery';
  if (upper.includes('PEDIATRIC')) return 'Pediatrics';
  if (upper.includes('ONCOLOGY')) return 'Oncology';
  if (upper.includes('RADIOLOGY')) return 'Radiology';
  if (upper.includes('NEUROLOGY')) return 'Neurology';
  if (upper.includes('MEDICINE')) return 'Internal Medicine';
  return academicPeriod.replace(/^DEPARTMENT OF\s+/i, '').trim() || 'Internal Medicine';
}

/**
 * Parses an uploaded Workday EIB (.xlsx) file (matching "Manage Period Activity Pay Assignments - v45.0")
 * into SessionSubmission objects ready to be queued in the app.
 */
export async function parseWorkdayEIBExcel(
  file: File,
  payrollCycle: string
): Promise<SessionSubmission[]> {
  const buffer = await file.arrayBuffer();
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer);

  const ws = wb.worksheets[0];
  if (!ws) throw new Error('No worksheet found in the uploaded Excel file.');

  const groups = new Map<string, { initiator: string; department: string; effectiveDate: string; lineItems: SessionLineItem[] }>();
  let currentInitiator = 'EIB Import';
  let lastLineItem: SessionLineItem | null = null;

  for (let r = 6; r <= ws.rowCount; r++) {
    const row = ws.getRow(r);
    const initiatorCell = String(row.getCell(2).value ?? '').trim();
    const effectiveDateRaw = row.getCell(3).value;
    const empId = String(row.getCell(4).value ?? '').trim();
    const empName = String(row.getCell(5).value ?? '').trim();
    const academicPeriod = String(row.getCell(6).value ?? '').trim();
    const rateMatrix = String(row.getCell(7).value ?? '').trim();
    const periodActivity = String(row.getCell(12).value ?? '').trim();
    const startDateRaw = row.getCell(14).value;
    const unitsRaw = Number(row.getCell(21).value ?? 0);
    const rateRaw = Number(row.getCell(22).value ?? 0);
    const commentDos = String(row.getCell(26).value ?? '').trim();
    const worktag = String(row.getCell(30).value ?? '').trim();
    const distPctRaw = Number(row.getCell(32).value ?? 0);

    if (initiatorCell) {
      currentInitiator = initiatorCell;
    }

    // Secondary allocation / worktag row (no Employee ID, has Worktag + Distribution Percent)
    if (!empId && worktag && distPctRaw > 0 && lastLineItem) {
      const pct = distPctRaw <= 1 ? Math.round(distPctRaw * 100) : Math.round(distPctRaw);
      const amt = Number(((lastLineItem.lineAmount * pct) / 100).toFixed(2));
      lastLineItem.costCenterAllocations.push({
        costCenterCode: worktag,
        percentage: pct,
        amount: amt
      });
      continue;
    }

    if (!empId) {
      continue;
    }

    const department = mapAcademicPeriodToDept(academicPeriod);
    const effectiveDate = formatExcelDate(effectiveDateRaw);
    const dosFromComment = commentDos.split('-')[0]?.trim();
    const dateOfService = dosFromComment ? formatExcelDate(dosFromComment) : formatExcelDate(startDateRaw);
    const units = unitsRaw > 0 ? unitsRaw : 1;
    const unitRate = rateRaw > 0 ? rateRaw : 125;
    const lineAmount = Number((units * unitRate).toFixed(2));
    const pct = distPctRaw > 0 ? (distPctRaw <= 1 ? Math.round(distPctRaw * 100) : Math.round(distPctRaw)) : 100;

    const lineItem: SessionLineItem = {
      id: `EIB-IMP-${r}`,
      employeeEzid: empId,
      employeeName: empName || `Employee ${empId}`,
      orgUnit: rateMatrix || academicPeriod || department,
      sessionTypeId: 'ST-EIB',
      sessionTypeName: periodActivity ? periodActivity.split('_').slice(0, 3).join('_') : 'Session Pay',
      dateOfService,
      units,
      unitRate,
      lineAmount,
      costCenterAllocations: worktag
        ? [{ costCenterCode: worktag, percentage: pct, amount: Number(((lineAmount * pct) / 100).toFixed(2)) }]
        : [],
      lineStatus: 'valid'
    };

    lastLineItem = lineItem;
    const groupKey = `${currentInitiator}__${department}`;
    if (!groups.has(groupKey)) {
      groups.set(groupKey, {
        initiator: currentInitiator,
        department,
        effectiveDate,
        lineItems: []
      });
    }
    groups.get(groupKey)!.lineItems.push(lineItem);
  }

  const importedSubmissions: SessionSubmission[] = [];
  let idx = 1;
  groups.forEach((grp) => {
    const totalAmount = Number(grp.lineItems.reduce((sum, l) => sum + l.lineAmount, 0).toFixed(2));
    const requiredApprovalLevel = totalAmount > 2000 ? 'VP/SVP' : 'Manager/Director';
    importedSubmissions.push({
      id: `SUB-EIB-IMP-${String(idx++).padStart(3, '0')}`,
      payrollCycle,
      initiatorName: grp.initiator,
      department: grp.department,
      submissionDate: grp.effectiveDate,
      status: 'Pending Approval',
      lineItems: grp.lineItems,
      totalAmount,
      requiredApprovalLevel,
      approverAssigned: requiredApprovalLevel === 'VP/SVP' ? 'Dr. VP Harrison (SVP)' : 'O\'Brian (Manager)',
      agingDays: 0,
      validationFlags: { eligibility: true, duplicates: true, terminated: true, costCenter: true, approvalThreshold: true }
    });
  });

  return importedSubmissions;
}
