import { createContext, useContext, useState, useCallback } from 'react';
import { generateRecommendations } from '../utils/calculations';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // --- Rider data ---
  const [riderData, setRiderData] = useState({
    name: '',
    height: '',
    weight: '',
    inseam: '',
    torsoLength: '',
    armLength: '',
    shoulderWidth: '',
    age: '',
    category: '',
    purpose: '',
    currentSaddleHeight: '',
    currentSetback: '',
    currentStemLength: '',
    currentDrop: '',
    currentCrankLength: '',
    currentTilt: '',
    painAreas: [],
    severity: '',
    duration: '',
    notes: '',
  });

  // --- Media data (supports multi-position: tdc=12 o'clock, bdc=6 o'clock) ---
  const [mediaData, setMediaData] = useState({
    tdc: { file: null, preview: null, type: null, name: null, pedalPosition: 'tdc' },
    bdc: { file: null, preview: null, type: null, name: null, pedalPosition: 'bdc' },
    // Legacy single-file support
    file: null,
    preview: null,
    type: null,
    name: null,
  });

  // --- Analysis results ---
  const [analysisResults, setAnalysisResults] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [summary, setSummary] = useState(null);

  // --- Current step ---
  const [currentStep, setCurrentStep] = useState(1);

  // --- Rider data actions ---
  const updateRiderData = useCallback((newData) => {
    setRiderData((prev) => ({ ...prev, ...newData }));
  }, []);

  // --- Recommendations ---
  const calculateRecommendations = useCallback(() => {
    const result = generateRecommendations(riderData);
    setRecommendations(result.recommendations);
    setSummary(result.summary);
    return result;
  }, [riderData]);

  // --- Analysis complete ---
  const handleAnalysisComplete = useCallback((results) => {
    setAnalysisResults(results);
    calculateRecommendations();
  }, [calculateRecommendations]);

  // --- Step navigation ---
  const goToStep = useCallback((step) => {
    setCurrentStep(step);
    if (step === 6) {
      calculateRecommendations();
    }
  }, [calculateRecommendations]);

  const nextStep = useCallback(() => {
    setCurrentStep((prev) => Math.min(prev + 1, 6));
  }, []);

  const prevStep = useCallback(() => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  }, []);

  const resetAll = useCallback(() => {
    setRiderData({
      name: '', height: '', weight: '', inseam: '',
      torsoLength: '', armLength: '', shoulderWidth: '',
      age: '', category: '', purpose: '',
      currentSaddleHeight: '', currentSetback: '',
      currentStemLength: '', currentDrop: '',
      currentCrankLength: '', currentTilt: '',
      painAreas: [], severity: '', duration: '', notes: '',
    });
    setMediaData({
      tdc: { file: null, preview: null, type: null, name: null, pedalPosition: 'tdc' },
      bdc: { file: null, preview: null, type: null, name: null, pedalPosition: 'bdc' },
      file: null, preview: null, type: null, name: null,
    });
    setAnalysisResults(null);
    setRecommendations(null);
    setSummary(null);
    setCurrentStep(1);
  }, []);

  // --- Value object ---
  const value = {
    // State
    riderData,
    mediaData,
    analysisResults,
    recommendations,
    summary,
    currentStep,
    // Actions
    updateRiderData,
    updateMediaData: (newData) => {
      setMediaData((prev) => ({ ...prev, ...newData }));
    },
    calculateRecommendations,
    handleAnalysisComplete,
    goToStep,
    nextStep,
    prevStep,
    resetAll,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export default AppContext;
