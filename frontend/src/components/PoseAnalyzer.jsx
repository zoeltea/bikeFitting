import { useState, useRef, useEffect, useCallback } from 'react';
import { compareAngleWithTarget } from '../utils/angleCalculations';
import { BIKE_CATEGORIES, PURPOSE_TYPES } from '../utils/constants';

const DEFAULT_RANGES = {
  shoulder: { optimal: { min: 65, max: 80 } },
  arm: { optimal: { min: 150, max: 170 } },
  hip: { optimal: { min: 85, max: 95 } },
  knee: { optimal: { min: 145, max: 150 } },
  ankle: { optimal: { min: 95, max: 125 } },
  torso: { optimal: { min: 40, max: 55 } },
};

const getAngleRanges = (category, purpose) => {
  const cat = BIKE_CATEGORIES[category];
  const pur = PURPOSE_TYPES[purpose];

  if (!cat && !pur) return DEFAULT_RANGES;

  const base = cat?.angles || DEFAULT_RANGES;
  const adjust = pur?.angleAdjust || {};

  const ranges = {};
  Object.keys(DEFAULT_RANGES).forEach((key) => {
    const b = base[key] || DEFAULT_RANGES[key].optimal;
    const adj = adjust[key] || 0;
    ranges[key] = {
      optimal: {
        min: b.min + adj,
        max: b.max + adj,
      },
    };
  });

  return ranges;
};

const ANGLE_CONFIG = [
  { key: 'shoulder', label: 'Shoulder', icon: '💪', desc: 'Elbow → Shoulder → Hip' },
  { key: 'arm', label: 'Arm', icon: '🦾', desc: 'Shoulder → Elbow → Wrist' },
  { key: 'hip', label: 'Hip', icon: '🦴', desc: 'Shoulder → Hip → Knee' },
  { key: 'knee', label: 'Knee', icon: '🦵', desc: 'Hip → Knee → Ankle' },
  { key: 'ankle', label: 'Ankle', icon: '🦶', desc: 'Knee → Ankle → Toes' },
];

const EDITABLE_POINTS = [
  { name: 'shoulder', label: 'Shoulder' },
  { name: 'elbow', label: 'Elbow' },
  { name: 'wrist', label: 'Wrist' },
  { name: 'hip', label: 'Hip' },
  { name: 'knee', label: 'Knee' },
  { name: 'ankle', label: 'Ankle' },
  { name: 'toes', label: 'Toes' },
];

const CONNECTIONS = [
  ['shoulder', 'elbow'],
  ['elbow', 'wrist'],
  ['shoulder', 'hip'],
  ['hip', 'knee'],
  ['knee', 'ankle'],
  ['ankle', 'toes'],
];

const POINT_COLORS = {
  shoulder: '#3b82f6',
  elbow: '#8b5cf6',
  wrist: '#6366f1',
  hip: '#ef4444',
  knee: '#22c55e',
  ankle: '#f59e0b',
  toes: '#ec4899',
};

