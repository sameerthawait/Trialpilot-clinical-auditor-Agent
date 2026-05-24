import React from 'react';
import { motion } from 'framer-motion';
import { Network, Database, ShieldAlert, FileSearch, ArrowRight } from 'lucide-react';

interface AgentTraceProps {
  isAuditing: boolean;
  currentStep?: number;
}

export default function AgentTrace({ isAuditing }: AgentTraceProps) {
  // LangGraph Pipeline Nodes definition
  const nodes = [
    {
      id: "layout",
      title: "Visual Layout Parser",
      subtitle: "pdfplumber Segmentation",
      icon: FileSearch,
      desc: "Strips columns, segments grids, formats markdown tables."
    },
    {
      id: "extract",
      title: "Metadata Extractor",
      subtitle: "Pydantic Structuring",
      icon: Database,
      desc: "Classifies dose limits & inclusions into rigid fields."
    },
    {
      id: "rag",
      title: "FDA Guidance Auditor",
      subtitle: "Qdrant + BGE Rerank",
      icon: ShieldAlert,
      desc: "References safety guidelines & diversity regulations."
    },
    {
      id: "synthesis",
      title: "Synthesis Coordinator",
      subtitle: "LangGraph State Compiler",
      icon: Network,
      desc: "Applies risk weights, scores audit & triggers HITL gates."
    }
  ];

  return (
    <div className="w-full bg-[#070708] border border-white/5 p-6 rounded-2xl shadow-xl mt-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Network className="w-5 h-5 text-emerald-400" />
        <div className="flex flex-col">
          <h3 className="text-sm font-bold text-white tracking-wide">
            LangGraph Agent Workflow Execution
          </h3>
          <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold mt-0.5">
            Real-Time State Trace Monitor
          </span>
        </div>
      </div>

      {/* Nodes visual flow Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
        {nodes.map((node, index) => {
          const Icon = node.icon;
          
          return (
            <React.Fragment key={node.id}>
              {/* Individual Node Frame */}
              <div className="relative flex flex-col p-4 bg-white/2 border border-white/5 hover:border-white/10 rounded-xl transition-all duration-300">
                
                {/* Active node pulsing indicator ring */}
                {isAuditing && (
                  <div className="absolute inset-0 border border-emerald-500/30 rounded-xl pointer-events-none">
                    <motion.div 
                      className="absolute inset-0 border border-emerald-400/50 rounded-xl"
                      animate={{ scale: [1, 1.03, 1], opacity: [0.3, 0, 0.3] }}
                      transition={{ repeat: Infinity, duration: 2, delay: index * 0.5 }}
                    />
                  </div>
                )}

                {/* Card Icon Header */}
                <div className="flex items-center gap-3 mb-3">
                  <div className={`p-2.5 rounded-lg border ${
                    isAuditing 
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                      : 'bg-white/5 border-white/10 text-white/50'
                  } shadow-inner`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-white">
                      {node.title}
                    </span>
                    <span className="text-[9px] font-semibold text-muted-foreground tracking-wider uppercase mt-0.5">
                      {node.subtitle}
                    </span>
                  </div>
                </div>

                {/* Desc */}
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  {node.desc}
                </p>
              </div>

              {/* Connecting arrow frame (hidden on mobile, last item has no connector) */}
              {index < 3 && (
                <div className="hidden md:flex absolute top-1/2 -translate-y-1/2 z-0 text-white/10 pointer-events-none"
                     style={{ left: `${(index + 1) * 25 - 2}%` }}>
                  <ArrowRight className={`w-4 h-4 ${isAuditing ? 'text-emerald-500/30 animate-pulse' : ''}`} />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
      
      {/* Ingestion operational stats */}
      {isAuditing && (
        <div className="mt-4 flex items-center gap-2 text-[10px] text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 px-3.5 py-1.5 rounded-lg font-semibold uppercase tracking-wider animate-pulse max-w-max">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
          Awaiting LangGraph State Verification callback...
        </div>
      )}
    </div>
  );
}
