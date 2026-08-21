import React from 'react';
import { useApp } from '../../context/AppContext';
import { AgentName } from '../../types';
import { 
  X, 
  Bot, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  XCircle, 
  Play, 
  ShieldCheck,
  Cpu
} from 'lucide-react';

export const AgentHubDrawer: React.FC = () => {
  const { 
    isAgentDrawerOpen, 
    setIsAgentDrawerOpen, 
    agentActivities, 
    runAutoAgentSuite 
  } = useApp();

  if (!isAgentDrawerOpen) return null;

  const agents: { name: AgentName; desc: string; iconColor: string }[] = [
    {
      name: 'Intake & Ingestion Agent',
      desc: 'Standardized portal & email parsing, template validation, automatic approval routing assignment ($2k threshold rule).',
      iconColor: 'text-blue-500 bg-blue-50 border-blue-200'
    },
    {
      name: 'Validation Agent',
      desc: 'Real-time pre-processing quality checks: employee eligibility, duplicate detection, terminated employee exclusion, cost center split totals.',
      iconColor: 'text-teal-500 bg-teal-50 border-teal-200'
    },
    {
      name: 'Exception & Resolution Agent',
      desc: 'Manages exception lifecycle: error notifications to initiators, resolution tracking, SLA escalation alerts.',
      iconColor: 'text-amber-500 bg-amber-50 border-amber-200'
    },
    {
      name: 'EIB Generation Agent',
      desc: 'Auto-converts validated session data into Workday EIB XML format and consolidates into master file.',
      iconColor: 'text-indigo-500 bg-indigo-50 border-indigo-200'
    },
    {
      name: 'Workday Integration Agent',
      desc: 'Manages Workday Sandbox pre-load testing, autonomous error correction, and Production promotion.',
      iconColor: 'text-purple-500 bg-purple-50 border-purple-200'
    },
    {
      name: 'Reconciliation & Audit Agent',
      desc: 'Auto-matches approved sessions against Workday Activity Pay Detail Reports and maintains immutable audit log.',
      iconColor: 'text-emerald-500 bg-emerald-50 border-emerald-200'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex justify-end">
      <div className="bg-white w-full max-w-xl min-h-screen border-l border-slate-200 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-250">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-200 bg-[#003769] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 text-[#acd3c0] border border-white/20 flex items-center justify-center">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-serif font-bold tracking-tight text-white">Agent Control Center</h2>
              <p className="text-xs text-[#acd3c0] font-sans font-medium">6 Autonomous AI Agents Ensemble</p>
            </div>
          </div>
          <button
            onClick={() => setIsAgentDrawerOpen(false)}
            className="p-2 text-slate-300 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Quick Execution Control */}
          <div className="bg-gradient-to-r from-teal-50 to-emerald-50 p-4 rounded-xl border border-teal-200 flex items-center justify-between">
            <div>
              <h4 className="text-xs font-extrabold text-teal-950 uppercase">Run Full AI Agent Scan</h4>
              <p className="text-[11px] text-teal-800 font-medium mt-0.5">Execute biweekly validation & EIB master check across active queue.</p>
            </div>
            <button
              onClick={runAutoAgentSuite}
              className="px-3.5 py-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-md flex items-center gap-1.5 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" /> Trigger Scan
            </button>
          </div>

          {/* Agents Grid */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-montefiore-600" /> Active Agents Ensemble (6)
            </h3>
            
            <div className="space-y-2.5">
              {agents.map((agent) => (
                <div key={agent.name} className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all flex items-start gap-3 shadow-2xs">
                  <div className={`p-2 rounded-lg border ${agent.iconColor} shrink-0 mt-0.5`}>
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold text-slate-900">{agent.name}</h4>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        Active
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 font-medium mt-1 leading-relaxed">{agent.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Agent Activity Log Stream */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Live Agent Activity Feed</h3>
            <div className="bg-slate-900 rounded-xl p-4 text-xs font-mono space-y-3 max-h-60 overflow-y-auto border border-slate-800">
              {agentActivities.map((act) => {
                const statusColors = {
                  info: 'text-blue-400',
                  success: 'text-teal-400',
                  warning: 'text-amber-400',
                  error: 'text-rose-400',
                };

                return (
                  <div key={act.id} className="border-b border-slate-800/80 pb-2 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mb-0.5">
                      <span className="font-bold text-teal-300">[{act.agentName}]</span>
                      <span>{act.timestamp}</span>
                    </div>
                    <p className={`${statusColors[act.status]} font-medium text-[11px] leading-relaxed`}>
                      {act.action}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            onClick={() => setIsAgentDrawerOpen(false)}
            className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
          >
            Close Agent Hub
          </button>
        </div>

      </div>
    </div>
  );
};
