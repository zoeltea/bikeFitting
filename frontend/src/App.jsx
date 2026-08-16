import { AppProvider, useApp } from './context/AppContext';
import RiderProfile from './components/RiderProfile';
import BikeSetup from './components/BikeSetup';
import PainComplaint from './components/PainComplaint';
import MediaUpload from './components/MediaUpload';
import PoseAnalyzer from './components/PoseAnalyzer';
import ResultDashboard from './components/ResultDashboard';

function AppContent() {
  const {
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
  } = useApp();

  const steps = [
    { id: 1, name: 'Profil', icon: '👤', component: 'profile' },
    { id: 2, name: 'Sepeda', icon: '🚴', component: 'bike' },
    { id: 3, name: 'Keluhan', icon: '🩺', component: 'pain' },
    { id: 4, name: 'Upload', icon: '📹', component: 'upload', optional: true },
    { id: 5, name: 'Analisis', icon: '🔬', component: 'analysis', optional: true },
    { id: 6, name: 'Hasil', icon: '📊', component: 'result' },
  ];

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return riderData.inseam; // At minimum, inseam is required
      case 2:
        return riderData.category && riderData.purpose;
      case 3:
        return true; // Pain is optional
      case 4:
        return true; // Upload is optional - can skip to results
      case 5:
        return true; // Analysis is optional
      default:
        return true;
    }
  };

  const skipToResults = () => {
    goToStep(6);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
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
            <div className="hidden md:flex items-center gap-2 text-sm text-gray-500">
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full">
                ✅ Client-Side
              </span>
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full">
                🔒 Privacy First
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Step Navigation */}
      <nav className="bg-white border-b sticky top-[72px] z-40">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex overflow-x-auto py-3 gap-1">
            {steps.map((step) => (
              <button
                key={step.id}
                onClick={() => goToStep(step.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition ${
                  currentStep === step.id
                    ? 'bg-blue-600 text-white'
                    : currentStep > step.id
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <span>{step.icon}</span>
                <span className="font-medium">{step.name}</span>
                {currentStep > step.id && <span>✓</span>}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Step 1: Rider Profile */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <RiderProfile data={riderData} onChange={updateRiderData} />
            <NavigationButtons
              onPrev={prevStep}
              onNext={nextStep}
              canProceed={canProceed()}
              isFirst={currentStep === 1}
            />
          </div>
        )}

        {/* Step 2: Bike Setup */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <BikeSetup data={riderData} onChange={updateRiderData} />
            <NavigationButtons
              onPrev={prevStep}
              onNext={nextStep}
              canProceed={canProceed()}
            />
          </div>
        )}

        {/* Step 3: Pain Complaint */}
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

        {/* Step 4: Media Upload */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <MediaUpload data={mediaData} onChange={updateMediaData} />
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

        {/* Step 5: Pose Analysis */}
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
              canProceed={canProceed()}
              nextLabel="Lihat Hasil"
            />
          </div>
        )}

        {/* Step 6: Results */}
        {currentStep === 6 && (
          <ResultDashboard
            riderData={riderData}
            analysisResults={analysisResults}
            recommendations={recommendations}
            summary={summary}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="text-center text-sm text-gray-500">
            <p>🚴 Bike Fitting Pro - Analisis Bike Fit Profesional</p>
            <p className="mt-1">
              Dikembangkan dengan ❤️ untuk komunitas bersepeda
            </p>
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
