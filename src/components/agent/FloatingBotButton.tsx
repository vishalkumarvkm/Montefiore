import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Bot, Sparkles } from 'lucide-react';

export const FloatingBotButton: React.FC = () => {
  const { setIsAgentDrawerOpen } = useApp();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      className="fixed bottom-6 right-6 z-50 flex items-center gap-3 pointer-events-auto"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Sleek Left-side Tooltip */}
      {isHovered && (
        <div className="bg-[#003769] text-white text-xs font-extrabold px-4 py-2.5 rounded-2xl shadow-2xl border border-white/20 animate-in fade-in slide-in-from-right-2 duration-150 flex items-center gap-2.5 shrink-0">
          <Sparkles className="w-4 h-4 text-[#acd3c0]" />
          <div className="flex flex-col">
            <span className="text-[10px] text-[#acd3c0] uppercase tracking-wider font-extrabold">MONTEFIORE AI BOT</span>
            <span className="text-xs text-white font-medium">6 Autonomous Agents Active (Click to Launch)</span>
          </div>
        </div>
      )}

      {/* Prominent Floating Bot Circle Icon Button */}
      <button
        onClick={() => setIsAgentDrawerOpen(true)}
        className="relative group w-16 h-16 rounded-full bg-[#003769] hover:bg-[#00264a] text-white shadow-2xl border-2 border-white flex flex-col items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 shrink-0"
        aria-label="Open AI Agent Control Center"
      >
        {/* Outer Glow Pulse Ring */}
        <span className="absolute -inset-1 rounded-full bg-[#009480]/40 opacity-75 blur-xs group-hover:opacity-100 transition-opacity animate-pulse"></span>

        {/* Live Active Status Indicator Dot */}
        <span className="absolute top-0.5 right-0.5 flex h-4 w-4 z-20">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#acd3c0] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-[#009480] border-2 border-white"></span>
        </span>

        <Bot className="w-9 h-9 text-[#acd3c0] relative z-10 group-hover:rotate-12 transition-transform duration-200" />
      </button>
    </div>
  );
};
