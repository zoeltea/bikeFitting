import { createContext, useContext, useState, useCallback } from 'react';
import { generateRecommendations } from '../utils/calculations';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // Rider data
  const [riderData, setRiderData] = useState({
    name: '',
    height: '',
    weight: '',
    inseam: '',
    torsoLength: '',
    armLength: '',
    shoulderWidth: '',
    age: '',
    // Bike setup
    category: '',
    purpose: '',
    // Current setup
    currentSaddleHeight: '',
    currentSetback: '',
    currentStemLength: '',
    currentDrop: '',
    currentCrankLength: '',
    currentTilt: '',
    // Pain
    painAreas: [],
    severity: '',
    duration: '',
    notes: '',
  });

  // Media data
  const [mediaData, setMediaData] = useState({
    file: null,
    preview: null,
    type: null,
    name: null,
  });

  // Analysis results
  const [analysisResults, setAnalysisResults] = useState(null);

  // Recommendations
  const [recommendations, setRecommendations] = useState(null);
  const [summary, setSummary] = useState(null);

  // Current step
  const [currentStep, setCurrentStep] = useState(1);

  // Update rider data
  const updateRiderData = useCallback((newData) => {
    setRiderData((prev) => ({ ...prev, ...newData }));
  }, []);

  // Update media data
  const updateMediaData = useCallback((newData) => {
    setMediaData((prev) => ({ ...prev, ...newData }));
  }, []);

  // Generate recommendations from rider data
  const calculateRecommendations = useCallback(() => {
    const result = generateRecommendations(riderData);
    setRecommendations(result.recommendations);
    setSummary(result.summary);
    return result;
  }, [riderData]);

  // Handle analysis complete
  const handleAnalysisComplete = useCallback((results) => {
    setAnalysisResults(results);
    calculateRecommendations();
  }, [calculateRecommendations]);

  // Navigate steps
  const goToStep = useCallback((step) => {
    setCurrentStep(step);
    // When going to results step, ensure recommendations are calculated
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

  // Reset all data
  const resetAll = useCallback(() => {
    setRiderData({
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
    setMediaData({
      file: null,
      preview: null,
      type: null,
      name: null,
    });
    setAnalysisResults(null);
    setRecommendations(null);
    setSummary(null);
    setCurrentStep(1);
  }, []);

  const value = {
    // Data
    riderData,
    mediaData,
    analysisResults,
    recommendations,
    summary,
    currentStep,
    // Actions
    updateRiderData,
    updateMediaData,
    setAnalysisResults,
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