export default function PoseAnalyzer({ mediaData, riderData, onAnalysisComplete }) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [angleRanges, setAngleRanges] = useState(DEFAULT_RANGES);

  const poseLandmarkerRef = useRef(null);
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const originalLandmarksRef = useRef(null);
  const editedLandmarksRef = useRef(null);
  const dragPointRef = useRef(null);
  const canvasSizeRef = useRef({ width: 0, height: 0 });
  const imgSizeRef = useRef({ width: 1, height: 1 });
  const listenersAttachedRef = useRef(false);

  useEffect(() => {
    setAngleRanges(getAngleRanges(riderData.category, riderData.purpose));
  }, [riderData.category, riderData.purpose]);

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
      baseOptions: { modelAssetPath: modelUrls[modelComplexity], delegate: 'GPU' },
      runningMode: 'IMAGE',
      numPoses: 1,
      minPoseDetectionConfidence: detectionConfidence,
      minPosePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });
    return poseLandmarkerRef.current;
  };

  const detectSide = (landmarks) => {
    const leftVis = (landmarks[23]?.visibility || 0) + (landmarks[25]?.visibility || 0) + (landmarks[27]?.visibility || 0);
    const rightVis = (landmarks[24]?.visibility || 0) + (landmarks[26]?.visibility || 0) + (landmarks[28]?.visibility || 0);
    return leftVis >= rightVis ? 'left' : 'right';
  };

  const calculateAngle = (p1, p2, p3) => {
    const dx1 = p1.x - p2.x;
    const dy1 = p1.y - p2.y;
    const dx2 = p3.x - p2.x;
    const dy2 = p3.y - p2.y;
    const dot = dx1 * dx2 + dy1 * dy2;
    const mag1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
    const mag2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
    if (mag1 === 0 || mag2 === 0) return null;
    const cosAngle = Math.max(-1, Math.min(1, dot / (mag1 * mag2)));
    return Math.round(Math.acos(cosAngle) * (180 / Math.PI) * 100) / 100;
  };

  const calculateTorsoAngle = (shoulder, hip) => {
    if (!shoulder || !hip) return null;
    const dx = shoulder.x - hip.x;
    const dy = shoulder.y - hip.y;
    return Math.round(Math.abs(Math.atan2(dx, dy) * (180 / Math.PI)) * 100) / 100;
  };

  const scalePoint = (p) => p ? { x: p.x * imgSizeRef.current.width, y: p.y * imgSizeRef.current.height } : null;

  const calculateAngles = (lm) => {
    const hc = lm.wrist ? { x: lm.wrist.x, y: lm.wrist.y + 0.02 } : null;
    const sS = scalePoint(lm.shoulder);
    const sE = scalePoint(lm.elbow);
    const sW = scalePoint(lm.wrist);
    const sH = scalePoint(lm.hip);
    const sK = scalePoint(lm.knee);
    const sA = scalePoint(lm.ankle);
    const sT = scalePoint(lm.toes);
    const sHC = scalePoint(hc);
    return {
      shoulder: calculateAngle(sE, sS, sH),
      arm: calculateAngle(sS, sE, sW),
      hip: calculateAngle(sS, sH, sK),
      knee: calculateAngle(sH, sK, sA),
      ankle: calculateAngle(sK, sA, sT),
      torso: calculateTorsoAngle(sS, sH),
    };
  };

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    const lm = editedLandmarksRef.current;
    if (!canvas || !img || !lm) return;

    const ctx = canvas.getContext('2d');
    const { width: cw, height: ch } = canvasSizeRef.current;
    if (cw === 0 || ch === 0) return;

    canvas.width = cw;
    canvas.height = ch;
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, 0, 0, cw, ch);

    const toX = (x) => x * cw;
    const toY = (y) => y * ch;

    // Draw skeleton lines
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 2;
    CONNECTIONS.forEach(([a, b]) => {
      if (lm[a] && lm[b]) {
        ctx.beginPath();
        ctx.moveTo(toX(lm[a].x), toY(lm[a].y));
        ctx.lineTo(toX(lm[b].x), toY(lm[b].y));
        ctx.stroke();
      }
    });
    ctx.shadowBlur = 0;

    // Draw angle labels on canvas
    const angles = calculateAngles(lm);
    const drawLabel = (x, y, text, color) => {
      ctx.font = 'bold 13px Inter, sans-serif';
      const m = ctx.measureText(text);
      const pad = 4;
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.roundRect(x - m.width / 2 - pad, y - 8 - pad, m.width + pad * 2, 16 + pad * 2, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y);
    };

    const s = lm.shoulder, e = lm.elbow, h = lm.hip, k = lm.knee, a = lm.ankle;
    if (s && angles.shoulder != null) drawLabel(toX(s.x) - 45, toY(s.y), angles.shoulder.toFixed(1) + '°', '#3b82f6');
    if (e && angles.arm != null) drawLabel(toX(e.x) - 45, toY(e.y), angles.arm.toFixed(1) + '°', '#8b5cf6');
    if (h && angles.hip != null) drawLabel(toX(h.x) + 50, toY(h.y), angles.hip.toFixed(1) + '°', '#ef4444');
    if (k && angles.knee != null) drawLabel(toX(k.x) + 50, toY(k.y), angles.knee.toFixed(1) + '°', '#22c55e');
    if (a && angles.ankle != null) drawLabel(toX(a.x) + 50, toY(a.y), angles.ankle.toFixed(1) + '°', '#f59e0b');

    // Draw landmark points
    const radius = editMode ? 10 : 7;
    EDITABLE_POINTS.forEach(({ name }) => {
      const p = lm[name];
      if (!p) return;
      const px = toX(p.x);
      const py = toY(p.y);

      ctx.beginPath();
      ctx.arc(px, py, radius, 0, 2 * Math.PI);
      ctx.fillStyle = POINT_COLORS[name] || '#3b82f6';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (editMode) {
        ctx.beginPath();
        ctx.arc(px, py, radius + 4, 0, 2 * Math.PI);
        ctx.strokeStyle = POINT_COLORS[name] || '#3b82f6';
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.4;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    });

    // Edit mode indicator on canvas
    if (editMode) {
      ctx.font = 'bold 14px Inter, sans-serif';
      ctx.fillStyle = '#22c55e';
      ctx.globalAlpha = 0.9;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('✏️ Edit Mode ON — Geser titik untuk koreksi', 12, 12);
      ctx.globalAlpha = 1;
    }
  }, [editMode]);

  // Attach canvas drag events — only once after canvas exists
  useEffect(() => {
    if (!results) return;
    const canvas = canvasRef.current;
    if (!canvas || listenersAttachedRef.current) return;

    listenersAttachedRef.current = true;

    const getCoords = (e) => {
      const rect = canvas.getBoundingClientRect();
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: (cx - rect.left) / rect.width,
        y: (cy - rect.top) / rect.height,
      };
    };

    const findPoint = (px, py) => {
      const lm = editedLandmarksRef.current;
      if (!lm) return null;
      let best = null;
      let bestDist = Infinity;
      EDITABLE_POINTS.forEach(({ name }) => {
        const p = lm[name];
        if (!p) return;
        const d = Math.sqrt((p.x - px) ** 2 + (p.y - py) ** 2);
        if (d < 0.04 && d < bestDist) {
          bestDist = d;
          best = name;
        }
      });
      return best;
    };

    const onDown = (e) => {
      if (!editMode) return;
      e.preventDefault();
      const { x, y } = getCoords(e);
      const hit = findPoint(x, y);
      if (hit) {
        dragPointRef.current = hit;
        canvas.style.cursor = 'grabbing';
      }
    };

    const onMove = (e) => {
      if (!editMode) return;
      const { x, y } = getCoords(e);
      if (dragPointRef.current) {
        e.preventDefault();
        const lm = editedLandmarksRef.current;
        if (lm && lm[dragPointRef.current]) {
          lm[dragPointRef.current].x = Math.max(0, Math.min(1, x));
          lm[dragPointRef.current].y = Math.max(0, Math.min(1, y));
          drawCanvas();
        }
      } else {
        const hit = findPoint(x, y);
        canvas.style.cursor = hit ? 'grab' : 'default';
      }
    };

    const onUp = () => {
      if (dragPointRef.current) {
        dragPointRef.current = null;
        setHasChanges(true);
        canvas.style.cursor = 'default';
      }
    };

    canvas.addEventListener('mousedown', onDown);
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mouseup', onUp);
    canvas.addEventListener('mouseleave', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: false });
    canvas.addEventListener('touchmove', onMove, { passive: false });
    canvas.addEventListener('touchend', onUp);

    return () => {
      canvas.removeEventListener('mousedown', onDown);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseup', onUp);
      canvas.removeEventListener('mouseleave', onUp);
      canvas.removeEventListener('touchstart', onDown);
      canvas.removeEventListener('touchmove', onMove);
      canvas.removeEventListener('touchend', onUp);
      listenersAttachedRef.current = false;
    };
  }, [results, editMode, drawCanvas]);

  // Resize canvas when results change
  useEffect(() => {
    if (!results) return;
    const resize = () => {
      const container = containerRef.current;
      const img = imageRef.current;
      if (!container || !img) return;
      const maxW = container.clientWidth;
      const ratio = img.naturalHeight / img.naturalWidth;
      const w = Math.min(maxW, 800);
      const h = w * ratio;
      canvasSizeRef.current = { width: w, height: h };
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';
      }
      drawCanvas();
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [results, drawCanvas]);

  const processPoseData = (rawLandmarks) => {
    const side = detectSide(rawLandmarks);
    const idx = {
      shoulder: side === 'left' ? 11 : 12,
      elbow: side === 'left' ? 13 : 14,
      wrist: side === 'left' ? 15 : 16,
      hip: side === 'left' ? 23 : 24,
      knee: side === 'left' ? 25 : 26,
      ankle: side === 'left' ? 27 : 28,
      toes: side === 'left' ? 31 : 32,
    };
    const lm = {};
    EDITABLE_POINTS.forEach(({ name }) => {
      const raw = rawLandmarks[idx[name]];
      lm[name] = { x: raw.x, y: raw.y };
    });
    return { landmarks: lm, side };
  };

  const analyzePose = async () => {
    if (!mediaData?.file) {
      setError('Tidak ada file media yang dipilih.');
      return;
    }
    setIsAnalyzing(true);
    setProgress(0);
    setError(null);
    setHasChanges(false);
    setEditMode(false);
    listenersAttachedRef.current = false;

    try {
      setProgress(10);
      await initMediaPipe();
      setProgress(30);

      const img = new Image();
      const objectUrl = URL.createObjectURL(mediaData.file);
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('Gagal memuat gambar.'));
        img.src = objectUrl;
      });
      imageRef.current = img;
      imgSizeRef.current = { width: img.naturalWidth, height: img.naturalHeight };
      setProgress(50);

      const mpResults = poseLandmarkerRef.current.detect(img);
      URL.revokeObjectURL(objectUrl);
      setProgress(70);

      if (!mpResults.landmarks || mpResults.landmarks.length === 0) {
        throw new Error('Tidak terdeteksi pose. Pastikan gambar menampilkan seluruh tubuh dari samping.');
      }

      const { landmarks, side } = processPoseData(mpResults.landmarks[0]);
      originalLandmarksRef.current = JSON.parse(JSON.stringify(landmarks));
      editedLandmarksRef.current = JSON.parse(JSON.stringify(landmarks));
      setProgress(100);

      const angles = calculateAngles(landmarks);
      const comparisons = {};
      Object.entries(angleRanges).forEach(([key, range]) => {
        if (angles[key] != null) {
          comparisons[key] = compareAngleWithTarget(angles[key], range.optimal);
        }
      });

      const analysisResults = {
        angles,
        landmarks,
        detectedSide: side,
        comparisons,
        recommendations: generateAngleRecommendations(angles, riderData),
        timestamp: new Date().toISOString(),
        originalImageUrl: URL.createObjectURL(mediaData.file),
        analyzedImageUrl: canvasRef.current ? canvasRef.current.toDataURL('image/jpeg', 0.9) : null,
      };

      setResults(analysisResults);
      onAnalysisComplete(analysisResults);
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err.message || 'Gagal menganalisis pose.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const applyChanges = () => {
    if (!editedLandmarksRef.current) return;
    const lm = editedLandmarksRef.current;
    const angles = calculateAngles(lm);
    const comparisons = {};
    Object.entries(angleRanges).forEach(([key, range]) => {
      if (angles[key] != null) {
        comparisons[key] = compareAngleWithTarget(angles[key], range.optimal);
      }
    });
    const updated = {
      ...results,
      angles,
      landmarks: { ...lm },
      comparisons,
      recommendations: generateAngleRecommendations(angles, riderData),
      analyzedImageUrl: canvasRef.current ? canvasRef.current.toDataURL('image/jpeg', 0.9) : results.analyzedImageUrl,
    };
    setResults(updated);
    setHasChanges(false);
    originalLandmarksRef.current = JSON.parse(JSON.stringify(lm));
    onAnalysisComplete(updated);
  };

  const resetChanges = () => {
    if (!originalLandmarksRef.current) return;
    editedLandmarksRef.current = JSON.parse(JSON.stringify(originalLandmarksRef.current));
    setHasChanges(false);
    drawCanvas();
    const angles = calculateAngles(editedLandmarksRef.current);
    const comparisons = {};
    Object.entries(angleRanges).forEach(([key, range]) => {
      if (angles[key] != null) {
        comparisons[key] = compareAngleWithTarget(angles[key], range.optimal);
      }
    });
    const updated = {
      ...results,
      angles,
      landmarks: { ...editedLandmarksRef.current },
      comparisons,
      recommendations: generateAngleRecommendations(angles, riderData),
    };
    setResults(updated);
    onAnalysisComplete(updated);
  };

  const toggleEditMode = () => {
    const next = !editMode;
    setEditMode(next);
    if (!next) {
      setHasChanges(false);
      editedLandmarksRef.current = JSON.parse(JSON.stringify(originalLandmarksRef.current));
    }
    setTimeout(() => drawCanvas(), 0);
  };

  const generateAngleRecommendations = (angles, riderData) => {
    const recs = [];
    const painAreas = riderData?.painAreas || [];
    const ranges = angleRanges;

    const kneeRange = ranges.knee.optimal;
    if (angles.knee < kneeRange.min) {
      recs.push({ area: 'Knee', current: angles.knee.toFixed(1), target: `${kneeRange.min}-${kneeRange.max}°`, status: 'needs_adjustment', message: 'Sudut lutut terlalu rendah. Naikkan saddle 2-3mm.', action: 'Naikkan Saddle' });
    } else if (angles.knee > kneeRange.max) {
      recs.push({ area: 'Knee', current: angles.knee.toFixed(1), target: `${kneeRange.min}-${kneeRange.max}°`, status: 'needs_adjustment', message: 'Sudut lutut terlalu tinggi. Turunkan saddle 2-3mm.', action: 'Turunkan Saddle' });
    }

    const hipRange = ranges.hip.optimal;
    if (angles.hip < hipRange.min) {
      recs.push({ area: 'Hip', current: angles.hip.toFixed(1), target: `${hipRange.min}-${hipRange.max}°`, status: 'needs_adjustment', message: 'Sudut pinggul terlalu sempit. Pendekkan reach atau naikkan handlebar.', action: 'Pendekkan Reach' });
    } else if (angles.hip > hipRange.max) {
      recs.push({ area: 'Hip', current: angles.hip.toFixed(1), target: `${hipRange.min}-${hipRange.max}°`, status: 'needs_adjustment', message: 'Sudut pinggul terlalu lebar. Panjangkan reach atau turunkan handlebar.', action: 'Panjangkan Reach' });
    }

    if (angles.ankle != null) {
      const ankleRange = ranges.ankle.optimal;
      if (angles.ankle < ankleRange.min) {
        recs.push({ area: 'Ankle', current: angles.ankle.toFixed(1), target: `${ankleRange.min}-${ankleRange.max}°`, status: 'needs_adjustment', message: 'Sudut ankle terlalu kecil. Cobalah posisi cleat yang lebih ke depan.', action: 'Adjust Cleat' });
      } else if (angles.ankle > ankleRange.max) {
        recs.push({ area: 'Ankle', current: angles.ankle.toFixed(1), target: `${ankleRange.min}-${ankleRange.max}°`, status: 'needs_adjustment', message: 'Sudut ankle terlalu besar. Cobalah posisi cleat yang lebih ke belakang.', action: 'Adjust Cleat' });
      }
    }

    const shoulderRange = ranges.shoulder.optimal;
    if (angles.shoulder < shoulderRange.min) {
      recs.push({ area: 'Shoulder', current: angles.shoulder.toFixed(1), target: `${shoulderRange.min}-${shoulderRange.max}°`, status: 'needs_adjustment', message: 'Sudut bahu terlalu rendah. Naikkan handlebar atau pendekkan stem.', action: 'Naikkan Handlebar' });
    } else if (angles.shoulder > shoulderRange.max) {
      recs.push({ area: 'Shoulder', current: angles.shoulder.toFixed(1), target: `${shoulderRange.min}-${shoulderRange.max}°`, status: 'needs_adjustment', message: 'Sudut bahu terlalu tinggi. Turunkan handlebar atau panjangkan stem.', action: 'Turunkan Handlebar' });
    }

    if (painAreas.includes('knee_front')) {
      recs.push({ area: 'Knee Pain', current: angles.knee.toFixed(1), target: `${kneeRange.min}-${kneeRange.max}°`, status: 'pain_adjustment', message: 'Untuk sakit lutut depan, kurangi resistensi dan pastikan saddle height tepat.', action: 'Kurangi Resistensi' });
    }
    if (painAreas.includes('lower_back')) {
      recs.push({ area: 'Lower Back Pain', current: angles.hip.toFixed(1), target: `>${hipRange.min}°`, status: 'pain_adjustment', message: 'Sakit punggung bawah bisa dikurangi dengan menaikkan handlebar.', action: 'Naikkan Handlebar' });
    }

    return recs;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-3xl">🔬</span> Analisis Pose
      </h2>

      {!results && !isAnalyzing && (
        <div className="text-center py-8">
          <p className="text-gray-600 mb-4">
            Klik tombol di bawah untuk menganalisis pose dari {mediaData?.type === 'video' ? 'video' : 'gambar'}
          </p>
          <button onClick={analyzePose} className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition">
            Mulai Analisis
          </button>
        </div>
      )}

      {isAnalyzing && (
        <div className="py-8">
          <div className="text-center mb-4">
            <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-700 font-medium">Menganalisis pose...</p>
            <p className="text-sm text-gray-500">Mendeteksi landmark tubuh dan menghitung sudut</p>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div className="bg-blue-600 h-3 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
          </div>
          <p className="text-center text-sm text-gray-500 mt-2">{progress}%</p>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700">{error}</p>
          <button onClick={analyzePose} className="mt-2 text-red-600 underline text-sm">Coba Lagi</button>
        </div>
      )}

      {results && (
        <div className="space-y-6">
          {/* Top controls bar */}
          <div className="flex items-center gap-3 flex-wrap">
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
              Sisi: {results.detectedSide === 'left' ? 'Kiri' : 'Kanan'}
            </span>
            {riderData.category && (
              <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                {BIKE_CATEGORIES[riderData.category]?.icon} {BIKE_CATEGORIES[riderData.category]?.name}
              </span>
            )}
            {riderData.purpose && (
              <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
                {PURPOSE_TYPES[riderData.purpose]?.icon} {PURPOSE_TYPES[riderData.purpose]?.name}
              </span>
            )}

            <button
              onClick={toggleEditMode}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${
                editMode
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
              }`}
            >
              {editMode ? '✏️ Edit Mode ON' : '✏️ Edit Mode'}
            </button>

            {hasChanges && (
              <>
                <button onClick={applyChanges} className="px-4 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-semibold transition">
                  ✓ Apply
                </button>
                <button onClick={resetChanges} className="px-4 py-1.5 bg-gray-400 hover:bg-gray-500 text-white rounded-lg text-sm font-semibold transition">
                  ✕ Reset
                </button>
              </>
            )}
          </div>

          {/* Canvas with image + skeleton */}
          <div ref={containerRef} className="bg-gray-900 rounded-xl overflow-hidden">
            <canvas ref={canvasRef} className="block mx-auto" />
          </div>

          {/* Angle results grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {ANGLE_CONFIG.map(({ key, label, icon, desc }) => {
              const angle = results.angles[key];
              if (angle == null) return null;
              const range = angleRanges[key];
              const isOptimal = angle >= range.optimal.min && angle <= range.optimal.max;
              return (
                <div key={key} className={`p-3 rounded-xl ${isOptimal ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-gray-700 text-sm">{icon} {label}</span>
                    <span className="text-sm">{isOptimal ? '✅' : '⚠️'}</span>
                  </div>
                  <div className="text-xl font-bold text-gray-800">{angle.toFixed(1)}°</div>
                  <div className="text-xs text-gray-500">{desc}</div>
                  <div className="text-xs text-gray-600">Target: {range.optimal.min}-{range.optimal.max}°</div>
                </div>
              );
            })}
          </div>

          {/* Recommendations */}
          {results.recommendations.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-4">🎯 Rekomendasi</h3>
              <div className="space-y-3">
                {results.recommendations.map((rec, index) => (
                  <div key={index} className={`p-4 rounded-lg border ${rec.status === 'needs_adjustment' || rec.status === 'pain_adjustment' ? 'bg-yellow-50 border-yellow-200' : 'bg-green-50 border-green-200'}`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-semibold text-gray-800">{rec.area}</span>
                        <span className="ml-2 text-sm text-gray-500">({rec.current}° → Target: {rec.target})</span>
                      </div>
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">{rec.action}</span>
                    </div>
                    <p className="mt-2 text-sm text-gray-600">{rec.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="text-center pt-4">
            <button onClick={analyzePose} className="px-6 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition">
              Analisis Ulang
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
