import React, { useState, useRef } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle2 } from 'lucide-react';

interface IngestionPanelProps {
  onAuditComplete: (report: any) => void;
  isAuditing: boolean;
  setIsAuditing: (state: boolean) => void;
}

export default function IngestionPanel({ onAuditComplete, isAuditing, setIsAuditing }: IngestionPanelProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [auditStep, setAuditStep] = useState<string>('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const processFile = (file: File) => {
    if (!file.name.endsWith('.pdf')) {
      setErrorMessage("Unsupported file type. TrialPilot requires a clinical protocol PDF document.");
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
    setErrorMessage(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleSubmitAudit = async () => {
    if (!selectedFile) return;

    setIsAuditing(true);
    setUploadProgress(10);
    setAuditStep('Parsing layout blocks & extracting tables (pdfplumber)...');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      // Simulate progress stages to present an authentic visual workflow
      const progressTimer = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 85) {
            clearInterval(progressTimer);
            return prev;
          }
          if (prev === 30) {
            setAuditStep('Vectorizing layout slices in Qdrant dense store...');
          } else if (prev === 60) {
            setAuditStep('Triggering LangGraph Orchestrator agents...');
          }
          return prev + 15;
        });
      }, 900);

      const response = await fetch('http://127.0.0.1:8000/api/audit', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressTimer);

      if (!response.ok) {
        const errDetail = await response.json();
        throw new Error(errDetail.detail || 'Audit processing failed.');
      }

      setUploadProgress(100);
      setAuditStep('Audit extraction finalized safely.');
      const data = await response.json();
      
      setTimeout(() => {
        onAuditComplete(data);
        setIsAuditing(false);
        setUploadProgress(0);
        setAuditStep('');
      }, 500);

    } catch (err: any) {
      logger.error("Audit error: ", err);
      setErrorMessage(err.message || 'Connection refused. Is the FastAPI server running?');
      setIsAuditing(false);
      setUploadProgress(0);
      setAuditStep('');
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-[#09090B] border border-white/5 p-8 rounded-2xl shadow-2xl relative overflow-hidden">
      {/* Background radial accent glow */}
      <div className="absolute -top-12 -left-12 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Panel Title */}
      <div className="flex flex-col items-center text-center mb-8">
        <div className="p-3 bg-white/5 border border-white/10 rounded-xl mb-4 text-emerald-400 shadow-inner">
          <FileText className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-white mb-2">
          Upload Clinical Study Protocol
        </h2>
        <p className="text-sm text-muted-foreground max-w-md">
          TrialPilot visually indexes PDF schemas and transcribes audio briefs to automate compliance audits against active FDA guidance vectors.
        </p>
      </div>

      {/* Drag & Drop File Zone */}
      {!isAuditing && (
        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={triggerFileInput}
          className="border border-dashed border-white/10 hover:border-emerald-500/40 bg-white/2 hover:bg-white/[0.04] p-8 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-200 group mb-6"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf"
            className="hidden"
          />
          <Upload className="w-10 h-10 text-muted-foreground group-hover:text-emerald-400 group-hover:scale-105 transition-all mb-4" />
          
          {selectedFile ? (
            <div className="flex items-center gap-2 text-white">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 animate-in fade-in zoom-in duration-200" />
              <span className="text-sm font-semibold tracking-wide truncate max-w-xs">{selectedFile.name}</span>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <span className="text-sm font-medium text-white/90 group-hover:text-white mb-1">
                Drag & drop protocol manual or click to browse
              </span>
              <span className="text-xs text-muted-foreground">
                Only clinical PDF files are supported
              </span>
            </div>
          )}
        </div>
      )}

      {/* Loading Progress Frame */}
      {isAuditing && (
        <div className="flex flex-col items-center py-10 mb-6 bg-white/[0.02] border border-white/5 rounded-xl px-6">
          <div className="relative flex items-center justify-center mb-6">
            {/* Spinning emerald outer indicator */}
            <div className="w-16 h-16 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin" />
            <FileText className="absolute w-6 h-6 text-emerald-400" />
          </div>
          
          <span className="text-sm font-semibold text-white mb-2">
            Auditing Protocol Manual...
          </span>
          <span className="text-xs text-emerald-400/80 font-medium tracking-wide animate-pulse mb-6 text-center max-w-sm">
            {auditStep}
          </span>
          
          {/* Progress bar */}
          <div className="w-full bg-white/5 border border-white/10 h-2.5 rounded-full overflow-hidden">
            <div 
              style={{ width: `${uploadProgress}%` }}
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
            />
          </div>
          <span className="text-[10px] font-bold text-muted-foreground mt-2">{uploadProgress}% COMPLETE</span>
        </div>
      )}

      {/* Error Output alert */}
      {errorMessage && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs leading-relaxed animate-in fade-in duration-200 mb-6">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold block mb-0.5">Extraction Warning</span>
            {errorMessage}
          </div>
        </div>
      )}

      {/* Action triggers */}
      {!isAuditing && selectedFile && (
        <button
          onClick={handleSubmitAudit}
          className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black text-sm font-bold tracking-wide rounded-xl shadow-lg active:scale-99 transition-all"
        >
          Execute Autonomous Audit Protocol
        </button>
      )}
    </div>
  );
}
// Helper logger mapping to protect against namespace compile errors
const logger = { error: console.error };
