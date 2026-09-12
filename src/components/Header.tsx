import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Role } from '../types';
import { 
  Building2, 
  UserCheck, 
  RotateCcw, 
  Bell, 
  ChevronDown, 
  Menu,
  X,
  Check,
  Search,
  FileSpreadsheet
} from 'lucide-react';

export const Header: React.FC = () => {
  const { 
    currentRole, 
    setCurrentRole, 
    submissions, 
    resetDemoData, 
    setIsAgentDrawerOpen,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    setIsEmployeeSearchModalOpen,
    setIsCostCenterModalOpen
  } = useApp();

  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsRoleDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const roleLabels: Record<Role, string> = {
    initiator: 'Initiator (Department Submit)',
    approver_manager: 'Approver (Manager/Director ≤$2k)',
    approver_vp: 'Approver (VP/SVP >$2k)',
    reviewer: 'Compensation Reviewer',
    admin: 'Administrator'
  };

  const roleShortLabels: Record<Role, string> = {
    initiator: 'Initiator',
    approver_manager: 'Approver (≤$2k)',
    approver_vp: 'Approver (>$2k)',
    reviewer: 'Comp Reviewer',
    admin: 'Admin'
  };

  const pendingAttentionCount = submissions.filter(s => s.status === 'Exception' || s.status === 'Attention Required').length;

  return (
    <header className="bg-white border-b border-slate-200 shrink-0 z-40 shadow-2xs w-full">
      <div className="w-full px-3 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-3">
          
          {/* Mobile Hamburger & Logo */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg md:hidden transition-colors"
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="flex items-center gap-2 sm:gap-2.5">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-brand-navy flex items-center justify-center text-white shadow-md shadow-brand-navy/20 shrink-0">
                <Building2 className="w-4 h-4 sm:w-5 sm:h-5 text-brand-mint" />
              </div>
              <div className="shrink-0">
                <h1 className="font-serif font-bold text-brand-navy tracking-tight text-base sm:text-xl leading-none">Montefiore</h1>
                <p className="text-[10px] sm:text-xs text-slate-500 font-sans font-medium mt-0.5 hidden sm:block">Session Pay & Biweekly Bonus Automation</p>
              </div>
            </div>
          </div>

          {/* Controls: Search Lookup, Reports, Role Switcher, Notifications, Reset */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            
            {/* Employee Session Pay Lookup Button */}
            <button
              onClick={() => setIsEmployeeSearchModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 bg-slate-100 hover:bg-teal-50 hover:border-teal-300 text-slate-700 hover:text-teal-900 rounded-xl border border-slate-300 text-xs font-semibold transition-all shadow-2xs"
              title="Search Session Pay by Employee as of Date"
            >
              <Search className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden md:inline">Employee Lookup</span>
            </button>

            {/* PFG Cost Center Report Button */}
            <button
              onClick={() => setIsCostCenterModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 bg-slate-100 hover:bg-blue-50 hover:border-blue-300 text-slate-700 hover:text-brand-navy rounded-xl border border-slate-300 text-xs font-semibold transition-all shadow-2xs"
              title="PFG Cost Center Distribution Report for Finance"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden lg:inline">PFG Finance Report</span>
            </button>

            {/* Custom Responsive Role Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200/80 px-2 py-1.5 sm:px-3 sm:py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-800 transition-colors shadow-2xs"
              >
                <UserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500 shrink-0" />
                <span className="text-xs text-slate-500 font-semibold hidden md:inline">Viewing as:</span>
                <span className="max-w-[85px] sm:max-w-[140px] md:max-w-none truncate font-bold text-[#003769]">
                  <span className="sm:hidden">{roleShortLabels[currentRole]}</span>
                  <span className="hidden sm:inline">{roleLabels[currentRole]}</span>
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </button>

              {/* Dropdown Popover */}
              {isRoleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 max-w-[85vw] bg-white border border-slate-200 rounded-xl shadow-2xl z-50 p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-150">
                  <p className="px-2 py-1 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                    Switch User Role
                  </p>
                  {(Object.keys(roleLabels) as Role[]).map((r) => (
                    <button
                      key={r}
                      onClick={() => {
                        setCurrentRole(r);
                        setIsRoleDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-all ${
                        currentRole === r
                          ? 'bg-[#003769] text-white font-bold shadow-xs'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="truncate pr-2">{roleLabels[r]}</span>
                      {currentRole === r && <Check className="w-4 h-4 text-[#acd3c0] shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notification Bell */}
            <button
              onClick={() => setIsAgentDrawerOpen(true)}
              className="relative p-1.5 sm:p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
              title="Notifications & Agent Hub"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              {pendingAttentionCount > 0 && (
                <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 w-4 h-4 bg-amber-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
                  {pendingAttentionCount}
                </span>
              )}
            </button>

            {/* Reset State Button */}
            <button
              onClick={resetDemoData}
              className="p-1.5 sm:p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
              title="Reset Demo Data State"
            >
              <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

          </div>

        </div>
      </div>
    </header>
  );
};

