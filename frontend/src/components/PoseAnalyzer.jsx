import { useState, useRef } from 'react';
import { compareAngleWithTarget, getAngleStatusColor, getAngleStatusIcon } from '../utils/angleCalculations';
import { ANGLE_RANGES } from '../utils/constants';

export default function PoseAnalyzer({ mediaData, riderData, onAnalysisComplete }) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const poseLandmarkerRef = useRef(null);
  const [detectedSide, setDetectedSide] = useState(null);

  // Initialize MediaPipe
  const initMediaPipe = async (modelComplexity = 'full', detectionConfidence = 0.5) => {
    if (poseLandmarkerRef.current) return poseLandmarkerRef.current;

    const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision');

    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm'
    );

    const modelUrls = {
      lite: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
      full: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task',
      heavy: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_heavy/float16/1/pose_landmarker_heavy.task',
    };

    poseLandmarkerRef.current = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: modelUrls[modelComplexity],
        delegate: 'GPU',
      },
      runningMode: 'IMAGE',
      numPoses: 1,
      minPoseDetectionConfidence: detectionConfidence,
      minPosePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    return poseLandmarkerRef.current;
  };

  // Detect side based on landmark visibility
  const detectSide = (landmarks) => {
    const leftVis = (landmarks[23]?.visibility || 0) + (landmarks[25]?.visibility || 0) + (landmarks[27]?.visibility || 0);
    const rightVis = (landmarks[24]?.visibility || 0) + (landmarks[26]?.visibility || 0) + (landmarks[28]?.visibility || 0);
    return leftVis >= rightVis ? 'left' : 'right';
  };

  // Calculate ball of foot (75% from heel to toes)
  const calculateBallOfFoot = (heel, toes) => {
    if (!heel || !toes) return null;
    return {
      x: heel.x + (toes.x - heel.x) * 0.75,
      y: heel.y + (toes.y - heel.y) * 0.75,
      z: (heel.z || 0) + ((toes.z || 0) - (heel.z || 0)) * 0.75,
      visibility: Math.min(heel.visibility || 0, toes.visibility || 0),
      calculated: true,
    };
  };

  // Calculate angle between 3 points
  const calculateAngle = (p1, p2, p3) => {
    const radians = Math.atan2(p3.y - p2.y, p3.x - p2.x) - Math.atan2(p1.y - p2.y, p1.x - p2.x);
    let degrees = Math.abs((radians * 180) / Math.PI);
    if (degrees > 180) degrees = 360 - degrees;
    return Math.round(degrees * 100) / 100;
  };

  // Calculate torso angle
  const calculateTorsoAngle = (shoulder, hip) => {
    const dx = shoulder.x - hip.x;
    const dy = shoulder.y - hip.y;
    return Math.round(Math.abs(Math.atan2(dx, dy) * (180 / Math.PI)) * 100) / 100;
  };

  // Process pose data and calculate angles
  const processPoseData = (landmarks) => {
    const side = detectSide(landmarks);
    setDetectedSide(side);

    const idx = {
      shoulder: side === 'left' ? 11 : 12,
      elbow: side === 'left' ? 13 : 14,
      wrist: side === 'left' ? 15 : 16,
      hip: side === 'left' ? 23 : 24,
      knee: side === 'left' ? 25 : 26,
      ankle: side === 'left' ? 27 : 28,
      heel: side === 'left' ? 29 : 30,
      toes: side === 'left' ? 31 : 32,
    };

    const shoulder = landmarks[idx.shoulder];
    const elbow = landmarks[idx.elbow];
    const wrist = landmarks[idx.wrist];
    const hip = landmarks[idx.hip];
    const knee = landmarks[idx.knee];
    const ankle = landmarks[idx.ankle];
    const heel = landmarks[idx.heel];
    const toes = landmarks[idx.toes];
    const ballOfFoot = calculateBallOfFoot(heel, toes);

    const angles = {
      knee: calculateAngle(hip, knee, ankle),
      hip: calculateAngle(shoulder, hip, knee),
      ankle: ballOfFoot ? calculateAngle(knee, ankle, ballOfFoot) : null,
      shoulder: calculateAngle(elbow, shoulder, hip),
      torso: calculateTorsoAngle(shoulder, hip),
    };

    const landmarksData = {
      shoulder: { x: shoulder.x, y: shoulder.y, visibility: shoulder.visibility || 0 },
      elbow: { x: elbow.x, y: elbow.y, visibility: elbow.visibility || 0 },
      wrist: { x: wrist.x, y: wrist.y, visibility: wrist.visibility || 0 },
      hip: { x: hip.x, y: hip.y, visibility: hip.visibility || 0 },
      knee: { x: knee.x, y: knee.y, visibility: knee.visibility || 0 },
      ankle: { x: ankle.x, y: ankle.y, visibility: ankle.visibility || 0 },
      heel: { x: heel.x, y: heel.y, visibility: heel.visibility || 0 },
      toes: { x: toes.x, y: toes.y, visibility: toes.visibility || 0 },
      ball_of_foot: ballOfFoot ? { x: ballOfFoot.x, y: ballOfFoot.y } : null,
    };

    return { angles, landmarks: landmarksData, detectedSide: side };
  };

  // Main analysis function
  const analyzePose = async () => {
    if (!mediaData?.file) {
      setError('Tidak ada file media yang dipilih.');
      return;
    }

    setIsAnalyzing(true);
    setProgress(0);
    setError(null);

    try {
      // Step 1: Initialize MediaPipe
      setProgress(10);
      await initMediaPipe();
      setProgress(30);

      // Step 2: Load image
      const img = new Image();
      const objectUrl = URL.createObjectURL(mediaData.file);

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('Gagal memuat gambar.'));
        img.src = objectUrl;
      });
      setProgress(50);

      // Step 3: Detect pose
      const results = poseLandmarkerRef.current.detect(img);
      URL.revokeObjectURL(objectUrl);
      setProgress(70);

      if (!results.landmarks || results.landmarks.length === 0) {
        throw new Error('Tidak terdeteksi pose. Pastikan gambar menampilkan seluruh tubuh dari samping.');
      }

      // Step 4: Process pose data
      const { angles, landmarks, detectedSide } = processPoseData(results.landmarks[0]);
      setProgress(90);

      // Step 5: Get target ranges based on pain areas
      const painAreas = riderData.painAreas || [];

      // Adjust targets for pain areas
      let kneeTarget = ANGLE_RANGES.knee.optimal;
      if (painAreas.includes('knee_front')) {
        kneeTarget = { min: 142, max: 148 };
      } else if (painAreas.includes('knee_back')) {
        kneeTarget = { min: 148, max: 155 };
      }

      const hipTarget = ANGLE_RANGES.hip.optimal;
      const ankleTarget = ANGLE_RANGES.ankle.optimal;
      const shoulderTarget = ANGLE_RANGES.shoulder.optimal;

      // Step 6: Compare angles with targets
      const comparisons = {
        knee: compareAngleWithTarget(angles.knee, kneeTarget),
        hip: compareAngleWithTarget(angles.hip, hipTarget),
        ankle: angles.ankle ? compareAngleWithTarget(angles.ankle, ankleTarget) : null,
        shoulder: compareAngleWithTarget(angles.shoulder, shoulderTarget),
      };

      // Step 7: Generate recommendations
      const recommendations = generateAngleRecommendations(angles, riderData);

      const analysisResults = {
        angles,
        landmarks,
        detectedSide,
        comparisons,
        recommendations,
        timestamp: new Date().toISOString(),
      };

      setProgress(100);
      setResults(analysisResults);
      onAnalysisComplete(analysisResults);
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err.message || 'Gagal menganalisis pose. Pastikan gambar memenuhi panduan.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Generate recommendations based on angles
  const generateAngleRecommendations = (angles, riderData) => {
    const recs = [];
    const painAreas = riderData.painAreas || [];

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
    } else if (angles.knee > 155) {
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

    // Ankle angle recommendation
    if (angles.ankle !== null) {
      if (angles.ankle < 15) {
        recs.push({
          area: 'Ankle',
          current: angles.ankle.toFixed(1),
          target: '15-25°',
          status: 'needs_adjustment',
          message: 'Sudut ankle terlalu datar. Cobalah posisi cleat yang lebih ke belakang.',
          action: 'Adjust Cleat',
        });
      } else if (angles.ankle > 25) {
        recs.push({
          area: 'Ankle',
          current: angles.ankle.toFixed(1),
          target: '15-25°',
          status: 'needs_adjustment',
          message: 'Sudut ankle terlalu tinggi. Cobalah posisi cleat yang lebih ke depan.',
          action: 'Adjust Cleat',
        });
      }
    }

    // Pain-specific recommendations
    if (painAreas.includes('knee_front')) {
      recs.push({
        area: 'Knee Pain',
        current: angles.knee.toFixed(1),
        target: '142-148°',
        status: 'pain_adjustment',
        message: 'Untuk sakit lutut depan, kurangi resistensi dan pastikan saddle height tepat.',
        action: 'Kurangi Resistensi',
      });
    }

    if (painAreas.includes('lower_back')) {
      recs.push({
        area: 'Lower Back Pain',
        current: angles.hip.toFixed(1),
        target: '>90°',
        status: 'pain_adjustment',
        message: 'Sakit punggung bawah bisa dikurangi dengan menaikkan handlebar atau memendekkan reach.',
        action: 'Naikkan Handlebar',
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
          {/* Detected Side Badge */}
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
              Sisi: {detectedSide === 'left' ? 'Kiri' : 'Kanan'}
            </span>
          </div>

          {/* Angle Results */}
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-4">📊 Hasil Pengukuran Sudut</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {results.comparisons && Object.entries(results.comparisons).map(([key, comparison]) => {
                if (!comparison) return null;
                return (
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
                );
              })}
            </div>
          </div>

          {/* Visual Diagram */}
          <div className="bg-gray-50 rounded-xl p-4">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">🎨 Diagram Pose</h3>
            <svg viewBox="0 0 1 1" className="w-full max-w-md mx-auto" preserveAspectRatio="xMidYMid meet">
              {/* Body lines */}
              <line
                x1={results.landmarks.shoulder.x}
                y1={results.landmarks.shoulder.y}
                x2={results.landmarks.hip.x}
                y2={results.landmarks.hip.y}
                stroke="#3b82f6"
                strokeWidth="0.008"
              />
              <line
                x1={results.landmarks.hip.x}
                y1={results.landmarks.hip.y}
                x2={results.landmarks.knee.x}
                y2={results.landmarks.knee.y}
                stroke="#3b82f6"
                strokeWidth="0.008"
              />
              <line
                x1={results.landmarks.knee.x}
                y1={results.landmarks.knee.y}
                x2={results.landmarks.ankle.x}
                y2={results.landmarks.ankle.y}
                stroke="#3b82f6"
                strokeWidth="0.008"
              />
              <line
                x1={results.landmarks.shoulder.x}
                y1={results.landmarks.shoulder.y}
                x2={results.landmarks.elbow.x}
                y2={results.landmarks.elbow.y}
                stroke="#3b82f6"
                strokeWidth="0.008"
              />
              <line
                x1={results.landmarks.elbow.x}
                y1={results.landmarks.elbow.y}
                x2={results.landmarks.wrist.x}
                y2={results.landmarks.wrist.y}
                stroke="#3b82f6"
                strokeWidth="0.008"
              />

              {/* Joint points */}
              {Object.entries(results.landmarks).map(([key, point]) => (
                <circle
                  key={key}
                  cx={point.x}
                  cy={point.y}
                  r="0.015"
                  fill="#1d4ed8"
                  stroke="white"
                  strokeWidth="0.004"
                />
              ))}

              {/* Angle labels */}
              <text
                x={results.landmarks.knee.x + 0.03}
                y={results.landmarks.knee.y - 0.02}
                fontSize="0.04"
                fill="#1d4ed8"
                fontWeight="bold"
              >
                {results.angles.knee.toFixed(1)}°
              </text>
              <text
                x={results.landmarks.hip.x - 0.08}
                y={results.landmarks.hip.y}
                fontSize="0.04"
                fill="#1d4ed8"
                fontWeight="bold"
              >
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
                      rec.status === 'needs_adjustment' || rec.status === 'pain_adjustment'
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
