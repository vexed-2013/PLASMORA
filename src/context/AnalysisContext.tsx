import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react';

import { ENZYMES } from '../lib/enzymes';
import {
  cleanSequence,
  digest,
  scanAllEnzymes,
  singleCutters,
  nonCutters,
  type DigestResult,
  type EnzymeReport,
} from '../lib/restriction';
import { parsePlasmid, type Feature } from '../lib/genbank';

import sampleGenbank from '../../fixtures/NC_005816.gb?raw';

export interface AnalysisState {
  sequence: string;
  sequenceName: string;
  circular: boolean;
  features: Feature[];
  scanReports: EnzymeReport[];
  singleCutters: EnzymeReport[];
  nonCutters: EnzymeReport[];
  digestResult: DigestResult;
  selectedEnzymeNames: string[];
}

interface AnalysisContextValue {
  rawSequence: string;
  setRawSequence: (value: string) => void;
  sequenceName: string;
  setSequenceName: (value: string) => void;
  isCircular: boolean;
  setIsCircular: (value: boolean) => void;
  selectedEnzymes: Set<string>;
  enzymeSearch: string;
  setEnzymeSearch: (value: string) => void;
  scanFilter: 'all' | 'single' | 'multi' | 'non';
  setScanFilter: (value: 'all' | 'single' | 'multi' | 'non') => void;
  scanSearch: string;
  setScanSearch: (value: string) => void;
  errorMessage: string | null;
  successMessage: string | null;
  analysis: AnalysisState | null;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  liveSequenceInfo: {
    length: number;
    cleaned: string;
    name: string;
    isValid: boolean;
    invalidChars: string[];
    gcPercent: string;
    isStructured: boolean;
  };
  filteredEnzymes: typeof ENZYMES;
  filteredScanReports: EnzymeReport[];
  handleFileUpload: (e: ChangeEvent<HTMLInputElement>) => void;
  handleLoadSample: () => void;
  handleClear: () => void;
  toggleEnzyme: (name: string) => void;
  handleSelectAllEnzymes: () => void;
  handleClearEnzymes: () => void;
  handleSelectSingleCutters: () => void;
  handleAnalyse: () => void;
}

