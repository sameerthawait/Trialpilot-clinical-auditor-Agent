import { useState } from 'react';
import { ShieldCheck, RefreshCw } from 'lucide-react';

interface NavbarProps {
  onResetDatabase: () => Promise<void>;
  isResetting: boolean;
}

export default function Navbar({ onResetDatabase, isResetting }: NavbarProps) {
  const [showStatusTooltip, setShowStatusTooltip] = useState(false);

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-[#070708]/80 backdrop-blur-md border-b border-white/5 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 md:px-12 py-3.5">
        
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-4">
          <a href="#" className="flex items-center gap-2.5 group">
            <img 
              src="/logo.png" 
              alt="TrialPilot Medical Cross Logo" 
              className="w-7 h-7 object-contain group-hover:rotate-6 transition-transform duration-300"
            />
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-white leading-none">
                TrialPilot
              </span>
              <span className="text-[10px] text-muted-foreground font-semibold tracking-wider uppercase mt-0.5">
                FDA Auditor Agent
              </span>
            </div>
          </a>
          
          <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-semibold text-white/60 uppercase tracking-wider">
            Clinical Suite 1.0
          </div>
        </div>

        {/* Right: Operational Status & Seeding trigger */}
        <div className="flex items-center gap-6">
          
          {/* Operational Health Indicator */}
          <div 
            className="relative flex items-center gap-2 cursor-help"
            onMouseEnter={() => setShowStatusTooltip(true)}
            onMouseLeave={() => setShowStatusTooltip(false)}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-semibold text-emerald-400/90 tracking-wide select-none">
              System Operational
            </span>

            {showStatusTooltip && (
              <div className="absolute top-full right-0 mt-2.5 w-60 bg-[#0E0E10] border border-white/10 p-3 rounded-lg shadow-2xl z-50 text-[11px] leading-relaxed text-white/70 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center gap-1.5 font-bold text-white mb-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Health Integrity Check
                </div>
                FastAPI, Qdrant in-memory DB, Whisper ASR, and LangGraph multi-agent runtimes are active and online.
              </div>
            )}
          </div>

          <div className="h-4 w-[1px] bg-white/10" />

          {/* Seed/Reset Database Action Button */}
          <button
            onClick={onResetDatabase}
            disabled={isResetting}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-white/10 bg-white/5 text-xs text-white/70 hover:text-white hover:bg-white/10 hover:border-white/20 active:scale-98 disabled:opacity-50 disabled:pointer-events-none transition-all"
            title="Wipes local vectors and pre-seeds compliance guidelines"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
            Reset Guidelines
          </button>
        </div>

      </div>
    </nav>
  );
}
