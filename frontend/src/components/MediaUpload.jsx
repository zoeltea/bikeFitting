import { useState, useRef, useCallback, useEffect } from 'react';
import { Upload, Video, Camera, X, CheckCircle, Circle, Scan } from 'lucide-react';
import LivePoseOverlay from './LivePoseOverlay';

export default function MediaUpload({ data, onChange }) {
  const [preview, setPreview] = useState(null);
  const [mediaType, setMediaType] = useState(null);
  const fileInputRef = useRef(null);

  const [cameraMode, setCameraMode] = useState(false);
  const [livePreviewMode, setLivePreviewMode] = useState(false);
  const [cameraStream, setCameraStream] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);
  const timerRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');

    if (!isVideo && !isImage) {
      alert('Hanya file video atau gambar yang diterima');
      return;
    }

    setMediaType(isVideo ? 'video' : 'image');

    const reader = new FileReader();
    reader.onload = (event) => {
      setPreview(event.target.result);
      onChange({
        ...data,
        file: file,
        preview: event.target.result,
        type: isVideo ? 'video' : 'image',
        name: file.name,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRemove = () => {
    setPreview(null);
    setMediaType(null);
    onChange({
      ...data,
      file: null,
      preview: null,
      type: null,
      name: null,
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      const event = { target: { files: [file] } };
      handleFileSelect(event);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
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
      alert('Tidak dapat mengakses kamera. Pastikan izin kamera diberikan.');
      console.error('Camera error:', err);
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
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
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
      setPreview(url);
      setMediaType('image');
      onChange({
        ...data,
        file,
        preview: url,
        type: 'image',
        name: file.name,
      });
      closeCamera();
    }, 'image/jpeg', 0.95);
  }, [data, onChange, closeCamera]);

  const startRecording = useCallback(() => {
    if (!cameraStream) return;
    recordedChunksRef.current = [];

    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';

    const recorder = new MediaRecorder(cameraStream, { mimeType });
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        recordedChunksRef.current.push(e.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, { type: mimeType });
      const file = new File([blob], `recording_${Date.now()}.webm`, { type: mimeType });
      const url = URL.createObjectURL(blob);
      setPreview(url);
      setMediaType('video');
      onChange({
        ...data,
        file,
        preview: url,
        type: 'video',
        name: file.name,
      });
      closeCamera();
    };

    recorder.start(100);
    setIsRecording(true);
    setRecordingTime(0);

    timerRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1);
    }, 1000);
  }, [cameraStream, data, onChange, closeCamera]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRecording(false);
  }, []);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-3xl">📹</span> Upload Video/Gambar
      </h2>

      {/* Guidelines */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg">
        <h3 className="font-semibold text-blue-800 mb-2">📋 Panduan Rekam</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• <strong>Sudut:</strong> Side-view (tepat 90° dari pengendara)</li>
          <li>• <strong>Pencahayaan:</strong> Cukup terang, tidak backlight</li>
          <li>• <strong>Posisi:</strong> Seluruh tubuh terlihat (kepala sampai kaki)</li>
          <li>• <strong>Gerakan:</strong> Kayuh sepeda atau posisi statis</li>
          <li>• <strong>Resolusi:</strong> Minimal 720p untuk akurasi optimal</li>
        </ul>
      </div>

      {/* Camera Live Preview */}
      {cameraMode && (
        <div className="mb-6">
          <div className="relative rounded-xl overflow-hidden bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full max-h-96 object-contain"
            />

            {/* Recording indicator */}
            {isRecording && (
              <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600 text-white px-3 py-1 rounded-full">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                <span className="text-sm font-medium">REC {formatTime(recordingTime)}</span>
              </div>
            )}
          </div>

          {/* Camera controls */}
          <div className="mt-4 flex items-center justify-center gap-4">
            <button
              onClick={closeCamera}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-gray-700 transition"
            >
              ✕ Tutup
            </button>

            <button
              onClick={takePhoto}
              disabled={isRecording}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-lg transition"
            >
              <Camera className="w-5 h-5" />
              <span>Ambil Foto</span>
            </button>

            {!isRecording ? (
              <button
                onClick={startRecording}
                className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
              >
                <Circle className="w-5 h-5" />
                <span>Rekam Video</span>
              </button>
            ) : (
              <button
                onClick={stopRecording}
                className="flex items-center gap-2 px-6 py-3 bg-red-800 hover:bg-red-900 text-white rounded-lg transition animate-pulse"
              >
                <div className="w-4 h-4 bg-white rounded-sm" />
                <span>Stop Rekam</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Upload Area */}
      {!preview && !cameraMode && (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition"
        >
          <Upload className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <p className="text-lg font-medium text-gray-700 mb-2">
            Drag & drop file atau klik untuk memilih
          </p>
          <p className="text-sm text-gray-500">
            Mendukung: MP4, MOV, AVI, JPG, PNG, WEBP
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*,image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      )}

      {/* Preview after capture/upload */}
      {preview && (
        <div className="relative">
          <div className="rounded-xl overflow-hidden bg-gray-100">
            {mediaType === 'video' ? (
              <video
                src={preview}
                controls
                className="w-full max-h-96 object-contain"
              />
            ) : (
              <img
                src={preview}
                alt="Preview"
                className="w-full max-h-96 object-contain"
              />
            )}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <div>
                <p className="font-medium text-gray-800">{data.name}</p>
                <p className="text-sm text-gray-500">
                  {mediaType === 'video' ? 'Video' : 'Gambar'} •{' '}
                  {data.file && (data.file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button
              onClick={handleRemove}
              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-4 p-4 bg-green-50 rounded-lg">
            <h4 className="font-semibold text-green-800 mb-2">✅ Tips Analisis Akurat</h4>
            <ul className="text-sm text-green-700 space-y-1">
              <li>• Pastikan seluruh tubuh terlihat dalam frame</li>
              <li>• Gunakan tripod untuk mengurangi goyangan</li>
              <li>• Kayuh dengan ritme konstan selama 5-10 detik</li>
              <li>• Rekam dari jarak yang cukup (minimal 3 meter)</li>
            </ul>
          </div>
        </div>
      )}

      {/* Live Pose Preview Mode */}
      {livePreviewMode && (
        <div className="mb-6">
          <LivePoseOverlay
            onUsePhoto={(media) => {
              setPreview(media.preview);
              setMediaType(media.type);
              setLivePreviewMode(false);
              onChange({
                ...data,
                file: media.file,
                preview: media.preview,
                type: media.type,
                name: media.name,
              });
            }}
          />
          <button
            onClick={() => setLivePreviewMode(false)}
            className="mt-3 text-sm text-gray-500 hover:text-gray-700 underline"
          >
            Kembali ke menu upload
          </button>
        </div>
      )}

      {/* Camera & Upload Buttons */}
      {!cameraMode && !preview && !livePreviewMode && (
        <div className="mt-6 border-t pt-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Atau Rekam Langsung</h3>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setLivePreviewMode(true)}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
            >
              <Scan className="w-5 h-5" />
              <span>Live Pose Detection</span>
            </button>
            <button
              onClick={openCamera}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
            >
              <Video className="w-5 h-5" />
              <span>Buka Kamera (Rekam)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
