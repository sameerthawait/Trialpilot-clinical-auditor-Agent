import { useState, useEffect, ChangeEvent } from 'react';
import { ShieldAlert, Award, FileText, Check, FileCheck, ClipboardList, PenTool } from 'lucide-react';

interface AuditorCommentInputProps {
  findingId: string;
  initialValue: string;
  onCommentChange: (findingId: string, text: string) => void;
}

function AuditorCommentInput({ findingId, initialValue, onCommentChange }: AuditorCommentInputProps) {
  const [localValue, setLocalValue] = useState(initialValue);

  useEffect(() => {
    setLocalValue(initialValue);
  }, [initialValue]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLocalValue(val);
    onCommentChange(findingId, val);
  };

  return (
    <input
      type="text"
      placeholder="Add auditor comment / revision request..."
      value={localValue}
      onChange={handleChange}
      className="bg-[#0E0E10] border border-white/10 p-2 rounded text-xs text-white w-full focus:outline-none focus:border-emerald-500/40 relative z-30 pointer-events-auto cursor-text"
    />
  );
}

interface AuditWorkspaceProps {
  report: {
    protocol_metadata: {
      trial_id?: string;
      official_title: string;
      phase: string;
      primary_objectives: string[];
      target_sample_size?: number;
      primary_endpoints: string[];
      secondary_endpoints: string[];
      eligibility: {
        minimum_age_years?: number;
        maximum_age_years?: number;
        gender: string;
        inclusion_criteria: string[];
        exclusion_criteria: string[];
      };
      dosing: {
        drug_name: string;
        administration_route: string;
        dosage_amount: string;
        frequency: string;
        cycle_length_days?: number;
        safety_monitoring_thresholds: string[];
      }[];
    };
    compliance_findings: {
      regulation_id: string;
      finding_title: string;
      severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
      description: string;
      missing_requirement: string;
      recommended_correction: string;
    }[];
    compliance_score: number;
    status: "APPROVED" | "NEEDS_REVISION" | "REJECTED";
    executive_summary: string;
  };
}

