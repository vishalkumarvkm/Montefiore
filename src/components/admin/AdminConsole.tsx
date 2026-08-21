import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SessionType, CostCenter } from '../../types';
import { 
  Settings, 
  Plus, 
  Edit2, 
  Trash2, 
  ShieldAlert, 
  DollarSign, 
  Building2, 
  Users, 
  Wrench,
  CheckCircle2
} from 'lucide-react';

export const AdminConsole: React.FC = () => {
  const { 
    sessionTypes, 
    costCenters, 
    submissions, 
    addSessionType, 
    updateSessionType, 
    addCostCenter, 
    updateCostCenter, 
    adminActionOnSubmission 
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'rates' | 'cost_centers' | 'users' | 'record_actions'>('rates');

  // Rate Table Modal Form
  const [editingSt, setEditingSt] = useState<SessionType | null>(null);
  const [newStName, setNewStName] = useState('');
  const [newStRate, setNewStRate] = useState(200);
  const [newStEditable, setNewStEditable] = useState(false);

  // Cost Center Modal Form
  const [newCcCode, setNewCcCode] = useState('');
  const [newCcDesc, setNewCcDesc] = useState('');
  const [newCcCompany, setNewCcCompany] = useState('Montefiore Medical Center');

  // Record Action Console Form
  const [selectedSubId, setSelectedSubId] = useState('');
  const [adminActionType, setAdminActionType] = useState<'Modify' | 'Cancel' | 'Rescind'>('Cancel');
  const [mandatoryReason, setMandatoryReason] = useState('');

  const handleCreateSt = () => {
    if (!newStName.trim()) return;
    addSessionType({
      name: newStName,
      defaultRate: newStRate,
      department: 'All',
      editable: newStEditable
    });
    setNewStName('');
    setNewStRate(200);
    setNewStEditable(false);
  };

  const handleCreateCc = () => {
    if (!newCcCode.trim()) return;
    addCostCenter({
      code: newCcCode,
      description: newCcDesc || 'Department Cost Pool',
      company: newCcCompany,
      active: true
    });
    setNewCcCode('');
    setNewCcDesc('');
  };

  const handleExecuteAdminAction = () => {
    if (!selectedSubId || !mandatoryReason.trim()) return;
    adminActionOnSubmission(selectedSubId, adminActionType, mandatoryReason);
    setSelectedSubId('');
    setMandatoryReason('');
  };

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-[#003769] p-6 rounded-2xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-700/20">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-white/10 text-[#acd3c0] text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-white/20 uppercase tracking-wide">
              Administrative Control Center
            </span>
          </div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-white mt-1">Administrator Console</h1>
          <p className="text-xs text-slate-100 mt-1 font-medium">
            Manage Session Type rate tables, Cost Center reference structures, User role permissions, and execute override record actions.
          </p>
        </div>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveSubTab('rates')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
            activeSubTab === 'rates'
              ? 'bg-montefiore-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Session Type & Rate Table
        </button>
        <button
          onClick={() => setActiveSubTab('cost_centers')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
            activeSubTab === 'cost_centers'
              ? 'bg-montefiore-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Cost Center Reference Table
        </button>
        <button
          onClick={() => setActiveSubTab('record_actions')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
            activeSubTab === 'record_actions'
              ? 'bg-rose-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Record Actions (Modify / Cancel / Rescind)
        </button>
      </div>

      {/* Subtab 1: Session Type Rate Table */}
      {activeSubTab === 'rates' && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-4">
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Add New Session Type</h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Session Type Name</label>
                <input
                  type="text"
                  placeholder="e.g. ICU Extra Shift"
                  value={newStName}
                  onChange={(e) => setNewStName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Default Unit Rate ($)</label>
                <input
                  type="number"
                  value={newStRate}
                  onChange={(e) => setNewStRate(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Rate Editable by Initiator?</label>
                <select
                  value={newStEditable ? 'YES' : 'NO'}
                  onChange={(e) => setNewStEditable(e.target.value === 'YES')}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold"
                >
                  <option value="NO">Locked (Standard Default)</option>
                  <option value="YES">Editable (Moonlighting Only)</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleCreateSt}
                  className="w-full py-1.5 bg-montefiore-600 hover:bg-montefiore-700 text-white rounded-lg text-xs font-extrabold shadow-xs"
                >
                  Add Session Type
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider whitespace-nowrap">
                    <th className="p-3.5">ID</th>
                    <th className="p-3.5">Session Type Name</th>
                    <th className="p-3.5">Department Scope</th>
                    <th className="p-3.5 text-right">Default Unit Rate</th>
                    <th className="p-3.5">Editable Flag</th>
                    <th className="p-3.5 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                  {sessionTypes.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-50/80 transition-colors whitespace-nowrap">
                      <td className="p-3.5 font-bold font-mono text-slate-600">{st.id}</td>
                      <td className="p-3.5 font-bold text-slate-900">{st.name}</td>
                      <td className="p-3.5 text-slate-600">{st.department}</td>
                      <td className="p-3.5 text-right font-extrabold text-slate-900">${st.defaultRate.toFixed(2)}</td>
                      <td className="p-3.5">
                        {st.editable ? (
                          <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            Editable (Moonlighting)
                          </span>
                        ) : (
                          <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            Locked Rate
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-center">
                        <button
                          onClick={() => {
                            const newRate = prompt(`Enter new default rate for ${st.name}:`, st.defaultRate.toString());
                            if (newRate) {
                              updateSessionType({ ...st, defaultRate: parseFloat(newRate) || st.defaultRate });
                            }
                          }}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-bold"
                        >
                          Edit Rate
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 2: Cost Center Reference Table */}
      {activeSubTab === 'cost_centers' && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-4">
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Add Cost Center</h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Cost Center Code</label>
                <input
                  type="text"
                  placeholder="e.g. CC-9999-ICU"
                  value={newCcCode}
                  onChange={(e) => setNewCcCode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Description</label>
                <input
                  type="text"
                  placeholder="ICU Operating Fund"
                  value={newCcDesc}
                  onChange={(e) => setNewCcDesc(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Costing Company</label>
                <input
                  type="text"
                  value={newCcCompany}
                  onChange={(e) => setNewCcCompany(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold"
                />
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleCreateCc}
                  className="w-full py-1.5 bg-montefiore-600 hover:bg-montefiore-700 text-white rounded-lg text-xs font-extrabold shadow-xs"
                >
                  Add Cost Center
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider whitespace-nowrap">
                    <th className="p-3.5">Code</th>
                    <th className="p-3.5">Description</th>
                    <th className="p-3.5">Costing Company</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-center">Toggle Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                  {costCenters.map((cc) => (
                    <tr key={cc.code} className="hover:bg-slate-50/80 transition-colors whitespace-nowrap">
                      <td className="p-3.5 font-bold font-mono text-[#003769]">{cc.code}</td>
                      <td className="p-3.5 font-semibold text-slate-900">{cc.description}</td>
                      <td className="p-3.5 text-slate-600">{cc.company}</td>
                      <td className="p-3.5">
                        {cc.active ? (
                          <span className="bg-emerald-100 text-emerald-900 text-[10px] font-bold px-2 py-0.5 rounded-full">Active</span>
                        ) : (
                          <span className="bg-rose-100 text-rose-900 text-[10px] font-bold px-2 py-0.5 rounded-full">Inactive</span>
                        )}
                      </td>
                      <td className="p-3.5 text-center">
                        <button
                          onClick={() => updateCostCenter({ ...cc, active: !cc.active })}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-bold"
                        >
                          Toggle Active/Inactive
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 3: Record Actions (Modify / Cancel / Rescind) */}
      {activeSubTab === 'record_actions' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-6 max-w-2xl">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Administrative Record Action Tool</h3>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Search any submission ID in the system to forcibly Modify, Cancel, or Rescind records. Generates mandatory audit log entry.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Target Submission ID</label>
              <select
                value={selectedSubId}
                onChange={(e) => setSelectedSubId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs font-bold text-slate-800"
              >
                <option value="">-- Select Submission --</option>
                {submissions.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.id} - {s.initiatorName} ({s.department}) - ${s.totalAmount} - Status: [{s.status}]
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Action Type</label>
              <div className="grid grid-cols-3 gap-3">
                {(['Modify', 'Cancel', 'Rescind'] as const).map(act => (
                  <button
                    key={act}
                    type="button"
                    onClick={() => setAdminActionType(act)}
                    className={`py-2 px-3 rounded-xl text-xs font-extrabold border transition-all ${
                      adminActionType === act
                        ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {act} Record
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mandatory Administrative Reason</label>
              <textarea
                rows={3}
                placeholder="e.g. Legal/Payroll directive to rescind duplicate batch entry..."
                value={mandatoryReason}
                onChange={(e) => setMandatoryReason(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs font-semibold text-slate-800"
              />
            </div>

            <button
              disabled={!selectedSubId || !mandatoryReason.trim()}
              onClick={handleExecuteAdminAction}
              className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white rounded-xl text-xs font-extrabold shadow-md transition-all flex items-center justify-center gap-2"
            >
              <ShieldAlert className="w-4 h-4" />
              Execute Administrative {adminActionType} Action
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
