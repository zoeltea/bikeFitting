import { useCallback } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import RiderProfile from './components/RiderProfile';
import BikeSetup from './components/BikeSetup';
import PainComplaint from './components/PainComplaint';
import MediaUpload from './components/MediaUpload';
import SmartTrainerPanel from './components/SmartTrainerPanel';
import PoseAnalyzer from './components/PoseAnalyzer';
import ResultDashboard from './components/ResultDashboard';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

const STEPS = [
  { id: 1, name: 'Profil Rider', icon: '👤' },
  { id: 2, name: 'Setup Sepeda', icon: '🚲' },
  { id: 3, name: 'Keluhan Nyeri', icon: '🩹' },
  { id: 4, name: 'Upload Foto', icon: '📸' },
  { id: 5, name: 'Analisis Pose', icon: '🔬' },
  { id: 6, name: 'Hasil & Rekomendasi', icon: '📊' },
];

function AppContent() {
  const {
    isLoggedIn,
    user,
    riderData,
    mediaData,
    analysisResults,
    recommendations,
    summary,
    currentStep,
    updateRiderData,
    updateMediaData,
    handleAnalysisComplete,
    goToStep,
    nextStep,
    prevStep,
    login,
    register,
    logout,
    calculateRecommendations,
  } = useApp();

  const skipToResults = useCallback(() => {
    calculateRecommendations();
    goToStep(6);
  }, [calculateRecommendations, goToStep]);

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Bike Fitting Pro</h2>
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-700">Login</h3>
            <LoginPage onLogin={() => {}} />
            <hr className="my-4" />
            <h3 className="font-semibold text-gray-700">Daftar Akun Baru</h3>
            <RegisterPage onRegister={() => {}} />
          </div>
        </div>
      </div>
    );
  }

  const userInfo = user ? (
    <div className="flex items-center gap-4">
      <span className="text-lg font-medium text-gray-800">
        {user.name || user.email}
      </span>
      <button
        onClick={logout}
        className="px-3 py-1 text-xs text-gray-500 hover:text-red-600"
      >
        Logout
      </button>
    </div>
  ) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-4xl">🚴</span>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Bike Fitting Pro</h1>
                <p className="text-sm text-gray-500">Analisis Bike Fit Profesional</p>
              </div>
            </div>
            {userInfo}
          </div>
        </div>
      </header>

      <nav className="bg-white border-b sticky top-[72px] z-40">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex overflow-x-auto py-3 gap-1">
            {STEPS.map((step) => {
              const isCompleted = currentStep > step.id;
              const isCurrent = currentStep === step.id;

              const stepClass = isCurrent
                ? 'bg-blue-600 text-white'
                : isCompleted
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200';

              return (
                <button
                  key={step.id}
                  onClick={() => goToStep(step.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition ${stepClass}`}
                >
                  <span>{step.icon}</span>
                  <span className="font-medium">{step.name}</span>
                  {isCompleted && <span>✓</span>}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {currentStep === 1 && (
          <div className="space-y-6">
            <RiderProfile data={riderData} onChange={updateRiderData} />
            <NavigationButtons
              onPrev={() => {}}
              onNext={nextStep}
              canProceed={riderData.inseam}
              isFirst
            />
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6">
            <BikeSetup data={riderData} onChange={updateRiderData} />
            <NavigationButtons
              onPrev={prevStep}
              onNext={nextStep}
              canProceed={riderData.category && riderData.purpose}
            />
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6">
            <PainComplaint data={riderData} onChange={updateRiderData} />
            <div className="flex justify-between items-center">
              <button
                onClick={prevStep}
                className="px-6 py-3 rounded-lg font-medium transition bg-gray-200 text-gray-700 hover:bg-gray-300"
              >
                ← Sebelumnya
              </button>
              <div className="flex gap-3">
                <button
                  onClick={skipToResults}
                  className="px-6 py-3 rounded-lg font-medium transition bg-green-600 text-white hover:bg-green-700"
                >
                  🎯 Lihat Rekomendasi (Tanpa Foto)
                </button>
                <button
                  onClick={nextStep}
                  className="px-6 py-3 rounded-lg font-medium transition bg-blue-600 text-white hover:bg-blue-700"
                >
                  📹 Upload Foto →
                </button>
              </div>
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-6">
            <MediaUpload data={mediaData} onChange={updateMediaData} />
            <SmartTrainerPanel />
            <div className="flex justify-between items-center">
              <button
                onClick={prevStep}
                className="px-6 py-3 rounded-lg font-medium transition bg-gray-200 text-gray-700 hover:bg-gray-300"
              >
                ← Sebelumnya
              </button>
              <div className="flex gap-3">
                <button
                  onClick={skipToResults}
                  className="px-6 py-3 rounded-lg font-medium transition bg-green-600 text-white hover:bg-green-700"
                >
                  🎯 Skip ke Hasil
                </button>
                {mediaData.file ? (
                  <button
                    onClick={nextStep}
                    className="px-6 py-3 rounded-lg font-medium transition bg-blue-600 text-white hover:bg-blue-700"
                  >
                    🔬 Analisis →
                  </button>
                ) : (
                  <span className="px-6 py-3 rounded-lg font-medium bg-gray-100 text-gray-400">
                    Upload foto terlebih dahulu
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {currentStep === 5 && (
          <div className="space-y-6">
            <PoseAnalyzer
              mediaData={mediaData}
              riderData={riderData}
              onAnalysisComplete={handleAnalysisComplete}
            />
            <NavigationButtons
              onPrev={prevStep}
              onNext={nextStep}
              canProceed
              nextLabel="Lihat Hasil"
            />
          </div>
        )}

        {currentStep === 6 && (
          <ResultDashboard
            riderData={riderData}
            analysisResults={analysisResults}
            recommendations={recommendations}
            summary={summary}
          />
        )}
      </main>

      <footer className="bg-white border-t mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="text-center text-sm text-gray-500">
            <p>🚴 Bike Fitting Pro - Analisis Bike Fit Profesional</p>
            <p className="mt-2 text-xs">
              ⚠️ Disclaimer: Aplikasi ini adalah alat bantu. Untuk bike fit profesional, konsultasikan dengan bike fitter bersertifikat.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function NavigationButtons({ onPrev, onNext, canProceed, isFirst, nextLabel = 'Selanjutnya' }) {
  return (
    <div className="flex justify-between items-center">
      <button
        onClick={onPrev}
        disabled={isFirst}
        className={`px-6 py-3 rounded-lg font-medium transition ${
          isFirst
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        }`}
      >
        ← Sebelumnya
      </button>
      <button
        onClick={onNext}
        disabled={!canProceed}
        className={`px-6 py-3 rounded-lg font-medium transition ${
          canProceed
            ? 'bg-blue-600 text-white hover:bg-blue-700'
            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
        }`}
      >
        {nextLabel} →
      </button>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
