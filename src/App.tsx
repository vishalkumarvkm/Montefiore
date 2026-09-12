import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import { InitiatorDashboard } from './components/initiator/InitiatorDashboard';
import { NewSessionEntryPage } from './components/initiator/NewSessionEntryPage';
import { ApproverQueue } from './components/approver/ApproverQueue';
import { ValidationWorkbench } from './components/reviewer/ValidationWorkbench';
import { EIBWorkdaySimulator } from './components/reviewer/EIBWorkdaySimulator';
import { ReconciliationDashboard } from './components/reconciliation/ReconciliationDashboard';
import { AuditLogView } from './components/audit/AuditLogView';
import { AdminConsole } from './components/admin/AdminConsole';
import { AgentHubDrawer } from './components/agent/AgentHubDrawer';
import { FloatingBotButton } from './components/agent/FloatingBotButton';
import { CostCenterReportModal } from './components/reports/CostCenterReportModal';
import { EmployeeSessionLookupModal } from './components/search/EmployeeSessionLookupModal';

const MainLayout: React.FC = () => {
  const { activeTab } = useApp();

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <InitiatorDashboard />;
      case 'new_submission':
        return <NewSessionEntryPage />;
      case 'approvals':
        return <ApproverQueue />;
      case 'workbench':
        return <ValidationWorkbench />;
      case 'eib':
        return <EIBWorkdaySimulator />;
      case 'reconciliation':
        return <ReconciliationDashboard />;
      case 'audit':
        return <AuditLogView />;
      case 'admin':
        return <AdminConsole />;
      default:
        return <InitiatorDashboard />;
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-50 font-sans overflow-hidden">
      <Header />
      <div className="flex-1 flex overflow-hidden min-h-0">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-3 sm:p-6 bg-slate-50 min-w-0">
          <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
            {renderActiveView()}
          </div>
        </main>
      </div>
      <FloatingBotButton />
      <AgentHubDrawer />
      <CostCenterReportModal />
      <EmployeeSessionLookupModal />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

export default App;
