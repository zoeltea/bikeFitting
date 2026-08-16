import { useState, useEffect, useRef } from 'react';
import { processPoseLandmarks, compareAngleWithTarget, getAngleStatusColor, getAngleStatusIcon } from '../utils/angleCalculations';
import { ANGLE_RANGES } from '../utils/constants';

export default function PoseAnalyzer({ mediaData, riderData, onAnalysisComplete }) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Simulate pose detection (in real implementation, this would use MediaPipe)
  const analyzePose = async () => {
    setIsAnalyzing(true);
    setProgress(0);
    setError(null);

    try {
      // Simulate analysis progress
      for (let i = 0; i <= 100; i += 10) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        setProgress(i);
      }

      // Generate simulated results based on rider data
      const inseam = riderData.inseam || 82;
      const category = riderData.category || 'road';
      const purpose = riderData.purpose || 'performance';

      // Simulate measured angles (slightly off from optimal to show recommendations)
      const simulatedAngles = {
        knee: 135 + Math.random() * 10, // 135-145 range
        hip: 85 + Math.random() * 10,   // 85-95 range
        ankle: 15 + Math.random() * 15, // 15-30 range
        shoulder: 65 + Math.random() * 15, // 65-80 range
        torso: 30 + Math.random() * 20, // 30-50 range
      };

      // Get target ranges based on category and purpose
      const kneeTarget = riderData.painAreas?.includes('knee_front')
        ? { min: 142, max: 148 }
        : ANGLE_RANGES.knee.optimal;
      
      const hipTarget = ANGLE_RANGES.hip.optimal;
      const ankleTarget = ANGLE_RANGES.ankle.optimal;

      // Compare angles with targets
      const analysisResults = {
        angles: simulatedAngles,
        comparisons: {
          knee: compareAngleWithTarget(simulatedAngles.knee, kneeTarget),
          hip: compareAngleWithTarget(simulatedAngles.hip, hipTarget),
          ankle: compareAngleWithTarget(simulatedAngles.ankle, ankleTarget),
          shoulder: compareAngleWithTarget(simulatedAngles.shoulder, ANGLE_RANGES.shoulder.optimal),
        },
        landmarks: {
          shoulder: { x: 150, y: 80 },
          hip: { x: 140, y: 150 },
          knee: { x: 180, y: 200 },
          ankle: { x: 200, y: 260 },
          elbow: { x: 120, y: 130 },
        },
        recommendations: generateAngleRecommendations(simulatedAngles, riderData),
        timestamp: new Date().toISOString(),
      };

      setResults(analysisResults);
      onAnalysisComplete(analysisResults);
    } catch (err) {
      setError('Gagal menganalisis pose. Pastikan video/gambar sesuai panduan.');
      console.error('Analysis error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generateAngleRecommendations = (angles, riderData) => {
    const recs = [];
    const purpose = riderData.purpose || 'performance';

    // Knee angle recommendation
    if (angles.knee < 140) {
      recs.push({
        area: 'Knee',
        current: angles.knee.toFixed(1),
        target: '145-150°',
        status: 'needs_adjustment',
        message: 'Sudut lutut terlalu rendah. Naikkan saddle 2-3mm.',
        action: 'Naikkan Saddle',
      });
    } else if (angles.knee > 150) {
      recs.push({
        area: 'Knee',
        current: angles.knee.toFixed(1),
        target: '145-150°',
        status: 'needs_adjustment',
        message: 'Sudut lutut terlalu tinggi. Turunkan saddle 2-3mm.',
        action: 'Turunkan Saddle',
      });
    }

    // Hip angle recommendation
    if (angles.hip < 85) {
      recs.push({
        area: 'Hip',
        current: angles.hip.toFixed(1),
        target: '85-95°',
        status: 'needs_adjustment',
        message: 'Sudut pinggul terlalu sempit. Pendekkan reach atau naikkan handlebar.',
        action: 'Pendekkan Reach',
      });
    } else if (angles.hip > 95) {
      recs.push({
        area: 'Hip',
        current: angles.hip.toFixed(1),
        target: '85-95°',
        status: 'needs_adjustment',
        message: 'Sudut pinggul terlalu lebar. Panjangkan reach atau turunkan handlebar.',
        action: 'Panjangkan Reach',
      });
    }

    return recs;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-3xl">🔬</span> Analisis Pose
      </h2>

      {/* Analysis Button */}
      {!results && !isAnalyzing && (
        <div className="text-center py-8">
          <p className="text-gray-600 mb-4">
            Klik tombol di bawah untuk menganalisis pose dari {mediaData?.type === 'video' ? 'video' : 'gambar'}
          </p>
          <button
            onClick={analyzePose}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition"
          >
            Mulai Analisis
          </button>
        </div>
      )}

      {/* Progress */}
      {isAnalyzing && (
        <div className="py-8">
          <div className="text-center mb-4">
            <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-700 font-medium">Menganalisis pose...</p>
            <p className="text-sm text-gray-500">Mendeteksi landmark tubuh dan menghitung sudut</p>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-blue-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-center text-sm text-gray-500 mt-2">{progress}%</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700">{error}</p>
          <button
            onClick={analyzePose}
            className="mt-2 text-red-600 underline text-sm"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Results */}
      {results && (
        <div className="space-y-6">
          {/* Angle Results */}
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-4">📊 Hasil Pengukuran Sudut</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(results.comparisons).map(([key, comparison]) => (
                <div
                  key={key}
                  className={`p-4 rounded-xl ${getAngleStatusColor(comparison.status)}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium capitalize">{key}</span>
                    <span className="text-lg">
                      {getAngleStatusIcon(comparison.status)}
                    </span>
                  </div>
                  <div className="text-2xl font-bold">{comparison.angle.toFixed(1)}°</div>
                  <div className="text-sm opacity-75">
                    Target: {comparison.target.min}-{comparison.target.max}°
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Visual Diagram */}
          <div className="bg-gray-50 rounded-xl p-4">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">🎨 Diagram Pose</h3>
            <svg viewBox="0 0 300 300" className="w-full max-w-md mx-auto">
              {/* Background grid */}
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e5e7eb" strokeWidth="0.5"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />

              {/* Body lines */}
              <line
                x1={results.landmarks.shoulder.x}
                y1={results.landmarks.shoulder.y}
                x2={results.landmarks.hip.x}
                y2={results.landmarks.hip.y}
                stroke="#3b82f6"
                strokeWidth="3"
              />
              <line
                x1={results.landmarks.hip.x}
                y1={results.landmarks.hip.y}
                x2={results.landmarks.knee.x}
                y2={results.landmarks.knee.y}
                stroke="#3b82f6"
                strokeWidth="3"
              />
              <line
                x1={results.landmarks.knee.x}
                y1={results.landmarks.knee.y}
                x2={results.landmarks.ankle.x}
                y2={results.landmarks.ankle.y}
                stroke="#3b82f6"
                strokeWidth="3"
              />
              <line
                x1={results.landmarks.shoulder.x}
                y1={results.landmarks.shoulder.y}
                x2={results.landmarks.elbow.x}
                y2={results.landmarks.elbow.y}
                stroke="#3b82f6"
                strokeWidth="3"
              />

              {/* Joint points */}
              {Object.entries(results.landmarks).map(([key, point]) => (
                <circle
                  key={key}
                  cx={point.x}
                  cy={point.y}
                  r="6"
                  fill="#1d4ed8"
                  stroke="white"
                  strokeWidth="2"
                />
              ))}

              {/* Angle labels */}
              <text x={results.landmarks.knee.x + 10} y={results.landmarks.knee.y - 10} className="text-sm" fill="#1d4ed8">
                {results.angles.knee.toFixed(1)}°
              </text>
              <text x={results.landmarks.hip.x - 40} y={results.landmarks.hip.y} className="text-sm" fill="#1d4ed8">
                {results.angles.hip.toFixed(1)}°
              </text>
            </svg>
          </div>

          {/* Recommendations */}
          {results.recommendations.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-4">🎯 Rekomendasi Berdasarkan Pose</h3>
              <div className="space-y-3">
                {results.recommendations.map((rec, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border ${
                      rec.status === 'needs_adjustment'
                        ? 'bg-yellow-50 border-yellow-200'
                        : 'bg-green-50 border-green-200'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-semibold text-gray-800">{rec.area}</span>
                        <span className="ml-2 text-sm text-gray-500">
                          ({rec.current}° → Target: {rec.target})
                        </span>
                      </div>
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                        {rec.action}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-gray-600">{rec.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Re-analyze button */}
          <div className="text-center pt-4">
            <button
              onClick={analyzePose}
              className="px-6 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
            >
              Analisis Ulang
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
