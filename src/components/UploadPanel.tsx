import React, { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, Play, Info, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { getSampleCSVString } from '../data/telco_churn';

interface UploadPanelProps {
  onCSVData: (csvText: string, filename: string) => void;
  isLoading: boolean;
}

export const UploadPanel: React.FC<UploadPanelProps> = ({ onCSVData, isLoading }) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (!file.name.endsWith('.csv')) {
      setError("Unsupported file format. Please upload a valid .csv file.");
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      onCSVData(text, file.name);
    };
    reader.onerror = () => {
      setError("Error reading file. Please try again.");
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const loadSampleData = () => {
    setError(null);
    onCSVData(getSampleCSVString(), 'telco_customer_churn_sample.csv');
  };

  return (
    <div className="max-w-4xl mx-auto my-8 px-4 font-sans select-none">
      {/* Title */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <span className="px-2 py-0.5 text-[10px] font-bold rounded-[2px] inline-block mb-2.5 border text-indigo-600 bg-indigo-50 border-indigo-100 uppercase tracking-wider">
            Retention Analytics Platform
          </span>
          <h1 className="text-3.5xl font-bold tracking-tight text-slate-900 leading-none">
            Retention Insights Dashboard
          </h1>
          <p className="mt-2.5 text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
            Upload your SaaS customer CSV subscription dataset to audit retention health, analyze cohorts, and generate founder playbooks.
          </p>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.99 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-5"
      >
        {/* Upload Container */}
        <div className="md:col-span-2 bg-white border border-slate-200 rounded-[4px] p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2 mb-3">
            <Upload className="w-4 h-4 text-slate-500" />
            Upload Dataset
          </h2>

          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={triggerFileInput}
            className={`border border-dashed rounded-[4px] p-6 flex flex-col items-center justify-center cursor-pointer transition-all duration-200 min-h-[200px] ${
              isDragActive
                ? 'border-indigo-500 bg-indigo-50/20'
                : 'border-slate-300 hover:border-indigo-400 bg-slate-50/50 hover:bg-slate-50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleChange}
              className="hidden"
            />
            {isLoading ? (
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full border-2 animate-spin mb-3 border-slate-200 border-t-indigo-600" />
                <p className="text-slate-800 font-semibold text-xs">Parsing CSV records...</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Inspecting schema structure and missing values</p>
              </div>
            ) : (
              <div className="text-center flex flex-col items-center">
                <div className="w-12 h-12 rounded-[4px] bg-slate-100 border border-slate-200 flex items-center justify-center mb-3">
                  <FileSpreadsheet className="w-6 h-6 text-slate-500" />
                </div>
                <p className="text-slate-800 font-bold text-sm">
                  Drag and drop your customer CSV file here
                </p>
                <p className="text-slate-400 text-xs mt-1">
                  or <span className="text-indigo-600 font-bold hover:underline">browse local files</span>
                </p>
                <p className="text-[10px] text-slate-400 mt-3.5">
                  CSV format (comma-separated, UTF-8 encoded)
                </p>
              </div>
            )}
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3.5 p-3 bg-rose-50 border border-rose-100 rounded-[4px] flex items-center gap-2 text-rose-600 text-xs"
            >
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span className="font-medium">{error}</span>
            </motion.div>
          )}
        </div>

        {/* Info & Sample Demo Card */}
        <div className="flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-[4px] p-5 shadow-sm flex-1 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2 mb-2.5">
                <Play className="w-3.5 h-3.5 text-indigo-650" />
                Quick Demo
              </h3>
              <p className="text-slate-500 text-xs leading-relaxed mb-4">
                Don't have a custom CSV? Load our high-fidelity customer churn database to test-drive the cohort heatmap, segment delta aggregations, and playbooks.
              </p>
            </div>
            <button
              onClick={loadSampleData}
              disabled={isLoading}
              className="w-full py-2 px-4 text-white font-bold rounded-[3px] transition-all duration-150 select-none cursor-pointer flex items-center justify-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 border border-indigo-700 shadow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Load Sample Dataset
            </button>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-[4px] p-4 text-[10px] text-slate-500 flex flex-col gap-2.5 shadow-sm">
            <h4 className="font-bold text-slate-700 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-indigo-650" />
              Column Detection Rules
            </h4>
            <p className="leading-relaxed">
              Our analyzer runs a fuzzy string match across CSV headers to map vital metrics:
            </p>
            <ul className="list-disc pl-3.5 space-y-1">
              <li><strong className="text-slate-700">Churn:</strong> matches exited, left, status, cancelled...</li>
              <li><strong className="text-slate-700">Tenure:</strong> matches tenure, months active, period...</li>
              <li><strong className="text-slate-700">Monthly spend:</strong> matches rate, monthlycharges, charges...</li>
              <li><strong className="text-slate-700">Segments:</strong> maps fields with &le; 15 categories.</li>
            </ul>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
