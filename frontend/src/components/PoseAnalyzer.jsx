import { useState, useRef, useEffect, useCallback } from 'react';
import { compareAngleWithTarget, KNEE_ANGLE_MODES, getKneeAngleTarget, evaluateKneeAngle } from '../utils/angleCalculations';
import { BIKE_CATEGORIES, PURPOSE_TYPES, PEDAL_POSITIONS } from '../utils/constants';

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
  const [kneeMode, setKneeMode] = useState('static'); // 'static' | 'dynamic'

  // Video-specific state
  const [videoFrames, setVideoFrames] = useState([]);
  const [selectedFrameIndex, setSelectedFrameIndex] = useState(0);
  const [isVideoMode, setIsVideoMode] = useState(false);
  const [videoFrameAnalysis, setVideoFrameAnalysis] = useState([]);
  const [videoAnalysisProgress, setVideoAnalysisProgress] = useState({ current: 0, total: 0 });
  const [videoStatus, setVideoStatus] = useState('');

  const poseLandmarkerRef = useRef(null);
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const originalLandmarksRef = useRef(null);
  const editedLandmarksRef = useRef(null);
  const dragPointRef = useRef(null);
  const canvasSizeRef = useRef({ width: 0, height: 0 });
  const imgSizeRef = useRef({ width: 1, height: 1 });

  // Dual-photo refs (BDC + TDC)
  const [isDualMode, setIsDualMode] = useState(false);
  const bdcCanvasRef = useRef(null);
  const tdcCanvasRef = useRef(null);
  const bdcContainerRef = useRef(null);
  const tdcContainerRef = useRef(null);
  const dualImageRefs = useRef({ bdc: null, tdc: null });
  const dualLandmarksRefs = useRef({ bdc: null, tdc: null });

  useEffect(() => {
    setAngleRanges(getAngleRanges(riderData.category, riderData.purpose));
  }, [riderData.category, riderData.purpose]);

  const initMediaPipe = async (modelComplexity = 'full', detectionConfidence = 0.5, runningMode = 'IMAGE') => {
    // Re-initialize if mode changed
    if (poseLandmarkerRef.current && poseLandmarkerRef.current.runningMode !== runningMode) {
      poseLandmarkerRef.current.close();
      poseLandmarkerRef.current = null;
    }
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
      runningMode,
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

  // Calculate confidence score from pose landmarks (higher = better detection)
  const calculatePoseConfidence = (landmarks) => {
    if (!landmarks || landmarks.length < 33) return 0;
    const keyIndices = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
    let totalVisibility = 0;
    let count = 0;
    keyIndices.forEach((i) => {
      if (landmarks[i]) {
        totalVisibility += landmarks[i].visibility || 0;
        count++;
      }
    });
    return count > 0 ? totalVisibility / count : 0;
  };

  // Extract frames from video at regular intervals
  const extractVideoFrames = async (videoUrl, numFrames = 8) => {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';

      let settled = false;
      const timeout = setTimeout(() => {
        if (!settled) {
          settled = true;
          video.src = '';
          reject(new Error('Timeout: Video tidak dapat dimuat. Pastikan file video valid.'));
        }
      }, 30000);

      const cleanup = () => {
        clearTimeout(timeout);
        video.removeAttribute('src');
        video.load();
      };

      // Method for videos with known duration (uploaded files)
      const extractBySeeking = async (duration, width, height) => {
        const interval = duration / (numFrames + 1);
        const frames = [];
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = width;
        tempCanvas.height = height;
        const ctx = tempCanvas.getContext('2d');

        try {
          await video.play();
          await new Promise((r) => setTimeout(r, 300));
          video.pause();
        } catch (e) { /* ok */ }

        for (let i = 1; i <= numFrames; i++) {
          const time = interval * i;
          video.currentTime = time;

          await new Promise((res, rej) => {
            const seekTimeout = setTimeout(() => rej(new Error(`Timeout seeking ke ${time}s`)), 5000);
            const onSeeked = () => {
              clearTimeout(seekTimeout);
              video.onseeked = null;
              res();
            };
            video.onseeked = onSeeked;
            if (Math.abs(video.currentTime - time) < 0.1) {
              clearTimeout(seekTimeout);
              video.onseeked = null;
              res();
            }
          });

          ctx.drawImage(video, 0, 0, width, height);
          frames.push({
            index: i - 1,
            time: Math.round(time * 1000) / 1000,
            imageData: tempCanvas.toDataURL('image/jpeg', 0.85),
            width,
            height,
          });
        }

        return frames;
      };

      // Method for recorded blobs (duration = Infinity)
      // Play video and extract frames at regular intervals using polling
      const extractByPlaying = (width, height) => {
        return new Promise((res, rej) => {
          const frames = [];
          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = width;
          tempCanvas.height = height;
          const ctx = tempCanvas.getContext('2d');
          const intervalMs = 800; // capture frame every 800ms
          let nextCapture = 0;
          let frameIdx = 0;
          let ended = false;

          const capture = () => {
            ctx.drawImage(video, 0, 0, width, height);
            frames.push({
              index: frameIdx,
              time: Math.round(video.currentTime * 1000) / 1000,
              imageData: tempCanvas.toDataURL('image/jpeg', 0.85),
              width,
              height,
            });
            frameIdx++;
          };

          const check = () => {
            if (ended || frameIdx >= numFrames) {
              video.onended = null;
              video.pause();
              clearInterval(pollId);
              if (frames.length === 0) {
                rej(new Error('Tidak berhasil mengekstrak frame dari video.'));
              } else {
                res(frames);
              }
              return;
            }
            if (video.currentTime >= nextCapture) {
              capture();
              nextCapture += intervalMs / 1000;
            }
          };

          video.onended = () => {
            ended = true;
            // Capture one last frame at the end if we haven't reached numFrames
            if (frameIdx < numFrames && video.currentTime > 0) {
              capture();
            }
            video.onended = null;
            video.pause();
            clearInterval(pollId);
            if (frames.length === 0) {
              rej(new Error('Video terlalu pendek untuk dianalisis.'));
            } else {
              res(frames);
            }
          };

          const pollId = setInterval(check, 100);

          video.play().catch((e) => {
            clearInterval(pollId);
            rej(new Error('Tidak dapat memutar video: ' + e.message));
          });
        });
      };

      const onReady = async () => {
        if (settled) return;
        settled = true;

        try {
          const width = video.videoWidth;
          const height = video.videoHeight;
          if (!width || !height) {
            cleanup();
            reject(new Error('Resolusi video tidak terbaca.'));
            return;
          }

          const duration = video.duration;
          const isKnownDuration = duration && isFinite(duration) && duration > 0.1;

          let frames;
          if (isKnownDuration) {
            frames = await extractBySeeking(duration, width, height);
          } else {
            // Duration Infinity or NaN — play and capture frames
            frames = await extractByPlaying(width, height);
          }

          cleanup();
          resolve({
            frames,
            duration: isKnownDuration ? duration : frames[frames.length - 1]?.time || 0,
            width,
            height,
          });
        } catch (err) {
          cleanup();
          reject(err);
        }
      };

      // Use multiple events as fallback for blob URLs
      video.onloadeddata = onReady;
      video.oncanplay = onReady;

      // Fallback: polling check
      const pollId = setInterval(() => {
        if (settled) { clearInterval(pollId); return; }
        if (video.readyState >= 2 && video.videoWidth > 0) {
          clearInterval(pollId);
          onReady();
        }
      }, 500);

      video.onerror = () => {
        if (!settled) {
          settled = true;
          clearInterval(pollId);
          cleanup();
          reject(new Error('Gagal memuat video. Format mungkin tidak didukung.'));
        }
      };

      video.src = videoUrl;
    });
  };

  // Analyze a single video frame using MediaPipe IMAGE mode (more reliable for frame-by-frame)
  const analyzeVideoFrame = async (frameData) => {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('Gagal memuat frame.'));
      img.src = frameData.imageData;
    });

    const mpResults = poseLandmarkerRef.current.detect(img);
    const confidence = mpResults.landmarks && mpResults.landmarks.length > 0
      ? calculatePoseConfidence(mpResults.landmarks[0])
      : 0;

    return {
      frameIndex: frameData.index,
      time: frameData.time,
      confidence,
      hasPose: mpResults.landmarks && mpResults.landmarks.length > 0,
      rawLandmarks: mpResults.landmarks?.[0] || null,
      imageUrl: frameData.imageData,
      imgWidth: img.naturalWidth,
      imgHeight: img.naturalHeight,
    };
  };

  // Find best frame from analysis results
  const findBestFrame = (analysisResults) => {
    const valid = analysisResults.filter((r) => r.hasPose && r.confidence > 0.3);
    if (valid.length === 0) return null;
    return valid.reduce((best, curr) => (curr.confidence > best.confidence ? curr : best), valid[0]);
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
    return {
      shoulder: calculateAngle(sE, sS, sH),
      arm: calculateAngle(sS, sE, sW),
      hip: calculateAngle(sS, sH, sK),
      knee: calculateAngle(sH, sK, sA),
      ankle: calculateAngle(sK, sA, sT),
      torso: calculateTorsoAngle(sS, sH),
    };
  };

  // Draw image + skeleton on any canvas (used for dual-photo static display)
  const drawStaticCanvas = useCallback((canvas, img, lm, canvasWidth, canvasHeight) => {
    if (!canvas || !img || !lm) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);

    const toX = (x) => x * canvasWidth;
    const toY = (y) => y * canvasHeight;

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

    const angles = calculateAngles(lm);
    const drawLabel = (x, y, text, color) => {
      ctx.font = 'bold 12px Inter, sans-serif';
      const m = ctx.measureText(text);
      const pad = 3;
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.roundRect(x - m.width / 2 - pad, y - 7 - pad, m.width + pad * 2, 14 + pad * 2, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y);
    };

    const s = lm.shoulder, e = lm.elbow, h = lm.hip, k = lm.knee, a = lm.ankle;
    if (s && angles.shoulder != null) drawLabel(toX(s.x) - 40, toY(s.y), angles.shoulder.toFixed(1) + '°', '#3b82f6');
    if (e && angles.arm != null) drawLabel(toX(e.x) - 40, toY(e.y), angles.arm.toFixed(1) + '°', '#8b5cf6');
    if (h && angles.hip != null) drawLabel(toX(h.x) + 45, toY(h.y), angles.hip.toFixed(1) + '°', '#ef4444');
    if (k && angles.knee != null) drawLabel(toX(k.x) + 45, toY(k.y), angles.knee.toFixed(1) + '°', '#22c55e');
    if (a && angles.ankle != null) drawLabel(toX(a.x) + 45, toY(a.y), angles.ankle.toFixed(1) + '°', '#f59e0b');

    const radius = editMode ? 10 : 6;
    Object.values(lm).forEach((pt) => {
      if (!pt) return;
      ctx.beginPath();
      ctx.arc(toX(pt.x), toY(pt.y), radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fill();
      ctx.strokeStyle = '#1e40af';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (editMode) {
        ctx.beginPath();
        ctx.arc(toX(pt.x), toY(pt.y), radius + 4, 0, Math.PI * 2);
        ctx.strokeStyle = '#1e40af';
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.4;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    });

    if (editMode) {
      ctx.font = 'bold 13px Inter, sans-serif';
      ctx.fillStyle = '#22c55e';
      ctx.globalAlpha = 0.9;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('✏️ Edit Mode — Geser titik', 8, 8);
      ctx.globalAlpha = 1;
    }
  }, [editMode]);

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

  // Generic drag listener attachment for any canvas + landmarks ref
  const attachDragListeners = (canvas, getLandmarks, onDragUpdate, onDragEnd) => {
    if (!canvas) return () => {};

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
      const lm = getLandmarks();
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
        const lm = getLandmarks();
        if (lm && lm[dragPointRef.current]) {
          lm[dragPointRef.current].x = Math.max(0, Math.min(1, x));
          lm[dragPointRef.current].y = Math.max(0, Math.min(1, y));
          onDragUpdate();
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
        onDragEnd && onDragEnd();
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
    };
  };

  // Attach drag events to all active canvases
  useEffect(() => {
    if (!results) return;
    const cleanups = [];

    if (isDualMode) {
      // Dual mode: attach to BDC canvas
      const bdcCanvas = bdcCanvasRef.current;
      if (bdcCanvas) {
        cleanups.push(attachDragListeners(
          bdcCanvas,
          () => dualLandmarksRefs.current.bdc,
          () => {
            const bdcCanvas = bdcCanvasRef.current;
            const bdcImg = dualImageRefs.current.bdc;
            const bdcLm = dualLandmarksRefs.current.bdc;
            if (bdcCanvas && bdcImg && bdcLm) {
              const bdcCont = bdcContainerRef.current;
              const maxW = bdcCont ? bdcCont.clientWidth : 400;
              const ratio = bdcImg.naturalHeight / bdcImg.naturalWidth;
              const w = Math.min(maxW, 600);
              const h = w * ratio;
              drawStaticCanvas(bdcCanvas, bdcImg, bdcLm, w, h);
            }
          }
        ));
      }
      // Dual mode: attach to TDC canvas
      const tdcCanvas = tdcCanvasRef.current;
      if (tdcCanvas) {
        cleanups.push(attachDragListeners(
          tdcCanvas,
          () => dualLandmarksRefs.current.tdc,
          () => {
            const tdcCanvas = tdcCanvasRef.current;
            const tdcImg = dualImageRefs.current.tdc;
            const tdcLm = dualLandmarksRefs.current.tdc;
            if (tdcCanvas && tdcImg && tdcLm) {
              const tdcCont = tdcContainerRef.current;
              const maxW = tdcCont ? tdcCont.clientWidth : 400;
              const ratio = tdcImg.naturalHeight / tdcImg.naturalWidth;
              const w = Math.min(maxW, 600);
              const h = w * ratio;
              drawStaticCanvas(tdcCanvas, tdcImg, tdcLm, w, h);
            }
          }
        ));
      }
    } else {
      // Single/video mode: attach to main canvas
      const canvas = canvasRef.current;
      if (canvas) {
        cleanups.push(attachDragListeners(
          canvas,
          () => editedLandmarksRef.current,
          () => drawCanvas()
        ));
      }
    }

    return () => cleanups.forEach((fn) => fn());
  }, [results, editMode, isDualMode, drawCanvas, drawStaticCanvas]);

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

  // Resize dual canvases when results change
  useEffect(() => {
    if (!results || !isDualMode) return;
    const resizeDual = () => {
      const bdcCanvas = bdcCanvasRef.current;
      const tdcCanvas = tdcCanvasRef.current;
      const bdcCont = bdcContainerRef.current;
      const tdcCont = tdcContainerRef.current;
      const bdcImg = dualImageRefs.current.bdc;
      const tdcImg = dualImageRefs.current.tdc;
      const bdcLm = dualLandmarksRefs.current.bdc;
      const tdcLm = dualLandmarksRefs.current.tdc;
      if (bdcCanvas && bdcCont && bdcImg && bdcLm) {
        const maxW = bdcCont.clientWidth;
        const ratio = bdcImg.naturalHeight / bdcImg.naturalWidth;
        const w = Math.min(maxW, 600);
        const h = w * ratio;
        drawStaticCanvas(bdcCanvas, bdcImg, bdcLm, w, h);
      }
      if (tdcCanvas && tdcCont && tdcImg && tdcLm) {
        const maxW = tdcCont.clientWidth;
        const ratio = tdcImg.naturalHeight / tdcImg.naturalWidth;
        const w = Math.min(maxW, 600);
        const h = w * ratio;
        drawStaticCanvas(tdcCanvas, tdcImg, tdcLm, w, h);
      }
    };
    resizeDual();
    window.addEventListener('resize', resizeDual);
    return () => window.removeEventListener('resize', resizeDual);
  }, [results, isDualMode, drawStaticCanvas]);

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

  // Helper: analyze a single photo file and return angles + landmarks
  const analyzeSinglePhoto = async (file) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('Gagal memuat gambar.'));
      img.src = objectUrl;
    });

    // Store for canvas drawing (don't revoke yet)
    imageRef.current = img;
    imgSizeRef.current = { width: img.naturalWidth, height: img.naturalHeight };

    const mpResults = poseLandmarkerRef.current.detect(img);
    URL.revokeObjectURL(objectUrl);

    if (!mpResults.landmarks || mpResults.landmarks.length === 0) {
      throw new Error('Tidak terdeteksi pose. Pastikan gambar menampilkan seluruh tubuh dari samping.');
    }

    const { landmarks, side } = processPoseData(mpResults.landmarks[0]);
    originalLandmarksRef.current = JSON.parse(JSON.stringify(landmarks));
    editedLandmarksRef.current = JSON.parse(JSON.stringify(landmarks));

    const angles = calculateAngles(landmarks);
    return { angles, landmarks, detectedSide: side };
  };

  const analyzePose = async () => {
    // Check for media: new multi-position or legacy single
    const hasTdc = mediaData?.tdc?.file;
    const hasBdc = mediaData?.bdc?.file;
    const hasLegacy = mediaData?.file;
    const isVideo = mediaData?.type === 'video';

    if (!hasTdc && !hasBdc && !hasLegacy) {
      setError('Tidak ada file media yang dipilih.');
      return;
    }

    setIsAnalyzing(true);
    setProgress(0);
    setError(null);
    setHasChanges(false);
    setEditMode(false);
    setIsVideoMode(isVideo);

    try {
      setProgress(5);
      setVideoStatus('Memuat model MediaPipe...');
      await initMediaPipe('full', 0.5, 'IMAGE');
      setProgress(15);

      if (isVideo) {
        // === VIDEO ANALYSIS ===
        setIsDualMode(false);
        setVideoStatus('Mengekstrak frame dari video...');
        const objectUrl = URL.createObjectURL(mediaData.file);
        const { frames } = await extractVideoFrames(objectUrl, 10);
        URL.revokeObjectURL(objectUrl);

        setVideoFrames(frames);
        setProgress(30);
        setVideoAnalysisProgress({ current: 0, total: frames.length });
        setVideoStatus(`Menganalisis ${frames.length} frame...`);

        const analysisResults = [];
        for (let i = 0; i < frames.length; i++) {
          setVideoAnalysisProgress({ current: i + 1, total: frames.length });
          setVideoStatus(`Menganalisis frame ${i + 1}/${frames.length}...`);
          const result = await analyzeVideoFrame(frames[i]);
          analysisResults.push(result);
          setProgress(30 + Math.round(((i + 1) / frames.length) * 50));
        }

        setVideoFrameAnalysis(analysisResults);
        setVideoStatus('Mencari frame terbaik...');

        const bestFrame = findBestFrame(analysisResults);
        if (!bestFrame) {
          throw new Error('Tidak terdeteksi pose di semua frame.');
        }

        const bestIndex = analysisResults.findIndex((r) => r.frameIndex === bestFrame.frameIndex);
        setSelectedFrameIndex(bestIndex);
        setProgress(85);
        setVideoStatus(`Frame terbaik: #${bestFrame.frameIndex + 1}`);

        await processSelectedFrame(bestFrame, frames[bestIndex].imageData, frames[bestIndex].width, frames[bestIndex].height);

      } else if (hasTdc && hasBdc) {
        // === MULTI-PHOTO ANALYSIS (2 positions) ===
        setVideoStatus('Menganalisis 2 posisi pedal...');
        setIsDualMode(true);

        // Analyze BDC (knee angle)
        setProgress(20);
        setVideoStatus('Analisis BDC (6 o\'clock) — Knee Angle...');
        const bdcResult = await analyzeSinglePhoto(mediaData.bdc.file);
        // Save BDC image + landmarks before they get overwritten
        const bdcImg = imageRef.current;
        const bdcLm = editedLandmarksRef.current;

        // Analyze TDC (hip angle)
        setProgress(50);
        setVideoStatus('Analisis TDC (12 o\'clock) — Hip Angle...');
        const tdcResult = await analyzeSinglePhoto(mediaData.tdc.file);
        // Save TDC image + landmarks
        const tdcImg = imageRef.current;
        const tdcLm = editedLandmarksRef.current;

        // Store for dual display
        dualImageRefs.current = { bdc: bdcImg, tdc: tdcImg };
        dualLandmarksRefs.current = { bdc: bdcLm, tdc: tdcLm };

        // Combine results
        setProgress(80);
        setVideoStatus('Menggabungkan hasil...');

        const combinedAngles = {
          ...bdcResult.angles,
          ...tdcResult.angles,
          knee: bdcResult.angles.knee,
          hip: tdcResult.angles.hip,
        };

        const combinedComparisons = {};
        Object.entries(angleRanges).forEach(([key, range]) => {
          if (combinedAngles[key] != null) {
            combinedComparisons[key] = compareAngleWithTarget(combinedAngles[key], range.optimal);
          }
        });

        const combinedResults = {
          angles: combinedAngles,
          landmarks: bdcResult.landmarks,
          detectedSide: bdcResult.detectedSide,
          comparisons: combinedComparisons,
          recommendations: generateAngleRecommendations(combinedAngles, riderData),
          timestamp: new Date().toISOString(),
          pedalPositions: {
            bdc: { angles: bdcResult.angles, landmarks: bdcResult.landmarks },
            tdc: { angles: tdcResult.angles, landmarks: tdcResult.landmarks },
          },
          originalImageUrl: URL.createObjectURL(mediaData.bdc.file),
          analyzedImageUrl: null,
          positionNotes: 'Analisis 2 posisi: Knee@6 o\'clock (BDC) + Hip@12 o\'clock (TDC)',
          isDualMode: true,
        };

        setProgress(100);
        setResults(combinedResults);
        onAnalysisComplete(combinedResults);

        // Draw both canvases after render
        setTimeout(() => {
          const bdcCanvas = bdcCanvasRef.current;
          const tdcCanvas = tdcCanvasRef.current;
          if (bdcCanvas && bdcImg && bdcLm) {
            const bdcCont = bdcContainerRef.current;
            const maxW = bdcCont ? bdcCont.clientWidth : 400;
            const ratio = bdcImg.naturalHeight / bdcImg.naturalWidth;
            const w = Math.min(maxW, 600);
            const h = w * ratio;
            drawStaticCanvas(bdcCanvas, bdcImg, bdcLm, w, h);
          }
          if (tdcCanvas && tdcImg && tdcLm) {
            const tdcCont = tdcContainerRef.current;
            const maxW = tdcCont ? tdcCont.clientWidth : 400;
            const ratio = tdcImg.naturalHeight / tdcImg.naturalWidth;
            const w = Math.min(maxW, 600);
            const h = w * ratio;
            drawStaticCanvas(tdcCanvas, tdcImg, tdcLm, w, h);
          }
        }, 50);

      } else {
        // === SINGLE PHOTO ANALYSIS ===
        setIsDualMode(false);
        const singleFile = hasLegacy ? mediaData.file : (hasTdc ? mediaData.tdc.file : mediaData.bdc.file);
        const position = hasTdc ? 'tdc' : 'bdc';

        setProgress(20);
        setVideoStatus(`Analisis ${position === 'tdc' ? 'TDC (12 o\'clock)' : 'BDC (6 o\'clock)'}...`);

        const result = await analyzeSinglePhoto(singleFile);

        setProgress(100);
        const analysisResults = {
          ...result,
          recommendations: generateAngleRecommendations(result.angles, riderData),
          positionNotes: `Analisis 1 posisi: ${position === 'tdc' ? 'Hip angle@12 o\'clock' : 'Knee angle@6 o\'clock'}. Untuk hasil optimal, tambahkan foto posisi berlawanan.`,
        };

        setResults(analysisResults);
        onAnalysisComplete(analysisResults);
        setTimeout(() => drawCanvas(), 0);
      }
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err.message || 'Gagal menganalisis pose.');
    } finally {
      setIsAnalyzing(false);
      setVideoStatus('');
    }
  };

  // Process a selected video frame (same as image analysis but from extracted frame)
  const processSelectedFrame = async (frameResult, imageUrl, imgWidth, imgHeight) => {
    if (!frameResult || !frameResult.rawLandmarks) {
      throw new Error('Frame tidak memiliki data pose.');
    }

    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('Gagal memuat frame.'));
      img.src = imageUrl;
    });
    imageRef.current = img;
    imgSizeRef.current = { width: imgWidth, height: imgHeight };

    const { landmarks, side } = processPoseData(frameResult.rawLandmarks);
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
      originalImageUrl: imageUrl,
      analyzedImageUrl: null, // will be set after drawCanvas
      videoFrameIndex: frameResult.frameIndex,
      videoFrameTime: frameResult.time,
      videoFrameConfidence: frameResult.confidence,
    };

    setResults(analysisResults);

    // Draw canvas after render
    setTimeout(() => {
      drawCanvas();
      const analyzedUrl = canvasRef.current ? canvasRef.current.toDataURL('image/jpeg', 0.9) : null;
      if (analyzedUrl) {
        const updated = { ...analysisResults, analyzedImageUrl: analyzedUrl };
        setResults(updated);
        onAnalysisComplete(updated);
      } else {
        onAnalysisComplete(analysisResults);
      }
    }, 100);
  };

  // Switch to a different video frame
  const switchToFrame = async (index) => {
    if (!videoFrames[index] || !videoFrameAnalysis[index]) return;
    setSelectedFrameIndex(index);
    const frameAnalysis = videoFrameAnalysis[index];

    if (frameAnalysis.hasPose) {
      await processSelectedFrame(
        frameAnalysis,
        videoFrames[index].imageData,
        videoFrames[index].width,
        videoFrames[index].height
      );
    } else {
      setError(`Frame #${index + 1} tidak terdeteksi pose. Pilih frame lain.`);
    }
  };

  const applyChanges = () => {
    if (isDualMode) {
      // Dual mode: recalculate angles from both edited landmarks
      const bdcLm = dualLandmarksRefs.current.bdc;
      const tdcLm = dualLandmarksRefs.current.tdc;
      const bdcAngles = bdcLm ? calculateAngles(bdcLm) : {};
      const tdcAngles = tdcLm ? calculateAngles(tdcLm) : {};
      const combinedAngles = {
        ...bdcAngles,
        ...tdcAngles,
        knee: bdcAngles.knee,
        hip: tdcAngles.hip,
      };
      const comparisons = {};
      Object.entries(angleRanges).forEach(([key, range]) => {
        if (combinedAngles[key] != null) {
          comparisons[key] = compareAngleWithTarget(combinedAngles[key], range.optimal);
        }
      });
      const updated = {
        ...results,
        angles: combinedAngles,
        comparisons,
        recommendations: generateAngleRecommendations(combinedAngles, riderData),
        pedalPositions: {
          bdc: { angles: bdcAngles, landmarks: { ...bdcLm } },
          tdc: { angles: tdcAngles, landmarks: { ...tdcLm } },
        },
      };
      setResults(updated);
      setHasChanges(false);
      originalLandmarksRef.current = JSON.parse(JSON.stringify(editedLandmarksRef.current));
      onAnalysisComplete(updated);
    } else {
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
    }
  };

  const resetChanges = () => {
    if (isDualMode) {
      // Reset both dual landmarks to original
      if (results?.pedalPositions?.bdc?.landmarks) {
        dualLandmarksRefs.current.bdc = JSON.parse(JSON.stringify(results.pedalPositions.bdc.landmarks));
      }
      if (results?.pedalPositions?.tdc?.landmarks) {
        dualLandmarksRefs.current.tdc = JSON.parse(JSON.stringify(results.pedalPositions.tdc.landmarks));
      }
      // Redraw both canvases
      const bdcCanvas = bdcCanvasRef.current;
      const tdcCanvas = tdcCanvasRef.current;
      const bdcImg = dualImageRefs.current.bdc;
      const tdcImg = dualImageRefs.current.tdc;
      const bdcLm = dualLandmarksRefs.current.bdc;
      const tdcLm = dualLandmarksRefs.current.tdc;
      if (bdcCanvas && bdcImg && bdcLm) {
        const bdcCont = bdcContainerRef.current;
        const maxW = bdcCont ? bdcCont.clientWidth : 400;
        const ratio = bdcImg.naturalHeight / bdcImg.naturalWidth;
        const w = Math.min(maxW, 600);
        const h = w * ratio;
        drawStaticCanvas(bdcCanvas, bdcImg, bdcLm, w, h);
      }
      if (tdcCanvas && tdcImg && tdcLm) {
        const tdcCont = tdcContainerRef.current;
        const maxW = tdcCont ? tdcCont.clientWidth : 400;
        const ratio = tdcImg.naturalHeight / tdcImg.naturalWidth;
        const w = Math.min(maxW, 600);
        const h = w * ratio;
        drawStaticCanvas(tdcCanvas, tdcImg, tdcLm, w, h);
      }
      setHasChanges(false);
    } else {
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
    }
  };

  const toggleEditMode = () => {
    const next = !editMode;
    setEditMode(next);
    if (!next) {
      setHasChanges(false);
      if (isDualMode) {
        // Reset dual landmarks to original
        if (results?.pedalPositions?.bdc?.landmarks) {
          dualLandmarksRefs.current.bdc = JSON.parse(JSON.stringify(results.pedalPositions.bdc.landmarks));
        }
        if (results?.pedalPositions?.tdc?.landmarks) {
          dualLandmarksRefs.current.tdc = JSON.parse(JSON.stringify(results.pedalPositions.tdc.landmarks));
        }
      } else {
        editedLandmarksRef.current = JSON.parse(JSON.stringify(originalLandmarksRef.current));
      }
    }
    if (isDualMode) {
      setTimeout(() => {
        const bdcCanvas = bdcCanvasRef.current;
        const tdcCanvas = tdcCanvasRef.current;
        const bdcImg = dualImageRefs.current.bdc;
        const tdcImg = dualImageRefs.current.tdc;
        const bdcLm = dualLandmarksRefs.current.bdc;
        const tdcLm = dualLandmarksRefs.current.tdc;
        if (bdcCanvas && bdcImg && bdcLm) {
          const bdcCont = bdcContainerRef.current;
          const maxW = bdcCont ? bdcCont.clientWidth : 400;
          const ratio = bdcImg.naturalHeight / bdcImg.naturalWidth;
          const w = Math.min(maxW, 600);
          const h = w * ratio;
          drawStaticCanvas(bdcCanvas, bdcImg, bdcLm, w, h);
        }
        if (tdcCanvas && tdcImg && tdcLm) {
          const tdcCont = tdcContainerRef.current;
          const maxW = tdcCont ? tdcCont.clientWidth : 400;
          const ratio = tdcImg.naturalHeight / tdcImg.naturalWidth;
          const w = Math.min(maxW, 600);
          const h = w * ratio;
          drawStaticCanvas(tdcCanvas, tdcImg, tdcLm, w, h);
        }
      }, 0);
    } else {
      setTimeout(() => drawCanvas(), 0);
    }
  };

  const generateAngleRecommendations = (angles, riderData) => {
    const recs = [];
    const painAreas = riderData?.painAreas || [];
    const ranges = angleRanges;

    // Knee angle → saddle height adjustment
    // Biomechanics: ~1° knee angle change ≈ 2.5mm saddle height
    const KNEE_DEG_TO_SADDLE_MM = 2.5;
    const kneeRange = ranges.knee.optimal;
    if (angles.knee < kneeRange.min) {
      const diff = kneeRange.min - angles.knee;
      const mm = Math.round(diff * KNEE_DEG_TO_SADDLE_MM);
      recs.push({ area: 'Knee', current: angles.knee.toFixed(1), target: `${kneeRange.min}-${kneeRange.max}°`, status: 'needs_adjustment', message: `Sudut lutut terlalu rendah (${diff.toFixed(1)}°). Naikkan saddle ~${mm}mm.`, action: 'Naikkan Saddle', adjustmentMm: mm });
    } else if (angles.knee > kneeRange.max) {
      const diff = angles.knee - kneeRange.max;
      const mm = Math.round(diff * KNEE_DEG_TO_SADDLE_MM);
      recs.push({ area: 'Knee', current: angles.knee.toFixed(1), target: `${kneeRange.min}-${kneeRange.max}°`, status: 'needs_adjustment', message: `Sudut lutut terlalu tinggi (${diff.toFixed(1)}°). Turunkan saddle ~${mm}mm.`, action: 'Turunkan Saddle', adjustmentMm: -mm });
    }

    // Hip angle → reach/stem adjustment
    // Approximate: 1° hip angle change ≈ 3-4mm stem length or ~2-3mm spacer
    const HIP_DEG_TO_MM = 3.5;
    const hipRange = ranges.hip.optimal;
    if (angles.hip < hipRange.min) {
      const diff = hipRange.min - angles.hip;
      const mm = Math.round(diff * HIP_DEG_TO_MM);
      recs.push({ area: 'Hip', current: angles.hip.toFixed(1), target: `${hipRange.min}-${hipRange.max}°`, status: 'needs_adjustment', message: `Sudut pinggul terlalu sempit (${diff.toFixed(1)}°). Pendekkan stem ~${mm}mm atau naikkan handlebar.`, action: 'Pendekkan Reach' });
    } else if (angles.hip > hipRange.max) {
      const diff = angles.hip - hipRange.max;
      const mm = Math.round(diff * HIP_DEG_TO_MM);
      recs.push({ area: 'Hip', current: angles.hip.toFixed(1), target: `${hipRange.min}-${hipRange.max}°`, status: 'needs_adjustment', message: `Sudut pinggul terlalu lebar (${diff.toFixed(1)}°). Panjangkan stem ~${mm}mm atau turunkan handlebar.`, action: 'Panjangkan Reach' });
    }

    // Ankle angle → cleat position
    // Approximate: 1° ankle angle change ≈ 2-3mm cleat movement
    const ANKLE_DEG_TO_MM = 2.5;
    if (angles.ankle != null) {
      const ankleRange = ranges.ankle.optimal;
      if (angles.ankle < ankleRange.min) {
        const diff = ankleRange.min - angles.ankle;
        const mm = Math.round(diff * ANKLE_DEG_TO_MM);
        recs.push({ area: 'Ankle', current: angles.ankle.toFixed(1), target: `${ankleRange.min}-${ankleRange.max}°`, status: 'needs_adjustment', message: `Sudut ankle terlalu kecil (${diff.toFixed(1)}°). Geser cleat ~${mm}mm ke depan.`, action: 'Adjust Cleat' });
      } else if (angles.ankle > ankleRange.max) {
        const diff = angles.ankle - ankleRange.max;
        const mm = Math.round(diff * ANKLE_DEG_TO_MM);
        recs.push({ area: 'Ankle', current: angles.ankle.toFixed(1), target: `${ankleRange.min}-${ankleRange.max}°`, status: 'needs_adjustment', message: `Sudut ankle terlalu besar (${diff.toFixed(1)}°). Geser cleat ~${mm}mm ke belakang.`, action: 'Adjust Cleat' });
      }
    }

    // Shoulder angle → handlebar height/spacers
    // Approximate: 1° shoulder angle change ≈ 2-3mm spacer height
    const SHOULDER_DEG_TO_MM = 2.5;
    const shoulderRange = ranges.shoulder.optimal;
    if (angles.shoulder < shoulderRange.min) {
      const diff = shoulderRange.min - angles.shoulder;
      const mm = Math.round(diff * SHOULDER_DEG_TO_MM);
      recs.push({ area: 'Shoulder', current: angles.shoulder.toFixed(1), target: `${shoulderRange.min}-${shoulderRange.max}°`, status: 'needs_adjustment', message: `Sudut bahu terlalu rendah (${diff.toFixed(1)}°). Tambah spacer ~${mm}mm atau naikkan handlebar.`, action: 'Naikkan Handlebar' });
    } else if (angles.shoulder > shoulderRange.max) {
      const diff = angles.shoulder - shoulderRange.max;
      const mm = Math.round(diff * SHOULDER_DEG_TO_MM);
      recs.push({ area: 'Shoulder', current: angles.shoulder.toFixed(1), target: `${shoulderRange.min}-${shoulderRange.max}°`, status: 'needs_adjustment', message: `Sudut bahu terlalu tinggi (${diff.toFixed(1)}°). Hapus spacer ~${mm}mm atau turunkan handlebar.`, action: 'Turunkan Handlebar' });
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
          {mediaData?.type === 'video' && (
            <p className="text-sm text-blue-600 mb-4">
              📹 Video akan dianalisis frame-by-frame. Sistem akan memilih frame terbaik secara otomatis.
            </p>
          )}
          <button onClick={analyzePose} className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition">
            Mulai Analisis
          </button>
        </div>
      )}

      {isAnalyzing && (
        <div className="py-8">
          <div className="text-center mb-4">
            <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-700 font-medium">
              {isVideoMode ? 'Menganalisis Video...' : 'Menganalisis Pose...'}
            </p>
            {videoStatus && (
              <p className="text-sm text-blue-600 mt-1">{videoStatus}</p>
            )}
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div className="bg-blue-600 h-3 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="flex justify-between items-center mt-2">
            <p className="text-sm text-gray-500">{progress}%</p>
            {isVideoMode && videoFrameAnalysis.length > 0 && (
              <p className="text-xs text-gray-400">
                {videoFrameAnalysis.filter((r) => r.hasPose).length}/{videoFrameAnalysis.length} frame terdeteksi
              </p>
            )}
          </div>

          {/* Video frame analysis progress */}
          {isVideoMode && videoAnalysisProgress.total > 0 && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between text-sm">
                <span className="text-blue-700">Frame Progress:</span>
                <span className="text-blue-800 font-semibold">
                  {videoAnalysisProgress.current}/{videoAnalysisProgress.total}
                </span>
              </div>
              <div className="mt-2 flex gap-1">
                {Array.from({ length: videoAnalysisProgress.total }, (_, i) => (
                  <div
                    key={i}
                    className={`h-2 flex-1 rounded-full transition-colors duration-200 ${
                      i < videoAnalysisProgress.current
                        ? 'bg-blue-500'
                        : i === videoAnalysisProgress.current
                        ? 'bg-blue-300 animate-pulse'
                        : 'bg-gray-200'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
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
          {/* Info Box - Explain Edit Mode */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <div className="flex items-start gap-3">
              <span className="text-2xl flex-shrink-0">ℹ️</span>
              <div>
                <h4 className="font-semibold text-blue-800 mb-1">
                  Deteksi AI belum sempurna — Anda bisa perbaiki!
                </h4>
                <p className="text-sm text-blue-700 mb-2">
                  Pose detection kami tidak akurat 100%. Jika titik-titik landmark terlihat meleset:
                </p>
                <ol className="text-xs text-blue-700 space-y-1 pl-4">
                  <li>1️⥬ Klik tombol <strong>"✏️ Edit Mode"</strong> di bawah</li>
                  <li>2️⃣ Geser titik-titik yang meleset ke posisi yang benar</li>
                  <li>3️⃣ Klik <strong>"✓ Apply"</strong> untuk menyimpan perbaikan</li>
                  <li>4️⃣ Hasil analisis akan diupdate otomatis</li>
                </ol>
                <p className="text-xs text-blue-600 mt-2 italic">
                  Tip: Fokus pada titik bahu, lutut, dan tumit — inilah yang paling memengaruhi perhitungan sudut.
                </p>
              </div>
            </div>
          </div>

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
            {results.videoFrameConfidence != null && (
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                🎯 Frame #{(results.videoFrameIndex || 0) + 1} ({(results.videoFrameConfidence * 100).toFixed(0)}% confidence)
              </span>
            )}

            <button
              onClick={toggleEditMode}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${
                editMode
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
              }`}
              title="Aktifkan untuk menggeser titik landmark ke posisi yang benar"
            >
              {editMode ? '✏️ Edit Mode ON (Geser titik)' : '✏️ Edit Mode (Perbaiki Akurasi)'}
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

          {/* Frame Selection for Video */}
          {isVideoMode && videoFrames.length > 0 && (
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                  🎬 Pilih Frame
                  <span className="text-sm font-normal text-gray-500">
                    ({videoFrameAnalysis.filter((r) => r.hasPose).length} dari {videoFrames.length} frame terdeteksi)
                  </span>
                </h3>
                <span className="text-sm text-gray-500">
                  Klik frame untuk menganalisis frame tersebut
                </span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {videoFrames.map((frame, idx) => {
                  const analysis = videoFrameAnalysis[idx];
                  const hasPose = analysis?.hasPose;
                  const confidence = analysis?.confidence || 0;
                  const isSelected = idx === selectedFrameIndex;
                  const isBest = results.videoFrameIndex === idx;

                  return (
                    <button
                      key={idx}
                      onClick={() => hasPose && switchToFrame(idx)}
                      disabled={!hasPose}
                      className={`relative flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                        isSelected
                          ? 'border-blue-500 ring-2 ring-blue-200 scale-105'
                          : hasPose
                          ? 'border-gray-200 hover:border-blue-300 cursor-pointer'
                          : 'border-gray-200 opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <img
                        src={frame.imageData}
                        alt={`Frame ${idx + 1}`}
                        className="w-24 h-16 object-cover"
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs py-0.5 px-1 text-center">
                        {(frame.time).toFixed(1)}s
                      </div>
                      {isBest && (
                        <div className="absolute top-0 right-0 bg-green-500 text-white text-xs px-1.5 py-0.5 rounded-bl">
                          ★
                        </div>
                      )}
                      {hasPose && (
                        <div className={`absolute top-0 left-0 text-xs px-1.5 py-0.5 rounded-br ${
                          confidence > 0.7 ? 'bg-green-500 text-white' :
                          confidence > 0.4 ? 'bg-yellow-500 text-white' :
                          'bg-red-500 text-white'
                        }`}>
                          {(confidence * 100).toFixed(0)}%
                        </div>
                      )}
                      {!hasPose && (
                        <div className="absolute inset-0 bg-red-500/20 flex items-center justify-center">
                          <span className="text-red-600 text-xl">✕</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                💡 Tips: Pilih frame di mana pengendara dalam posisi menekan pedal (foot horizontal atau sedikit menekuk) untuk hasil terbaik.
              </p>
            </div>
          )}

          {/* Canvas with image + skeleton */}
          {isDualMode ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-center mb-2">
                  <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-semibold">
                    ⬇️ BDC (6 o'clock) — Knee Angle
                  </span>
                </div>
                <div ref={bdcContainerRef} className="bg-gray-900 rounded-xl overflow-hidden">
                  <canvas ref={bdcCanvasRef} className="block mx-auto" />
                </div>
              </div>
              <div>
                <div className="text-center mb-2">
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                    ⬆️ TDC (12 o'clock) — Hip Angle
                  </span>
                </div>
                <div ref={tdcContainerRef} className="bg-gray-900 rounded-xl overflow-hidden">
                  <canvas ref={tdcCanvasRef} className="block mx-auto" />
                </div>
              </div>
            </div>
          ) : (
            <div ref={containerRef} className="bg-gray-900 rounded-xl overflow-hidden">
              <canvas ref={canvasRef} className="block mx-auto" />
            </div>
          )}

          {/* Canvas Instructions */}
          <div className="text-center text-xs text-gray-500">
            {editMode ? (
              <span className="text-green-600">
                ✏️ Mode edit aktif — Geser titik biru/merah/hijau pada canvas untuk memperbaiki posis
              </span>
            ) : (
              <span>
                Klik "✏️ Edit Mode" untuk menggeser titik landmark akurat
              </span>
            )}
          </div>

          {/* Knee measurement mode selector (research-based) */}
          <div className="flex flex-wrap items-center gap-3 justify-center">
            <span className="text-sm text-gray-600 font-medium">Mode sudut lutut:</span>
            {Object.entries(KNEE_ANGLE_MODES).map(([mode, cfg]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setKneeMode(mode)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  kneeMode === mode
                    ? 'bg-blue-600 text-white shadow'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title={cfg.description}
              >
                {mode === 'static' ? '📐' : '🎥'} {cfg.label} (
                {180 - cfg.flexionMax}°–{180 - cfg.flexionMin}°)
              </button>
            ))}
          </div>
          <p className="text-center text-xs text-gray-500">
            {KNEE_ANGLE_MODES[kneeMode].description}
            {kneeMode === 'dynamic' && ' — sweet spot ≈ 38° tekukan (142° internal)'}
          </p>

          {/* Angle results grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {ANGLE_CONFIG.map(({ key, label, icon, desc }) => {
              const angle = results.angles[key];
              if (angle == null) return null;
              // Knee angle uses the research-based mode target; other angles use category ranges
              const range = key === 'knee'
                ? { optimal: getKneeAngleTarget(kneeMode) }
                : angleRanges[key];
              const isOptimal = angle >= range.optimal.min && angle <= range.optimal.max;
              const kneeEval = key === 'knee' ? evaluateKneeAngle(angle, kneeMode) : null;
              return (
                <div key={key} className={`p-3 rounded-xl ${isOptimal ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-gray-700 text-sm">{icon} {label}</span>
                    <span className="text-sm">{isOptimal ? '✅' : '⚠️'}</span>
                  </div>
                  <div className="text-xl font-bold text-gray-800">{angle.toFixed(1)}°</div>
                  <div className="text-xs text-gray-500">{desc}</div>
                  <div className="text-xs text-gray-600">
                    Target ({KNEE_ANGLE_MODES[kneeMode].label}): {range.optimal.min}-{range.optimal.max}°
                  </div>
                  {kneeEval && !isOptimal && (
                    <div className="mt-1 text-xs font-medium text-red-600">{kneeEval.adjust}</div>
                  )}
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
