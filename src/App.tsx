import { useState, useMemo, useEffect } from 'react';
import { UploadPanel } from './components/UploadPanel';
import { ColumnMapper } from './components/ColumnMapper';
import { ExecutiveSummary } from './components/ExecutiveSummary';
import { KPIStrip } from './components/KPIStrip';
import { CohortGrid } from './components/CohortGrid';
import { ChurnDrivers } from './components/ChurnDrivers';
import { LifetimeAnalysis } from './components/LifetimeAnalysis';
import { RecommendationsPanel } from './components/RecommendationsPanel';
import { DataTable } from './components/DataTable';

import { ColumnMapping, DashboardData } from './types';
import { parseCSV } from './utils/csvParser';
import { detectColumns } from './utils/columnDetector';
import { processDashboardData, applyFilters } from './utils/churnEngine';

import { 
  BarChart3, 
  Database, 
  RefreshCw, 
  Printer, 
  Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function App() {
  const [step, setStep] = useState<'upload' | 'mapping' | 'dashboard'>('upload');
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState('');
  
  // Raw parsed CSV
  const [rawData, setRawData] = useState<any[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  
  // Mappings
  const [mapping, setMapping] = useState<ColumnMapping>({
    customerId: '',
    churn: '',
    tenure: '',
    monthlyCharges: '',
    totalCharges: '',
    signupDate: '',
    categorical: [],
  });

  // Base processed dashboard data (without active filter reductions)
  const [baseDashboardData, setBaseDashboardData] = useState<DashboardData | null>(null);

  // Active filters mapping: Column -> Selected Values
  const [activeFilters, setActiveFilters] = useState<Record<string, string[]>>({});

  // Ensure html node class list has light mode styling
  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove('dark');
  }, []);

  // Section Tracking via Intersection Observer
  const [activeSection, setActiveSection] = useState('overview');

  useEffect(() => {
    if (step !== 'dashboard') return;
    const sections = ['overview', 'cohorts', 'lifetime', 'drivers', 'insights', 'datatable'];
    const observers = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-25% 0px -55% 0px' }
    );

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observers.observe(el);
    });

    return () => observers.disconnect();
  }, [step]);

  // Parses uploaded CSV string and triggers mapping state
  const handleCSVText = async (csvText: string, filename: string) => {
    setIsLoading(true);
    setFileName(filename);
    try {
      const result = await parseCSV(csvText);
      setRawData(result.data);
      setHeaders(result.headers);

      // Guess columns
      const autoMapping = detectColumns(result.headers, result.data);
      setMapping(autoMapping);
      setStep('mapping');
    } catch (err) {
      console.error(err);
      alert("Failed to parse CSV file. Ensure it is formatted correctly.");
    } finally {
      setIsLoading(false);
    }
  };

  // Triggers final dashboard compilation
  const handleConfirmMapping = (confirmedMapping: ColumnMapping) => {
    setMapping(confirmedMapping);
    const data = processDashboardData(rawData, confirmedMapping);
    setBaseDashboardData(data);
    
    // Initialize active filters as empty arrays for all categorical columns
    const initialFilters: Record<string, string[]> = {};
    confirmedMapping.categorical.forEach((col) => {
      initialFilters[col] = [];
    });
    setActiveFilters(initialFilters);
    
    setStep('dashboard');
  };

  // Computes current filtered dashboard data
  const dashboardData = useMemo(() => {
    if (!baseDashboardData) return null;
    return applyFilters(baseDashboardData, activeFilters);
  }, [baseDashboardData, activeFilters]);

  // Extract unique segment options for filter selectors
  const filterOptions = useMemo(() => {
    if (!baseDashboardData) return {};
    
    const options: Record<string, string[]> = {};
    baseDashboardData.mapping.categorical.forEach((col) => {
      const values = new Set<string>();
      baseDashboardData.originalData.forEach((row) => {
        const val = row[col];
        values.add(String(val !== undefined && val !== null && String(val).trim() !== '' ? val : 'Not Specified'));
      });
      options[col] = Array.from(values).sort();
    });
    return options;
  }, [baseDashboardData]);

  // Toggle options inside filters
  const handleFilterToggle = (column: string, value: string) => {
    setActiveFilters((prev) => {
      const current = prev[column] || [];
      const updated = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return {
        ...prev,
        [column]: updated,
      };
    });
  };

  const resetFilters = () => {
    if (!baseDashboardData) return;
    const cleared: Record<string, string[]> = {};
    baseDashboardData.mapping.categorical.forEach((col) => {
      cleared[col] = [];
    });
    setActiveFilters(cleared);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
    setRawData([]);
    setHeaders([]);
    setBaseDashboardData(null);
    setActiveFilters({});
    setStep('upload');
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const SkeletonLoader = () => (
    <div className="space-y-6 animate-pulse my-8 font-sans max-w-7xl mx-auto px-4">
      <div className="h-8 bg-slate-200 rounded-[3px] w-1/4"></div>
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-20 bg-slate-200 rounded-[3px]"></div>
        ))}
      </div>
      <div className="h-96 bg-slate-200 rounded-[3px]"></div>
    </div>
  );

  return (
    <div className="min-h-screen relative bg-[#f8fafc] text-slate-900 selection:bg-indigo-100 selection:text-indigo-850">
      <div className="relative z-20 flex flex-col min-h-screen">
      
        {/* Top Navbar */}
        <header className="sticky top-0 z-50 bg-white border-b border-slate-200 backdrop-blur-md print:hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-[3px] bg-indigo-650 flex items-center justify-center shadow-sm">
                <BarChart3 className="w-4 h-4 text-white" />
              </div>
              <div>
                <span className="font-heading font-bold text-sm tracking-tight text-slate-800">
                  RetentionInsights
                </span>
                <span className="text-[9px] block font-bold text-slate-400 uppercase tracking-wider leading-none">
                  SaaS Analytics Platform
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {step === 'dashboard' && (
                <>
                  <button
                    onClick={handlePrint}
                    className="p-1.5 rounded-[3px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors select-none cursor-pointer"
                    title="Print Report"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleReset}
                    className="px-2.5 py-1.5 rounded-[3px] border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1 transition-colors select-none cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    New Dataset
                  </button>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Main Area */}
        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <SkeletonLoader />
              </motion.div>
            ) : step === 'upload' && (
              <motion.div
                key="upload"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <UploadPanel onCSVData={handleCSVText} isLoading={isLoading} />
              </motion.div>
            )}

            {step === 'mapping' && (
              <motion.div
                key="mapping"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <ColumnMapper
                  headers={headers}
                  previewRows={rawData}
                  detectedMapping={mapping}
                  onConfirmMapping={handleConfirmMapping}
                  onCancel={handleReset}
                />
              </motion.div>
            )}

            {step === 'dashboard' && dashboardData && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                
                {/* Dashboard Hero Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-200 gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <Database className="w-3.5 h-3.5 text-indigo-650" />
                      <span>Dataset: {fileName}</span>
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1 font-heading">
                      Customer Retention Analysis
                    </h1>
                  </div>
                  
                  {/* Clean data quality indicator */}
                  <div className="p-2.5 rounded-[4px] border border-slate-200 bg-white flex items-center gap-3.5 text-[10px] shadow-sm font-sans">
                    <div>
                      <span className="text-slate-400 block uppercase font-bold tracking-wider leading-none">Valid Accounts</span>
                      <span className="font-extrabold text-emerald-600 mt-1 block">
                        {dashboardData.quality.validRows.toLocaleString()} rows
                      </span>
                    </div>
                    <div className="h-5 w-[1px] bg-slate-200" />
                    <div>
                      <span className="text-slate-400 block uppercase font-bold tracking-wider leading-none">Filtered Out</span>
                      <span className="font-extrabold text-amber-600 mt-1 block">
                        {(dashboardData.quality.droppedRows + dashboardData.quality.duplicatesDropped).toLocaleString()} rows
                      </span>
                    </div>
                  </div>
                </div>

                {/* Dashboard Layout: Sidebar + Main Content Grid */}
                <div className="lg:grid lg:grid-cols-12 lg:gap-6 items-start">
                  
                  {/* LEFT STICKY SIDEBAR (Navigation & Segment Filters) */}
                  <aside className="lg:col-span-3 space-y-4 sticky top-20 print:hidden mb-6 lg:mb-0">
                    
                    {/* Navigation jumping widget */}
                    <div className="bg-white border border-slate-200 rounded-[4px] p-4 shadow-sm">
                      <h4 className="text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-2">
                        Analytics Index
                      </h4>
                      <nav className="flex lg:flex-col gap-0.5 overflow-x-auto lg:overflow-x-visible pb-1.5 lg:pb-0 scrollbar-none whitespace-nowrap">
                        {[
                          { id: 'overview', name: 'Executive Overview' },
                          { id: 'cohorts', name: 'Cohort Heatmap' },
                          { id: 'lifetime', name: 'Lifetime & LTV' },
                          { id: 'drivers', name: 'Churn Drivers' },
                          { id: 'insights', name: 'Operational Playbook' },
                          { id: 'datatable', name: 'Customer Explorer' },
                        ].map((section) => (
                          <button
                            key={section.id}
                            onClick={() => scrollToSection(section.id)}
                            className={`px-3 py-1.5 rounded-[3px] text-xs font-bold transition-all text-left w-fit lg:w-full select-none cursor-pointer border ${
                              activeSection === section.id
                                ? 'bg-indigo-50 border-indigo-100 text-indigo-650 font-extrabold'
                                : 'text-slate-500 hover:text-slate-800 border-transparent bg-transparent'
                            }`}
                          >
                            {section.name}
                          </button>
                        ))}
                      </nav>
                    </div>

                    {/* Segment Filters Panel */}
                    {Object.keys(filterOptions).length > 0 && (
                      <div className="bg-white border border-slate-200 rounded-[4px] p-4 shadow-sm">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                          <h3 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 uppercase tracking-wider">
                            <Layers className="w-3.5 h-3.5 text-indigo-650" />
                            Filters
                          </h3>
                          <button
                            onClick={resetFilters}
                            className="text-[9px] text-slate-400 hover:text-indigo-600 font-extrabold uppercase transition-colors select-none cursor-pointer"
                          >
                            Reset
                          </button>
                        </div>
                        
                        <div className="space-y-4.5 max-h-[350px] overflow-y-auto pr-1">
                          {Object.keys(filterOptions).map((col) => {
                            const selected = activeFilters[col] || [];
                            const displayName = col.replace(/([A-Z])/g, ' $1').trim();

                            return (
                              <div key={col} className="space-y-1">
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                                  {displayName}
                                </span>
                                <div className="flex flex-wrap gap-1">
                                  {filterOptions[col].map((val) => {
                                    const isChecked = selected.includes(val);
                                    return (
                                      <button
                                        key={val}
                                        onClick={() => handleFilterToggle(col, val)}
                                        className={`px-2 py-0.5 rounded-[2px] text-[10px] font-semibold border transition-colors select-none cursor-pointer ${
                                          isChecked
                                            ? 'bg-indigo-55 border-indigo-100 text-indigo-600 font-bold shadow-sm'
                                            : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                                        }`}
                                      >
                                        {val}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                  </aside>

                  {/* RIGHT MAIN VIEW (KPIs, Charts, Recommendations, Data Table) */}
                  <div className="lg:col-span-9 space-y-6">
                    
                    {/* Executive Summary & Quality notes */}
                    <ExecutiveSummary data={dashboardData} />

                    {/* KPI metrics row */}
                    <KPIStrip data={dashboardData} />

                    {/* Signature Cohort Heatmap */}
                    <CohortGrid data={dashboardData} />

                    {/* Customer Lifetime Analysis */}
                    <LifetimeAnalysis data={dashboardData} />

                    {/* Ranked Churn Drivers */}
                    <ChurnDrivers data={dashboardData} />

                    {/* Operational Playbooks */}
                    <RecommendationsPanel data={dashboardData} />

                    {/* Customer record datatable */}
                    <DataTable data={dashboardData} />

                  </div>

                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="text-center py-6 text-[10px] text-slate-400 border-t border-slate-200 mt-auto bg-white print:hidden font-sans">
          <p className="font-semibold">Retention Insights Dashboard • Enterprise Customer Success System</p>
          <p className="mt-1">All data parsed locally inside your browser. No subscriber records leave your machine.</p>
        </footer>
      </div>
    </div>
  );
}
