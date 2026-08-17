import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { generateRecommendations } from '../utils/calculations';

// API base URL - configure for production
const API_BASE = 'http://localhost:5000/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // --- Auth State ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  // Load token from localStorage on init
  useEffect(() => {
    const storedToken = localStorage.getItem('bikefit_token');
    if (storedToken) {
      setToken(storedToken);
      fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${storedToken}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data.email) {
            setUser(data);
            setIsLoggedIn(true);
          } else {
            localStorage.removeItem('bikefit_token');
            setToken(null);
            setIsLoggedIn(false);
            setUser(null);
          }
        })
        .catch(() => {
          localStorage.removeItem('bikefit_token');
          setToken(null);
          setIsLoggedIn(false);
          setUser(null);
        });
    }
  }, []);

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

  // --- Media data ---
  const [mediaData, setMediaData] = useState({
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

  // --- API helpers ---
  const apiFetch = useCallback(async (endpoint, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'API request failed');
    }
    return response.json();
  }, [token]);

  // --- Auth actions ---
  const login = useCallback(async (email, password) => {
    const result = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(result.token);
    setUser(result.user);
    localStorage.setItem('bikefit_token', result.token);
    setIsLoggedIn(true);
  });

  const register = useCallback(async (name, email, password) => {
    const result = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    setToken(result.token);
    setUser(result.user);
    localStorage.setItem('bikefit_token', result.token);
    setIsLoggedIn(true);
  });

  const logout = () => {
    setToken(null);
    setUser(null);
    setIsLoggedIn(false);
    localStorage.removeItem('bikefit_token');
    // Clear all app state
    setRiderData({
      name: '', height: '', weight: '', inseam: '',
      torsoLength: '', armLength: '', shoulderWidth: '',
      age: '', category: '', purpose: '',
      currentSaddleHeight: '', currentSetback: '',
      currentStemLength: '', currentDrop: '',
      currentCrankLength: '', currentTilt: '',
      painAreas: [], severity: '', duration: '', notes: '',
    });
    setMediaData({ file: null, preview: null, type: null, name: null });
    setAnalysisResults(null);
    setRecommendations(null);
    setSummary(null);
    setCurrentStep(1);
  };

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
    setMediaData({ file: null, preview: null, type: null, name: null });
    setAnalysisResults(null);
    setRecommendations(null);
    setSummary(null);
    setCurrentStep(1);
    // Also logout
    logout();
  }, [logout]);

  // --- Value object ---
  const value = {
    // State
    isLoggedIn,
    user,
    token,
    riderData,
    mediaData,
    analysisResults,
    recommendations,
    summary,
    currentStep,
    // Actions
    login,
    register,
    logout,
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
    // API helper
    apiFetch,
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

// Export API base for use in components
export { API_BASE };

export default AppContext;