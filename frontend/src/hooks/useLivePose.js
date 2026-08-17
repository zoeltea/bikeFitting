import { useState, useRef, useCallback, useEffect } from 'react';

const MODEL_URLS = {
  lite: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
  full: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task',
};

const EDITABLE_POINTS = [
  { name: 'shoulder', mpIndex: [11, 12] },
  { name: 'elbow', mpIndex: [13, 14] },
  { name: 'wrist', mpIndex: [15, 16] },
  { name: 'hip', mpIndex: [23, 24] },
  { name: 'knee', mpIndex: [25, 26] },
  { name: 'ankle', mpIndex: [27, 28] },
  { name: 'toes', mpIndex: [31, 32] },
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

function detectSide(landmarks) {
  if (!landmarks || landmarks.length < 33) return 'left';
  const leftVis = (landmarks[23]?.visibility || 0) + (landmarks[25]?.visibility || 0) + (landmarks[27]?.visibility || 0);
  const rightVis = (landmarks[24]?.visibility || 0) + (landmarks[26]?.visibility || 0) + (landmarks[28]?.visibility || 0);
  return leftVis >= rightVis ? 'left' : 'right';
}

function extractNamedLandmarks(rawLandmarks) {
  const side = detectSide(rawLandmarks);
  const lm = {};
  EDITABLE_POINTS.forEach(({ name, mpIndex }) => {
    const idx = side === 'left' ? mpIndex[0] : mpIndex[1];
    const raw = rawLandmarks[idx];
    if (raw) {
      lm[name] = { x: raw.x, y: raw.y };
    }
  });
  return { landmarks: lm, side };
}

function calculateAngle(p1, p2, p3) {
  const dx1 = p1.x - p2.x;
  const dy1 = p1.y - p2.y;
  const dx2 = p3.x - p2.x;
  const dy2 = p3.y - p2.y;
  const dot = dx1 * dx2 + dy1 * dy2;
  const mag1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
  const mag2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
  if (mag1 === 0 || mag2 === 0) return 0;
  const cosAngle = Math.max(-1, Math.min(1, dot / (mag1 * mag2)));
  return Math.acos(cosAngle) * (180 / Math.PI);
}

// roundRect polyfill for older browsers
function roundRect(ctx, x, y, w, h, r) {
  if (ctx.roundRect) {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
  }
}

function calculateAngles(lm) {
  if (!lm || !lm.shoulder || !lm.elbow || !lm.wrist || !lm.hip || !lm.knee || !lm.ankle || !lm.toes) return {};
  return {
    shoulder: calculateAngle(lm.elbow, lm.shoulder, lm.hip),
    arm: calculateAngle(lm.shoulder, lm.elbow, lm.wrist),
    hip: calculateAngle(lm.shoulder, lm.hip, lm.knee),
    knee: calculateAngle(lm.hip, lm.knee, lm.ankle),
    ankle: calculateAngle(lm.knee, lm.ankle, lm.toes),
  };
}

function calculateConfidence(rawLandmarks) {
  if (!rawLandmarks || rawLandmarks.length < 33) return 0;
  const keyIndices = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
  let total = 0;
  let count = 0;
  keyIndices.forEach((i) => {
    if (rawLandmarks[i]) {
      total += rawLandmarks[i].visibility || 0;
      count++;
    }
  });
  return count > 0 ? total / count : 0;
}

export function useLivePose() {
  const [isRunning, setIsRunning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fps, setFps] = useState(0);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const poseLandmarkerRef = useRef(null);
  const animFrameRef = useRef(null);
  const lastFrameTimeRef = useRef(0);
  const fpsCountRef = useRef(0);
  const fpsTimeRef = useRef(Date.now());

  const startCamera = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'side', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setIsLoading(false);
      return stream;
    } catch (err) {
      setIsLoading(false);
      setError('Tidak dapat mengakses kamera: ' + err.message);
      throw err;
    }
  }, []);

  const initPoseLandmarker = useCallback(async (modelComplexity = 'lite') => {
    if (poseLandmarkerRef.current) {
      poseLandmarkerRef.current.close();
      poseLandmarkerRef.current = null;
    }

    const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision');
    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm'
    );

    poseLandmarkerRef.current = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: MODEL_URLS[modelComplexity], delegate: 'GPU' },
      runningMode: 'VIDEO',
      numPoses: 1,
      minPoseDetectionConfidence: 0.5,
      minPosePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    return poseLandmarkerRef.current;
  }, []);

  const drawOverlay = useCallback((canvas, landmarks, angles, width, height) => {
    const ctx = canvas.getContext('2d');
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);

    if (!landmarks) return;

    const toX = (x) => x * width;
    const toY = (y) => y * height;

    // Skeleton lines
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.8)';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 4;
    CONNECTIONS.forEach(([a, b]) => {
      if (landmarks[a] && landmarks[b]) {
        ctx.beginPath();
        ctx.moveTo(toX(landmarks[a].x), toY(landmarks[a].y));
        ctx.lineTo(toX(landmarks[b].x), toY(landmarks[b].y));
        ctx.stroke();
      }
    });
    ctx.shadowBlur = 0;

    // Angle labels
    const drawLabel = (x, y, text, color) => {
      const label = `${text}°`;
      ctx.font = 'bold 14px sans-serif';
      const metrics = ctx.measureText(label);
      const pad = 4;
      const lx = x - metrics.width / 2 - pad;
      const ly = y - 10;
      ctx.fillStyle = color || 'rgba(0,0,0,0.7)';
      ctx.beginPath();
      roundRect(ctx, lx, ly - 14, metrics.width + pad * 2, 18, 4);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(label, lx + pad, ly);
    };

    if (angles) {
      const { shoulder, arm, hip, knee, ankle } = angles;
      if (shoulder != null && landmarks.shoulder) drawLabel(toX(landmarks.shoulder.x), toY(landmarks.shoulder.y), shoulder.toFixed(0), 'rgba(59,130,246,0.85)');
      if (arm != null && landmarks.elbow) drawLabel(toX(landmarks.elbow.x), toY(landmarks.elbow.y), arm.toFixed(0), 'rgba(139,92,246,0.85)');
      if (hip != null && landmarks.hip) drawLabel(toX(landmarks.hip.x), toY(landmarks.hip.y), hip.toFixed(0), 'rgba(239,68,68,0.85)');
      if (knee != null && landmarks.knee) drawLabel(toX(landmarks.knee.x), toY(landmarks.knee.y), knee.toFixed(0), 'rgba(34,197,94,0.85)');
      if (ankle != null && landmarks.ankle) drawLabel(toX(landmarks.ankle.x), toY(landmarks.ankle.y), ankle.toFixed(0), 'rgba(245,158,11,0.85)');
    }

    // Landmark points
    EDITABLE_POINTS.forEach(({ name }) => {
      const p = landmarks[name];
      if (!p) return;
      const px = toX(p.x);
      const py = toY(p.y);
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, 2 * Math.PI);
      ctx.fillStyle = POINT_COLORS[name] || '#3b82f6';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }, []);

  const detectLoop = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const landmarker = poseLandmarkerRef.current;

    if (!video || !canvas || !landmarker || video.readyState < 2) {
      animFrameRef.current = requestAnimationFrame(detectLoop);
      return;
    }

    const now = performance.now();
    if (now - lastFrameTimeRef.current < 33) { // max ~30fps
      animFrameRef.current = requestAnimationFrame(detectLoop);
      return;
    }
    lastFrameTimeRef.current = now;

    try {
      const results = landmarker.detectForVideo(video, now);
      let namedLandmarks = null;
      let angles = null;
      let confidence = 0;

      if (results.landmarks && results.landmarks.length > 0) {
        const raw = results.landmarks[0];
        confidence = calculateConfidence(raw);
        if (confidence > 0.3) {
          const extracted = extractNamedLandmarks(raw);
          namedLandmarks = extracted.landmarks;
          angles = calculateAngles(namedLandmarks);
        }
      }

      const displayWidth = video.videoWidth;
      const displayHeight = video.videoHeight;
      drawOverlay(canvas, namedLandmarks, angles, displayWidth, displayHeight);

      // FPS counter
      fpsCountRef.current++;
      const elapsed = Date.now() - fpsTimeRef.current;
      if (elapsed >= 1000) {
        setFps(Math.round((fpsCountRef.current * 1000) / elapsed));
        fpsCountRef.current = 0;
        fpsTimeRef.current = Date.now();
      }
    } catch (e) {
      // Silently skip failed frames
    }

    animFrameRef.current = requestAnimationFrame(detectLoop);
  }, [drawOverlay]);

  const start = useCallback(async (modelComplexity = 'lite') => {
    try {
      setIsLoading(true);
      setError(null);

      await startCamera();
      await initPoseLandmarker(modelComplexity);

      setIsLoading(false);
      setIsRunning(true);

      // Start detection loop after state update
      setTimeout(() => {
        animFrameRef.current = requestAnimationFrame(detectLoop);
      }, 100);
    } catch (err) {
      setIsLoading(false);
      setError(err.message);
    }
  }, [startCamera, initPoseLandmarker, detectLoop]);

  const stop = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    if (poseLandmarkerRef.current) {
      poseLandmarkerRef.current.close();
      poseLandmarkerRef.current = null;
    }

    setIsRunning(false);
    setFps(0);
  }, []);

  const captureSnapshot = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return null;

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = video.videoWidth;
    tempCanvas.height = video.videoHeight;
    const ctx = tempCanvas.getContext('2d');
    ctx.drawImage(video, 0, 0);

    return new Promise((resolve) => {
      tempCanvas.toBlob((blob) => {
        if (!blob) { resolve(null); return; }
        const file = new File([blob], `snapshot_${Date.now()}.jpg`, { type: 'image/jpeg' });
        const url = URL.createObjectURL(blob);
        resolve({ file, url, width: video.videoWidth, height: video.videoHeight });
      }, 'image/jpeg', 0.95);
    });
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return {
    videoRef,
    canvasRef,
    isRunning,
    isLoading,
    error,
    fps,
    start,
    stop,
    captureSnapshot,
  };
}