const AnalysisContext = createContext<AnalysisContextValue | null>(null);

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [rawSequence, setRawSequence] = useState('');
  const [sequenceName, setSequenceName] = useState('');
  const [isCircular, setIsCircular] = useState(true);
  const [selectedEnzymes, setSelectedEnzymes] = useState<Set<string>>(
    new Set(['EcoRI', 'BamHI', 'HindIII']),
  );
  const [enzymeSearch, setEnzymeSearch] = useState('');
  const [scanFilter, setScanFilter] = useState<'all' | 'single' | 'multi' | 'non'>('all');
  const [scanSearch, setScanSearch] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisState | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const liveSequenceInfo = useMemo(() => {
    const trimmed = rawSequence.trim();

    if (!trimmed) {
      return {
        length: 0,
        cleaned: '',
        name: sequenceName || 'No sequence loaded',
        isValid: false,
        invalidChars: [] as string[],
        gcPercent: '0.0',
        isStructured: false,
      };
    }

    const isStructured = trimmed.startsWith('>') || /^LOCUS/m.test(trimmed);
    let cleaned: string;
    let parsedName = '';

    if (isStructured) {
      try {
        const parsed = parsePlasmid(trimmed);
        cleaned = cleanSequence(parsed.sequence);
        parsedName = parsed.name;
      } catch {
        cleaned = cleanSequence(trimmed);
      }
    } else {
      cleaned = cleanSequence(trimmed);
    }

    const invalidChars = cleaned.replace(/[ACGTN]/g, '').split('');
    const isValid = cleaned.length > 0 && invalidChars.length === 0;
    const gcCount = (cleaned.match(/[GC]/g) || []).length;
    const gcPercent = cleaned.length
      ? ((gcCount / cleaned.length) * 100).toFixed(1)
      : '0.0';

    return {
      length: cleaned.length,
      cleaned,
      name: parsedName || sequenceName || 'Manual Sequence',
      isValid,
      invalidChars: [...new Set(invalidChars)],
      gcPercent,
      isStructured,
    };
  }, [rawSequence, sequenceName]);

  const filteredEnzymes = useMemo(() => {
    const query = enzymeSearch.trim().toLowerCase();
    if (!query) return ENZYMES;

    return ENZYMES.filter(
      (enzyme) =>
        enzyme.name.toLowerCase().includes(query) ||
        enzyme.site.toLowerCase().includes(query),
    );
  }, [enzymeSearch]);

  const filteredScanReports = useMemo(() => {
    if (!analysis) return [];

    const query = scanSearch.trim().toLowerCase();

    return analysis.scanReports.filter((report) => {
      const matchesFilter =
        scanFilter === 'all' ||
        (scanFilter === 'single' && report.cuts.length === 1) ||
        (scanFilter === 'multi' && report.cuts.length > 1) ||
        (scanFilter === 'non' && report.cuts.length === 0);

      const matchesSearch =
        !query ||
        report.enzyme.name.toLowerCase().includes(query) ||
        report.enzyme.site.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [analysis, scanFilter, scanSearch]);

  const handleFileUpload = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const text = String(reader.result || '');
        const parsed = parsePlasmid(text);
        const cleaned = cleanSequence(parsed.sequence);
        const invalid = cleaned.replace(/[ACGTN]/g, '');

        if (!cleaned || invalid.length > 0) {
          throw new Error('The file contains invalid DNA sequence characters.');
        }

        setSequenceName(parsed.name);
        setRawSequence(text);
        setIsCircular(parsed.circular);
        setErrorMessage(null);
        setSuccessMessage(`Successfully loaded ${file.name} (${cleaned.length.toLocaleString()} bp).`);
        setAnalysis(null);
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : 'Unable to read this sequence file.');
        setSuccessMessage(null);
      }

      if (fileInputRef.current) fileInputRef.current.value = '';
    };

    reader.onerror = () => {
      setErrorMessage('Unable to read the selected file.');
      setSuccessMessage(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };

    reader.readAsText(file);
  }, []);

  const handleLoadSample = useCallback(() => {
    try {
      const parsed = parsePlasmid(sampleGenbank);
      const cleaned = cleanSequence(parsed.sequence);
      setSequenceName('NC_005816 (pPCP1)');
      setRawSequence(sampleGenbank);
      setIsCircular(parsed.circular);
      const initialEnzymes = ['EcoRI', 'BamHI', 'HindIII'];
      setSelectedEnzymes(new Set(initialEnzymes));
      setErrorMessage(null);
      setSuccessMessage('Sample plasmid NC_005816 (pPCP1) loaded successfully (9,609 bp, Circular).');

      const scanReports = scanAllEnzymes(cleaned, parsed.circular);
      const singles = singleCutters(scanReports);
      const nones = nonCutters(scanReports);
      const digestResult = digest(cleaned, initialEnzymes, parsed.circular);

      setAnalysis({
        sequence: cleaned,
        sequenceName: 'NC_005816 (pPCP1)',
        circular: parsed.circular,
        features: parsed.features || [],
        scanReports,
        singleCutters: singles,
        nonCutters: nones,
        digestResult,
        selectedEnzymeNames: initialEnzymes,
      });
    } catch {
      setErrorMessage('Unable to load the sample plasmid fixture.');
      setSuccessMessage(null);
    }
  }, []);

  const handleClear = useCallback(() => {
    setRawSequence('');
    setSequenceName('');
    setErrorMessage(null);
    setSuccessMessage(null);
    setAnalysis(null);
  }, []);

  const toggleEnzyme = useCallback((name: string) => {
    setSelectedEnzymes((previous) => {
      const next = new Set(previous);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }, []);

  const handleSelectAllEnzymes = useCallback(() => {
    setSelectedEnzymes(new Set(ENZYMES.map((enzyme) => enzyme.name)));
  }, []);

  const handleClearEnzymes = useCallback(() => {
    setSelectedEnzymes(new Set());
  }, []);

  const handleSelectSingleCutters = useCallback(() => {
    if (!analysis) return;

    setSelectedEnzymes(new Set(analysis.singleCutters.map((report) => report.enzyme.name)));
    setSuccessMessage('All identified single-cutter enzymes have been selected.');
  }, [analysis]);

  const handleAnalyse = useCallback(() => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!rawSequence.trim()) {
      setErrorMessage('Please enter or upload a DNA sequence before analysing.');
      return;
    }

    try {
      const trimmed = rawSequence.trim();
      const structured = trimmed.startsWith('>') || /^LOCUS/m.test(trimmed);
      const parsed = structured ? parsePlasmid(trimmed) : null;
      const seqToAnalyze = cleanSequence(parsed ? parsed.sequence : trimmed);

      if (!seqToAnalyze) {
        throw new Error('The DNA sequence is empty.');
      }

      const invalid = seqToAnalyze.replace(/[ACGTN]/g, '');
      if (invalid.length > 0) {
        throw new Error(`Invalid DNA characters found: ${[...new Set(invalid.split(''))].join(', ')}`);
      }

      const scanReports = scanAllEnzymes(seqToAnalyze, isCircular);
      const singles = singleCutters(scanReports);
      const nones = nonCutters(scanReports);
      const selectedList = [...selectedEnzymes];
      const digestResult = digest(seqToAnalyze, selectedList, isCircular);

      setAnalysis({
        sequence: seqToAnalyze,
        sequenceName: parsed?.name || sequenceName || 'Manual Sequence',
        circular: isCircular,
        features: parsed?.features || [],
        scanReports,
        singleCutters: singles,
        nonCutters: nones,
        digestResult,
        selectedEnzymeNames: selectedList,
      });

      setSuccessMessage('Restriction analysis completed successfully.');
    } catch (error) {
      setAnalysis(null);
      setErrorMessage(error instanceof Error ? error.message : 'An unexpected analysis error occurred.');
    }
  }, [rawSequence, isCircular, selectedEnzymes, sequenceName]);

  const value: AnalysisContextValue = {
    rawSequence,
    setRawSequence,
    sequenceName,
    setSequenceName,
    isCircular,
    setIsCircular,
    selectedEnzymes,
    enzymeSearch,
    setEnzymeSearch,
    scanFilter,
    setScanFilter,
    scanSearch,
    setScanSearch,
    errorMessage,
    successMessage,
    analysis,
    fileInputRef,
    liveSequenceInfo,
    filteredEnzymes,
    filteredScanReports,
    handleFileUpload,
    handleLoadSample,
    handleClear,
    toggleEnzyme,
    handleSelectAllEnzymes,
    handleClearEnzymes,
    handleSelectSingleCutters,
    handleAnalyse,
  };

  return (
    <AnalysisContext.Provider value={value}>
      {children}
    </AnalysisContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAnalysis() {
  const context = useContext(AnalysisContext);
  if (!context) {
    throw new Error('useAnalysis must be used inside an AnalysisProvider.');
  }
  return context;
}