export default function AuditWorkspace({ report }: AuditWorkspaceProps) {
  const [activeLeftTab, setActiveLeftTab] = useState<'general' | 'eligibility' | 'dosing'>('general');
  const [hitlApprovals, setHitlApprovals] = useState<Record<string, boolean>>({});
  const [hitlComments, setHitlComments] = useState<Record<string, string>>({});
  const [showToast, setShowToast] = useState<{show: boolean, type: 'success' | 'warning', message: string}>({
    show: false,
    type: 'success',
    message: ''
  });

  const { protocol_metadata, compliance_findings, executive_summary } = report;

  const toggleHitlApproval = (findingId: string) => {
    setHitlApprovals(prev => ({
      ...prev,
      [findingId]: !prev[findingId]
    }));
  };

  const handleCommentChange = (findingId: string, text: string) => {
    setHitlComments(prev => ({
      ...prev,
      [findingId]: text
    }));
  };

  // Severity-based styling helper
  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return 'bg-rose-500/10 border-rose-500/25 text-rose-400';
      case 'HIGH':
        return 'bg-amber-500/10 border-amber-500/25 text-amber-400';
      case 'MEDIUM':
        return 'bg-yellow-500/10 border-yellow-500/25 text-yellow-400';
      default:
        return 'bg-sky-500/10 border-sky-500/25 text-sky-400';
    }
  };

  // Recommendation status borders
  const getStatusBorder = (s: string) => {
    switch (s) {
      case 'APPROVED': return 'border-emerald-500/40 text-emerald-400 bg-emerald-500/5';
      case 'NEEDS_REVISION': return 'border-amber-500/40 text-amber-400 bg-amber-500/5';
      default: return 'border-rose-500/40 text-rose-400 bg-rose-500/5';
    }
  };

  // Dynamically calculate score and status based on HITL approvals
  let activeCritical = 0;
  let activeHigh = 0;
  let activeMedium = 0;
  let activeLow = 0;

  compliance_findings.forEach((f, i) => {
    const findingId = `finding-${i}`;
    const isApproved = hitlApprovals[findingId];
    if (!isApproved) {
      if (f.severity === 'CRITICAL') activeCritical++;
      else if (f.severity === 'HIGH') activeHigh++;
      else if (f.severity === 'MEDIUM') activeMedium++;
      else if (f.severity === 'LOW') activeLow++;
    }
  });

  let recalculatedScore = 100;
  recalculatedScore -= activeCritical * 40;
  recalculatedScore -= activeHigh * 20;
  recalculatedScore -= activeMedium * 10;
  recalculatedScore -= activeLow * 5;
  recalculatedScore = Math.max(0, recalculatedScore);

  let recalculatedStatus: "APPROVED" | "NEEDS_REVISION" | "REJECTED" = 'APPROVED';
  if (activeCritical > 0 || recalculatedScore < 50) {
    recalculatedStatus = 'REJECTED';
  } else if (activeHigh > 0 || recalculatedScore < 85) {
    recalculatedStatus = 'NEEDS_REVISION';
  }

  const dynamicSummary = recalculatedStatus === 'APPROVED'
    ? "All FDA compliance deviations have been signed off and validated by the clinical auditor. The trial protocol satisfies core safety regulations and is certified for active Phase III submission."
    : executive_summary;

  const handleIssueReport = () => {
    if (recalculatedStatus !== 'APPROVED') {
      setShowToast({
        show: true,
        type: 'warning',
        message: 'Cannot issue certified report. Please resolve or sign-off all CRITICAL and HIGH FDA deviations first.'
      });
      setTimeout(() => setShowToast(prev => ({ ...prev, show: false })), 4000);
      return;
    }

    // Generate and download a certified report text file
    const commentsList = Object.entries(hitlComments)
      .map(([id, comment]) => {
        const idx = parseInt(id.split('-')[1]);
        const ref = compliance_findings[idx]?.regulation_id || 'Unknown';
        return `  - Ref: ${ref} Auditor Sign-off Note: "${comment}"`;
      })
      .join('\n');

    const reportContent = `==================================================
TRIALPILOT AUTOMATED FDA COMPLIANCE AUDIT CERTIFICATE
==================================================
TRIAL ID: ${protocol_metadata.trial_id || 'NCT Unknown'}
OFFICIAL TITLE: ${protocol_metadata.official_title}
PHASE: ${protocol_metadata.phase}

AUDIT STATUS: APPROVED / CERTIFIED FOR SUBMISSION
COMPLIANCE SCORE: ${recalculatedScore}/100
DATE OF AUDIT CERTIFICATION: ${new Date().toLocaleDateString()}

--------------------------------------------------
AUDITOR SIGN-OFF COMMENTS:
${commentsList || '  - No additional comments recorded.'}

--------------------------------------------------
This trial protocol satisfies core FDA Guidance safety 
thresholds and has been fully signed off by the 
clinical trial coordinator.
==================================================`;

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `trialpilot-audit-${protocol_metadata.trial_id || 'NCT-Unknown'}-certified.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setShowToast({
      show: true,
      type: 'success',
      message: 'Certified FDA Compliance Audit Certificate generated and downloaded successfully!'
    });
    setTimeout(() => setShowToast(prev => ({ ...prev, show: false })), 4000);
  };

  return (
    <div className="w-full max-w-7xl mx-auto mt-12 animate-in fade-in duration-300">
      
      {/* 1. Scorecard Header Banner */}
      <div className={`border p-6 rounded-2xl mb-8 flex flex-col md:flex-row items-center justify-between gap-6 ${getStatusBorder(recalculatedStatus)}`}>
        <div className="flex flex-col gap-2 max-w-3xl text-left">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-bold tracking-widest uppercase bg-white/5 border border-white/10 px-2.5 py-0.5 rounded text-white/70">
              Protocol Evaluation Completed
            </span>
            <span className={`text-[10px] font-bold tracking-widest uppercase px-2.5 py-0.5 rounded border`}>
              Recommendation: {recalculatedStatus}
            </span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-wide mt-1">
            {protocol_metadata.official_title}
          </h2>
          <p className="text-xs text-muted-foreground leading-relaxed mt-1">
            {dynamicSummary}
          </p>
        </div>

        {/* Dynamic Neon radial-glowing dial */}
        <div className="flex flex-col items-center shrink-0">
          <div className="relative w-24 h-24 flex items-center justify-center rounded-full border border-white/5 bg-[#0A0A0C]">
            {/* Pulsing indicator ring */}
            <div className="absolute inset-2 rounded-full border border-dashed border-white/10" />
            <div className="flex flex-col items-center">
              <span className="text-3xl font-extrabold text-white tracking-tighter">
                {recalculatedScore}
              </span>
              <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest leading-none mt-0.5">
                Rating
              </span>
            </div>
          </div>
          <span className="text-[10px] font-semibold text-muted-foreground mt-2">Overall Scorecard</span>
        </div>
      </div>

      {/* 2. Double-Pane Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT PANEL: Ingested clinical metadata (7 Columns) */}
        <div className="lg:col-span-7 bg-[#070708] border border-white/5 rounded-2xl overflow-hidden shadow-xl">
          {/* Tabs header */}
          <div className="flex border-b border-white/5 bg-[#0C0C0E] px-4">
            <button
              onClick={() => setActiveLeftTab('general')}
              className={`flex items-center gap-2 px-4 py-3.5 text-xs font-bold tracking-wide uppercase transition-all border-b-2 ${
                activeLeftTab === 'general' 
                  ? 'border-emerald-500 text-white' 
                  : 'border-transparent text-muted-foreground hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              General Protocol
            </button>
            <button
              onClick={() => setActiveLeftTab('eligibility')}
              className={`flex items-center gap-2 px-4 py-3.5 text-xs font-bold tracking-wide uppercase transition-all border-b-2 ${
                activeLeftTab === 'eligibility' 
                  ? 'border-emerald-500 text-white' 
                  : 'border-transparent text-muted-foreground hover:text-white'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              Eligibility
            </button>
            <button
              onClick={() => setActiveLeftTab('dosing')}
              className={`flex items-center gap-2 px-4 py-3.5 text-xs font-bold tracking-wide uppercase transition-all border-b-2 ${
                activeLeftTab === 'dosing' 
                  ? 'border-emerald-500 text-white' 
                  : 'border-transparent text-muted-foreground hover:text-white'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              Dosing Schema
            </button>
          </div>

          {/* Panel content area */}
          <div className="p-6 text-left min-h-[500px]">
            {/* General Tab */}
            {activeLeftTab === 'general' && (
              <div className="space-y-6">
                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                    Study Protocol Information
                  </span>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/2 border border-white/5 p-3 rounded-lg">
                      <span className="text-[9px] text-muted-foreground block uppercase font-semibold">Trial ID</span>
                      <span className="text-xs text-white font-bold">{protocol_metadata.trial_id || 'NCT Unknown'}</span>
                    </div>
                    <div className="bg-white/2 border border-white/5 p-3 rounded-lg">
                      <span className="text-[9px] text-muted-foreground block uppercase font-semibold">Phase Category</span>
                      <span className="text-xs text-white font-bold">{protocol_metadata.phase}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">
                    Primary Objectives
                  </span>
                  <ul className="space-y-2">
                    {protocol_metadata.primary_objectives.map((obj, i) => (
                      <li key={i} className="flex gap-2 text-xs text-white/80 leading-relaxed">
                        <span className="text-emerald-400 mt-0.5 shrink-0">•</span>
                        {obj}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">
                      Primary Endpoints
                    </span>
                    <ul className="space-y-2">
                      {protocol_metadata.primary_endpoints.map((ep, i) => (
                        <li key={i} className="flex gap-2 text-xs text-white/80 leading-relaxed">
                          <span className="text-emerald-400 mt-0.5 shrink-0">•</span>
                          {ep}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">
                      Secondary Endpoints
                    </span>
                    <ul className="space-y-2">
                      {protocol_metadata.secondary_endpoints.map((ep, i) => (
                        <li key={i} className="flex gap-2 text-xs text-white/80 leading-relaxed">
                          <span className="text-muted-foreground mt-0.5 shrink-0">•</span>
                          {ep}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Eligibility Tab */}
            {activeLeftTab === 'eligibility' && (
              <div className="space-y-6">
                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">
                    Patient Demographics Limits
                  </span>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-white/2 border border-white/5 p-3 rounded-lg">
                      <span className="text-[9px] text-muted-foreground block uppercase font-semibold">Min Age</span>
                      <span className="text-xs text-white font-bold">{protocol_metadata.eligibility.minimum_age_years || 'No floor'} yrs</span>
                    </div>
                    <div className="bg-white/2 border border-white/5 p-3 rounded-lg">
                      <span className="text-[9px] text-muted-foreground block uppercase font-semibold">Max Age</span>
                      <span className="text-xs text-white font-bold">{protocol_metadata.eligibility.maximum_age_years || 'No ceiling'} yrs</span>
                    </div>
                    <div className="bg-white/2 border border-white/5 p-3 rounded-lg">
                      <span className="text-[9px] text-muted-foreground block uppercase font-semibold">Gender Group</span>
                      <span className="text-xs text-white font-bold">{protocol_metadata.eligibility.gender}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5 text-emerald-400">
                      Inclusion Criteria
                    </span>
                    <ul className="space-y-2">
                      {protocol_metadata.eligibility.inclusion_criteria.map((c, i) => (
                        <li key={i} className="flex gap-2 text-xs text-white/80 leading-relaxed">
                          <span className="text-emerald-400/80 mt-0.5 shrink-0">✓</span>
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5 text-rose-400">
                      Exclusion Criteria
                    </span>
                    <ul className="space-y-2">
                      {protocol_metadata.eligibility.exclusion_criteria.map((c, i) => (
                        <li key={i} className="flex gap-2 text-xs text-white/80 leading-relaxed">
                          <span className="text-rose-400/80 mt-0.5 shrink-0">✗</span>
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Dosing Tab */}
            {activeLeftTab === 'dosing' && (
              <div className="space-y-6">
                {protocol_metadata.dosing.map((d, index) => (
                  <div key={index} className="space-y-4 border-b border-white/5 pb-6 last:border-b-0 last:pb-0">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
                      Active Therapeutic Agent #{index + 1}
                    </span>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-white/2 border border-white/5 p-3 rounded-lg">
                        <span className="text-[9px] text-muted-foreground block uppercase font-semibold">Drug Name</span>
                        <span className="text-xs text-white font-bold">{d.drug_name}</span>
                      </div>
                      <div className="bg-white/2 border border-white/5 p-3 rounded-lg">
                        <span className="text-[9px] text-muted-foreground block uppercase font-semibold">Route</span>
                        <span className="text-xs text-white font-bold">{d.administration_route}</span>
                      </div>
                      <div className="bg-white/2 border border-white/5 p-3 rounded-lg">
                        <span className="text-[9px] text-muted-foreground block uppercase font-semibold">Dosage</span>
                        <span className="text-xs text-white font-bold">{d.dosage_amount}</span>
                      </div>
                      <div className="bg-white/2 border border-white/5 p-3 rounded-lg">
                        <span className="text-[9px] text-muted-foreground block uppercase font-semibold">Frequency</span>
                        <span className="text-xs text-white font-bold">{d.frequency}</span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">
                        Safety Dosing Monitoring & Holds
                      </span>
                      <ul className="space-y-2">
                        {d.safety_monitoring_thresholds.map((t, i) => (
                          <li key={i} className="flex gap-2 text-xs text-white/80 leading-relaxed bg-white/2 p-2 rounded border border-white/5">
                            <span className="text-amber-400 mt-0.5 shrink-0">⚠</span>
                            {t}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Compliance findings auditor pane (5 Columns) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-emerald-400" />
              Safety & FDA Deviations
            </h3>
            <span className="text-[10px] font-bold text-muted-foreground px-2 py-0.5 bg-white/5 rounded border border-white/10">
              {compliance_findings.length} Warnings
            </span>
          </div>

          <div className="flex flex-col gap-6 w-full relative z-10 pointer-events-auto">
            {compliance_findings.map((f, i) => {
              const findingId = `finding-${i}`;
              const isApproved = hitlApprovals[findingId];
              
              return (
                <div 
                  key={i} 
                  className={`border rounded-xl p-5 flex flex-col text-left transition-all duration-300 relative z-10 pointer-events-auto ${
                    isApproved ? 'border-emerald-500/40 bg-emerald-500/[0.01]' : 'border-white/5 bg-[#09090B]'
                  }`}
                >
                  {/* Top card metadata */}
                  <div className="flex items-center justify-between mb-3.5">
                    <span className="text-[10px] font-bold tracking-wider uppercase text-muted-foreground">
                      Ref: {f.regulation_id}
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase ${getSeverityStyles(f.severity)}`}>
                      {f.severity}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-white mb-2 leading-tight">
                    {f.finding_title}
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-3.5">
                    {f.description}
                  </p>

                  <div className="p-3 bg-white/2 border border-white/5 rounded-lg mb-4 text-xs">
                    <span className="font-semibold text-emerald-400 block mb-1">Recommended Correction:</span>
                    <p className="text-white/80 leading-relaxed font-mono text-[10px]">{f.recommended_correction}</p>
                  </div>

                  {/* HUMAN IN THE LOOP INTEGRATION */}
                  <div className="border-t border-white/5 pt-3.5 mt-2 flex flex-col gap-3 relative z-20 pointer-events-auto">
                    <div className="flex items-center gap-2 relative z-20 pointer-events-auto">
                      <PenTool className="w-3.5 h-3.5 text-muted-foreground" />
                      <AuditorCommentInput
                        findingId={findingId}
                        initialValue={hitlComments[findingId] || ''}
                        onCommentChange={handleCommentChange}
                      />
                    </div>
                    
                    <button
                      onClick={() => toggleHitlApproval(findingId)}
                      className={`flex items-center justify-center gap-2 py-2 px-4 text-xs font-bold tracking-wide rounded-lg border transition-all cursor-pointer relative z-30 pointer-events-auto ${
                        isApproved
                          ? 'bg-emerald-500 text-black border-emerald-500 hover:bg-emerald-400'
                          : 'bg-white/5 border-white/10 hover:border-emerald-500/40 text-white/70 hover:text-white'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {isApproved ? 'Sign-off Confirmed' : 'Sign-off Recommended Correction'}
                    </button>
                  </div>

                </div>
              );
            })}
          </div>

          {/* Final compliance report print trigger */}
          <button 
            onClick={handleIssueReport}
            className="flex items-center justify-center gap-2.5 py-4 bg-white text-black font-bold tracking-wide rounded-xl w-full shadow-lg hover:opacity-90 active:scale-99 transition-all text-xs uppercase"
          >
            <FileCheck className="w-4 h-4" />
            Issue final certified audit PDF report
          </button>
        </div>

      </div>

      {/* Toast Notification */}
      {showToast.show && (
        <div className={`fixed bottom-6 right-6 z-50 border p-4 rounded-xl flex items-center gap-3 shadow-2xl animate-in slide-in-from-bottom-5 duration-200 bg-[#0E0E10] ${
          showToast.type === 'success' ? 'border-emerald-500/25' : 'border-rose-500/25'
        }`}>
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/5 shrink-0">
            {showToast.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-400" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-rose-400" />
            )}
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-bold text-white">
              {showToast.type === 'success' ? 'Action Completed' : 'Certification Blocked'}
            </span>
            <span className="text-[10px] text-muted-foreground max-w-sm">
              {showToast.message}
            </span>
          </div>
        </div>
      )}

    </div>
  );
}
