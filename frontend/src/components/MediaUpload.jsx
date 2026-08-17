import { useState, useRef, useCallback, useEffect } from 'react';
import { Upload, Video, Camera, X, CheckCircle, Circle, Scan, ArrowUp, ArrowDown } from 'lucide-react';
import LivePoseOverlay from './LivePoseOverlay';
import { PEDAL_POSITIONS } from '../utils/constants';

export default function MediaUpload({ data, onChange }) {
  const [activeSlot, setActiveSlot] = useState('bdc'); // which position we're uploading to
  const [cameraMode, setCameraMode] = useState(false);
  const [livePreviewMode, setLivePreviewMode] = useState(false);
  const [cameraStream, setCameraStream] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);
  const timerRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e, slot) => {
    const file = e.target.files[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');

    if (!isVideo && !isImage) {
      alert('Hanya file video atau gambar yang diterima');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const newSlotData = {
        file,
        preview: event.target.result,
        type: isVideo ? 'video' : 'image',
        name: file.name,
        pedalPosition: slot,
      };

      if (isVideo) {
        // Video goes to both slots (system will extract frames)
        onChange({
          ...data,
          tdc: { ...newSlotData, pedalPosition: 'tdc' },
          bdc: { ...newSlotData, pedalPosition: 'bdc' },
          file,
          preview: event.target.result,
          type: 'video',
          name: file.name,
        });
      } else {
        // Photo goes to specific slot
        onChange({
          ...data,
          [slot]: newSlotData,
          // Also set legacy fields for backward compat
          file: newSlotData.file,
          preview: newSlotData.preview,
          type: newSlotData.type,
          name: newSlotData.name,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemove = (slot) => {
    onChange({
      ...data,
      [slot]: { file: null, preview: null, type: null, name: null, pedalPosition: slot },
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = (e, slot) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      const event = { target: { files: [file] } };
      handleFileSelect(event, slot);
    }
  };

  const openCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'side', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      });
      setCameraStream(stream);
      setCameraMode(true);
    } catch (err) {
      alert('Tidak dapat mengakses kamera.');
    }
  }, []);

  useEffect(() => {
    if (cameraStream && videoRef.current && cameraMode) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream, cameraMode]);

  const closeCamera = useCallback(() => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    setIsRecording(false);
    setRecordingTime(0);
    setCameraMode(false);
  }, [cameraStream]);

  const takePhoto = useCallback(() => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], `photo_${Date.now()}.jpg`, { type: 'image/jpeg' });
      const url = URL.createObjectURL(blob);
      const newSlotData = { file, preview: url, type: 'image', name: file.name, pedalPosition: activeSlot };
      onChange({
        ...data,
        [activeSlot]: newSlotData,
        file, preview: url, type: 'image', name: file.name,
      });
      closeCamera();
    }, 'image/jpeg', 0.95);
  }, [data, onChange, closeCamera, activeSlot]);

  const startRecording = useCallback(() => {
    if (!cameraStream) return;
    recordedChunksRef.current = [];
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9' : 'video/webm';
    const recorder = new MediaRecorder(cameraStream, { mimeType });
    mediaRecorderRef.current = recorder;
    recorder.ondataavailable = (e) => { if (e.data.size > 0) recordedChunksRef.current.push(e.data); };
    recorder.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, { type: mimeType });
      const file = new File([blob], `recording_${Date.now()}.webm`, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const newSlotData = { file, preview: url, type: 'video', name: file.name, pedalPosition: 'video' };
      onChange({
        ...data,
        tdc: { ...newSlotData, pedalPosition: 'tdc' },
        bdc: { ...newSlotData, pedalPosition: 'bdc' },
        file, preview: url, type: 'video', name: file.name,
      });
      closeCamera();
    };
    recorder.start(100);
    setIsRecording(true);
    setRecordingTime(0);
    timerRef.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);
  }, [cameraStream, data, onChange, closeCamera]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') mediaRecorderRef.current.stop();
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    setIsRecording(false);
  }, []);

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const hasTdc = data.tdc?.file;
  const hasBdc = data.bdc?.file;
  const hasVideo = data.type === 'video' && data.file;
  const hasAnyMedia = hasTdc || hasBdc || hasVideo;
  const isComplete = hasVideo || (hasTdc && hasBdc);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        <span className="text-3xl">📸</span> Upload Video / Foto
      </h2>

      {/* Pedal position info */}
      <div className="mb-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
        <h3 className="font-semibold text-amber-800 mb-2">🎯 Posisi Pedal untuk Akurasi Maksimal</h3>
        <p className="text-sm text-amber-700 mb-3">
          Untuk hasil terbaik, upload <strong>2 foto</strong> atau <strong>1 video</strong>:
        </p>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-3 bg-white rounded-lg border border-amber-200">
            <div className="flex items-center gap-2 font-semibold text-blue-700">
              <ArrowUp className="w-4 h-4" /> 12 O&apos;Clock (TDC)
            </div>
            <p className="text-xs text-gray-600 mt-1">Pedal atas — ukur <strong>hip angle</strong></p>
          </div>
          <div className="p-3 bg-white rounded-lg border border-amber-200">
            <div className="flex items-center gap-2 font-semibold text-green-700">
              <ArrowDown className="w-4 h-4" /> 6 O&apos;Clock (BDC)
            </div>
            <p className="text-xs text-gray-600 mt-1">Pedal bawah — ukur <strong>knee angle</strong></p>
          </div>
        </div>
      </div>

      {/* Camera Live Preview */}
      {cameraMode && (
        <div className="mb-6">
          <div className="relative rounded-xl overflow-hidden bg-black">
            <video ref={videoRef} autoPlay playsInline muted className="w-full max-h-96 object-contain" />
            {isRecording && (
              <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600 text-white px-3 py-1 rounded-full">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                <span className="text-sm font-medium">REC {formatTime(recordingTime)}</span>
              </div>
            )}
            {/* Active slot indicator */}
            <div className="absolute top-4 right-4 bg-black/60 text-white text-xs px-3 py-1 rounded-full">
              {activeSlot === 'tdc' ? '⬆️ TDC (12 o\'clock)' : '⬇️ BDC (6 o\'clock)'}
            </div>
          </div>
          <div className="mt-4 flex items-center justify-center gap-3">
            <button onClick={closeCamera} className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-gray-700 transition">
              ✕ Tutup
            </button>
            <button onClick={takePhoto} disabled={isRecording}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-lg transition">
              <Camera className="w-5 h-5" /> Ambil Foto
            </button>
            {!isRecording ? (
              <button onClick={startRecording}
                className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg transition">
                <Circle className="w-5 h-5" /> Rekam Video
              </button>
            ) : (
              <button onClick={stopRecording}
                className="flex items-center gap-2 px-5 py-2.5 bg-red-800 hover:bg-red-900 text-white rounded-lg transition animate-pulse">
                <div className="w-4 h-4 bg-white rounded-sm" /> Stop Rekam
              </button>
            )}
          </div>
          <p className="text-xs text-gray-500 text-center mt-2">
            Pilih posisi pedal sebelum ambil foto: <strong>{activeSlot === 'tdc' ? '12 o\'clock (atas)' : '6 o\'clock (bawah)'}</strong>
            {' '}— <button onClick={() => setActiveSlot(activeSlot === 'tdc' ? 'bdc' : 'tdc')} className="text-blue-600 underline">ganti</button>
          </p>
        </div>
      )}

      {/* Two-slot upload area (for photos) */}
      {!cameraMode && !livePreviewMode && !hasVideo && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {['bdc', 'tdc'].map((slot) => {
            const pos = PEDAL_POSITIONS[slot];
            const slotData = data[slot];
            const isFilled = slotData?.file;
            return (
              <div key={slot}
                onDrop={(e) => handleDrop(e, slot)}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => { setActiveSlot(slot); fileInputRef.current?.click(); }}
                className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                  isFilled
                    ? 'border-green-400 bg-green-50'
                    : activeSlot === slot
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                }`}
              >
                {isFilled ? (
                  <>
                    {slotData.type === 'video' ? (
                      <video src={slotData.preview} className="w-full h-40 object-contain rounded-lg" />
                    ) : (
                      <img src={slotData.preview} alt={pos.name} className="w-full h-40 object-contain rounded-lg" />
                    )}
                    <div className="mt-2 flex items-center justify-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm font-medium text-green-700">{pos.name} ✓</span>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); handleRemove(slot); }}
                      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600">
                      <X className="w-3 h-3" />
                    </button>
                  </>
                ) : (
                  <>
                    <div className="text-3xl mb-2">{pos.icon}</div>
                    <p className="font-semibold text-gray-700">{pos.name}</p>
                    <p className="text-xs text-gray-500 mt-1">{pos.description}</p>
                    <p className="text-xs text-blue-600 mt-2">Klik atau drag foto ke sini</p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Video preview */}
      {hasVideo && (
        <div className="mb-6">
          <div className="rounded-xl overflow-hidden bg-gray-100">
            <video src={data.preview} controls className="w-full max-h-96 object-contain" />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium">{data.name} — Video akan dianalisis di semua posisi pedal</span>
            </div>
            <button onClick={() => { handleRemove('tdc'); handleRemove('bdc'); }}
              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Tips */}
      {hasAnyMedia && (
        <div className="p-4 bg-green-50 rounded-lg">
          <h4 className="font-semibold text-green-800 mb-2">✅ Tips Analisis Akurat</h4>
          <ul className="text-sm text-green-700 space-y-1">
            <li>• Pastikan seluruh tubuh terlihat dalam frame (kepala sampai kaki)</li>
            <li>• Foto dari samping (tepat 90°) dengan pencahayaan cukup</li>
            {hasVideo ? (
              <li>• Kayuh dengan ritme konstan selama 5-10 detik</li>
            ) : (
              <li>• Posisikan pedal sesuai yang dipilih sebelum ambil foto</li>
            )}
          </ul>
        </div>
      )}

      {/* Status */}
      {hasAnyMedia && (
        <div className={`mt-4 p-3 rounded-lg text-center text-sm font-medium ${
          isComplete ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
        }`}>
          {isComplete ? (
            hasVideo ? '✅ Video siap — akan analisis semua posisi pedal' : '✅ 2 foto siap — analisis knee@6 + hip@12'
          ) : (
            <span>⚠️ {hasVideo ? '' : hasTdc ? 'Perlu foto BDC (6 o\'clock)' : 'Perlu foto TDC (12 o\'clock)'} — atau upload video untuk analisis otomatis</span>
          )}
        </div>
      )}

      {/* Action buttons */}
      {!cameraMode && !livePreviewMode && !hasAnyMedia && (
        <div className="mt-6 border-t pt-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Atau Rekam Langsung</h3>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => setLivePreviewMode(true)}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition">
              <Scan className="w-5 h-5" /> Live Pose Detection
            </button>
            <button onClick={openCamera}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition">
              <Video className="w-5 h-5" /> Buka Kamera (Rekam)
            </button>
          </div>
        </div>
      )}

      {/* Live Pose Preview Mode */}
      {livePreviewMode && (
        <div className="mb-6">
          <LivePoseOverlay
            onUsePhoto={(media) => {
              const newSlotData = { file: media.file, preview: media.preview, type: media.type, name: media.name, pedalPosition: activeSlot };
              onChange({
                ...data,
                [activeSlot]: newSlotData,
                file: media.file, preview: media.preview, type: media.type, name: media.name,
              });
              setLivePreviewMode(false);
            }}
          />
          <button onClick={() => setLivePreviewMode(false)}
            className="mt-3 text-sm text-gray-500 hover:text-gray-700 underline">
            Kembali ke menu upload
          </button>
        </div>
      )}

      {/* Hidden file input */}
      <input ref={fileInputRef} type="file" accept="video/*,image/*"
        onChange={(e) => handleFileSelect(e, activeSlot)} className="hidden" />
    </div>
  );
}
