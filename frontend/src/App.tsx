import { useState } from 'react';
import Navbar from './components/Navbar';
import IngestionPanel from './components/IngestionPanel';
import AgentTrace from './components/AgentTrace';
import AuditWorkspace from './components/AuditWorkspace';
import { ShieldCheck, Activity } from 'lucide-react';

// High-fidelity preloaded demo protocol report to make the application immediately interactive
const DEMO_AUDIT_REPORT = {
  protocol_metadata: {
    trial_id: "NCT05219982",
    official_title: "A Phase III Randomised Study to Evaluate the Efficacy and Safety of AeroLobe-2 in Advanced Adenocarcinoma",
    phase: "PHASE_III",
    primary_objectives: [
      "Assess progress-free survival (PFS) in lung adenocarcinoma patient cohorts.",
      "Verify toxicity profiles and clearance rates of intravenous AeroLobe-2."
    ],
    target_sample_size: 350,
    primary_endpoints: ["Progression-Free Survival (PFS) mapped over 12 months"],
    secondary_endpoints: ["Overall Survival (OS) at 24 months", "Incidence of grade 3/4 treatment-emergent adverse events"],
    eligibility: {
      minimum_age_years: 18.0,
      maximum_age_years: 75.0,
      gender: "ALL",
      inclusion_criteria: [
        "Histologically confirmed non-small cell lung adenocarcinoma.",
        "ECOG performance status of 0 or 1.",
        "Adequate bone marrow, renal, and liver hepatic functions."
      ],
      exclusion_criteria: [
        "Active untreated central nervous system (CNS) brain metastases.",
        "Severe class III/IV cardiovascular congestive heart failure.",
        "Prior exposure to anti-PD-1 or anti-PD-L1 biological therapeutics."
      ]
    },
    dosing: [
      {
        drug_name: "AeroLobe-2",
        administration_route: "INTRAVENOUS",
        dosage_amount: "15mg/kg",
        frequency: "EVERY_3_WEEKS",
        cycle_length_days: 21,
        safety_monitoring_thresholds: [
          "Hold dosage if hepatic transaminases AST/ALT levels exceed 5x baseline.",
          "Permanently discontinue treatment if Grade 4 infusion reaction occurs."
        ]
      }
    ]
  },
  compliance_findings: [
    {
      regulation_id: "21 CFR 50.20",
      finding_title: "Informed Consent Cohort Diversity Bias",
      severity: "LOW" as const,
      description: "The protocol eligibility maximum age limit (75) could limit generalizability under modern FDA diversity goals.",
      missing_requirement: "FDA Diversity Guidance 2024 requires clinical trial designs to actively expand demographic limits to represent older cohorts.",
      recommended_correction: "Extend maximum age criteria ceiling to 85, unless physiological constraints mandate a 75-year threshold."
    },
    {
      regulation_id: "FDA-2023-D-01",
      finding_title: "Insufficient Hepatic Dosing Hold Thresholds",
      severity: "HIGH" as const,
      description: "Dosing thresholds specify holding dose when AST/ALT > 5x baseline. FDA oncology guidances mandate holding dose at > 3x Upper Limit of Normal (ULN) in Phase III trials to protect patients from drug-induced hepatotoxicity.",
      missing_requirement: "FDA Guidance for Industry: Drug-Induced Liver Injury Section C requires dose holds at early AST/ALT transaminase elevation thresholds.",
      recommended_correction: "Update safety threshold statement to: 'Hold dosage if patient AST/ALT levels exceed 3x Upper Limit of Normal (ULN)'."
    }
  ],
  compliance_score: 85,
  status: "NEEDS_REVISION" as const,
  executive_summary: "The AeroLobe-2 protocol represents a highly structured design, but features two FDA compliance deviations. Specifically, the maximum enrollment age limit presents minor cohort demographic bias under modern FDA diversity guidelines, and the hepatic transaminase dosing hold threshold of 5x AST/ALT baseline is classified as HIGH severity safety risk, deviating from the FDA's standard 3x ULN hepatotoxicity guidance. Immediate revisions are recommended to align with safety protocols."
};

export default function App() {
  const [report, setReport] = useState<any>(DEMO_AUDIT_REPORT);
  const [isAuditing, setIsAuditing] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [showSeedNotification, setShowSeedNotification] = useState(false);

  const handleResetDatabase = async () => {
    setIsResetting(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/seed', {
        method: 'POST',
      });
      if (response.ok) {
        setShowSeedNotification(true);
        setTimeout(() => setShowSeedNotification(false), 3000);
      }
    } catch (err) {
      console.error("Database reset failed: ", err);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#040405] text-white overflow-x-hidden pt-28 pb-16 selection:bg-emerald-500 selection:text-black">
      
      {/* Background visual grid accents */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-950/20 via-black/40 to-black z-0 pointer-events-none" />

      {/* 1. Header Navigation */}
      <Navbar onResetDatabase={handleResetDatabase} isResetting={isResetting} />

      {/* 2. Notification Toast banner */}
      {showSeedNotification && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0E0E10] border border-emerald-500/25 p-4 rounded-xl flex items-center gap-3 shadow-2xl animate-in slide-in-from-bottom-5 duration-200">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <div className="flex flex-col text-left">
            <span className="text-xs font-bold text-white">Guidelines Successfully Seeded</span>
            <span className="text-[10px] text-muted-foreground">Vector collections populated in Qdrant store.</span>
          </div>
        </div>
      )}

      {/* 3. Core command center workspace layout */}
      <main className="relative z-10 px-6 md:px-12 max-w-7xl mx-auto flex flex-col gap-8">
        
        {/* Top summary branding */}
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-white/5 pb-8 gap-4">
          <div className="flex flex-col text-left">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs tracking-wider uppercase mb-2">
              <Activity className="w-4 h-4" />
              Autonomous Compliance Audit Suite
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2 leading-none md:leading-tight">
              TrialPilot Command Center
            </h1>
            <p className="text-sm text-muted-foreground max-w-xl leading-relaxed">
              Verify compliance parameters against dynamic FDA guidelines. Index visual layouts and audit inclusion filters instantly in the vector data lake.
            </p>
          </div>
        </div>

        {/* Upload Action zone */}
        <IngestionPanel 
          onAuditComplete={(newReport) => setReport(newReport)}
          isAuditing={isAuditing}
          setIsAuditing={setIsAuditing}
        />

        {/* Dynamic Trace monitor */}
        <AgentTrace isAuditing={isAuditing} />

        {/* Final Audit report workspace panel */}
        {!isAuditing && report && (
          <AuditWorkspace report={report} />
        )}

      </main>

      {/* Footer */}
      <footer className="mt-20 py-12 border-t border-white/5 bg-[#050505] text-center text-xs text-muted-foreground z-10 relative">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="TrialPilot logo" className="w-5 h-5 opacity-70" />
            <span className="font-semibold text-white/80">TrialPilot Clinical AI</span>
          </div>
          <p>© 2026 TrialPilot Inc. Built for pharmaceutical safety writers and compliance coordinators.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors">Security Metrics</a>
            <a href="#" className="hover:text-white transition-colors">HIPAA Standards</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
