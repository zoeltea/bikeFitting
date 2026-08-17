import { useLivePose } from '../hooks/useLivePose';
import { Camera, CameraOff, Aperture, Loader2 } from 'lucide-react';

export default function LivePoseOverlay({ onSnapshot, onUsePhoto }) {
  const {
    videoRef,
    canvasRef,
    isRunning,
    isLoading,
    error,
    fps,
    start,
    stop,
    captureSnapshot,
  } = useLivePose();

  const handleStart = () => {
    start('lite');
  };

  const handleSnapshot = async () => {
    const snapshot = await captureSnapshot();
    if (snapshot) {
      if (onSnapshot) onSnapshot(snapshot);
      if (onUsePhoto) {
        onUsePhoto({
          file: snapshot.file,
          preview: snapshot.url,
          type: 'image',
          name: snapshot.file.name,
        });
      }
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        <span className="text-3xl">🎯</span> Live Pose Detection
      </h2>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Camera + Overlay */}
      <div className="relative rounded-xl overflow-hidden bg-black mb-4" style={{ minHeight: 300 }}>
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-10">
            <div className="text-center text-white">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
              <p className="text-sm">Memuat model & mengakses kamera...</p>
            </div>
          </div>
        )}

        {!isRunning && !isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900 z-10">
            <div className="text-center text-white">
              <Camera className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm text-gray-400 mb-4">Kamera belum aktif</p>
              <button
                onClick={handleStart}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition flex items-center gap-2 mx-auto"
              >
                <Camera className="w-5 h-5" />
                Aktifkan Kamera
              </button>
            </div>
          </div>
        )}

        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full max-h-96 object-contain"
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ zIndex: 5 }}
        />

        {/* FPS indicator */}
        {isRunning && fps > 0 && (
          <div className="absolute top-3 right-3 bg-black/60 text-white text-xs px-2 py-1 rounded z-10">
            {fps} FPS
          </div>
        )}
      </div>

      {/* Controls */}
      {isRunning && (
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={stop}
            className="flex items-center gap-2 px-5 py-2.5 bg-gray-200 hover:bg-gray-300 rounded-lg text-gray-700 transition"
          >
            <CameraOff className="w-4 h-4" />
            Matikan
          </button>

          <button
            onClick={handleSnapshot}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition"
          >
            <Aperture className="w-5 h-5" />
            Ambil Snapshot
          </button>
        </div>
      )}

      {/* Tips */}
      {isRunning && (
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-700 text-center">
            Posisikan tubuh terlihat dari samping. Skeleton & sudut akan muncul real-time.
            Klik <strong>"Ambil Snapshot"</strong> saat pose sudah optimal untuk analisis detail.
          </p>
        </div>
      )}
    </div>
  );
}
