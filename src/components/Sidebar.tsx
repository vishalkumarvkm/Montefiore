import React from 'react';
import { useApp, TabType } from '../context/AppContext';
import { 
  LayoutDashboard, 
  PlusCircle, 
  CheckSquare, 
  Sparkles, 
  FileSpreadsheet, 
  Scale, 
  History, 
  Settings,
  X
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { 
    currentRole, 
    activeTab, 
    setActiveTab, 
    submissions, 
    isMobileMenuOpen, 
    setIsMobileMenuOpen,
    setIsEmployeeSearchModalOpen,
    setIsCostCenterModalOpen
  } = useApp();

  const allNavItems: { id: TabType; label: string; icon: React.FC<{ className?: string }>; roles: string[]; badge?: number }[] = [
    {
      id: 'dashboard',
      label: 'Submissions Overview',
      icon: LayoutDashboard,
      roles: ['initiator', 'approver_manager', 'approver_vp', 'reviewer', 'admin'],
    },
    {
      id: 'new_submission',
      label: 'New Session Entry',
      icon: PlusCircle,
      roles: ['initiator', 'admin'],
    },
    {
      id: 'approvals',
      label: 'Approval Queue',
      icon: CheckSquare,
      roles: ['approver_manager', 'approver_vp', 'admin'],
      badge: submissions.filter(s => s.status === 'Pending Approval').length
    },
    {
      id: 'workbench',
      label: 'Validation Workbench',
      icon: Sparkles,
      roles: ['reviewer', 'admin'],
      badge: submissions.filter(s => s.status === 'Approved' || s.status === 'Exception' || s.status === 'Attention Required').length
    },
    {
      id: 'eib',
      label: 'EIB Batch & Workday',
      icon: FileSpreadsheet,
      roles: ['reviewer', 'admin'],
      badge: submissions.filter(s => s.status === 'Validated' || s.status === 'In EIB Batch' || s.status === 'Uploaded to Sandbox' || s.status === 'Sandbox Error').length
    },
    {
      id: 'reconciliation',
      label: 'Reconciliation',
      icon: Scale,
      roles: ['reviewer', 'admin'],
    },
    {
      id: 'audit',
      label: 'Audit & Compliance Log',
      icon: History,
      roles: ['initiator', 'approver_manager', 'approver_vp', 'reviewer', 'admin'],
    },
    {
      id: 'admin',
      label: 'Admin Console',
      icon: Settings,
      roles: ['admin'],
    },
  ];

  const allowedNav = allNavItems.filter((item) => item.roles.includes(currentRole));

  const handleNavClick = (id: TabType) => {
    setActiveTab(id);
    setIsMobileMenuOpen(false);
  };

  const navContent = (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between px-3 mb-2">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Navigation Menu
          </p>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-1 text-slate-400 hover:text-slate-600 rounded md:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="space-y-1">
          {allowedNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-montefiore-50 text-montefiore-600 font-bold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-montefiore-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    isActive ? 'bg-montefiore-600 text-white' : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Quick Tools & Reports Section */}
      <div className="pt-4 border-t border-slate-200">
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">
          Tools & Reports
        </p>
        <div className="space-y-1">
          <button
            onClick={() => {
              setIsEmployeeSearchModalOpen(true);
              setIsMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-teal-50 hover:text-teal-900 transition-colors"
          >
            <Sparkles className="w-4 h-4 text-teal-600" />
            <span>Employee Lookup</span>
          </button>
          <button
            onClick={() => {
              setIsCostCenterModalOpen(true);
              setIsMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-blue-50 hover:text-brand-navy transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-brand-navy" />
            <span>PFG Cost Center Report</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 h-full flex-col justify-between p-4 flex-shrink-0 overflow-y-auto select-none">
        {navContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Sliding Panel */}
          <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl p-4 flex flex-col justify-between overflow-y-auto z-10 animate-in slide-in-from-left duration-200">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
