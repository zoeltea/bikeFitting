import { useEffect, useRef } from 'react';
import { useSmartTrainer } from '../hooks/useSmartTrainer';

export default function SmartTrainerPanel({ onRecordingComplete }) {
  const {
    isConnected,
    deviceName,
    liveData,
    isRecording,
    recordingData,
    connect,
    disconnect,
    startRecording,
    stopRecording,
    recordPoint,
  } = useSmartTrainer();

  const canvasRef = useRef(null);
  const powerHistoryRef = useRef([]);

  useEffect(() => {
    if (isConnected && liveData.timestamp) {
      powerHistoryRef.current = [...powerHistoryRef.current.slice(-120), liveData.power];
      if (isRecording) {
        recordPoint(liveData);
      }
    }
  }, [liveData, isConnected, isRecording, recordPoint]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    const data = powerHistoryRef.current;
    if (data.length < 2) return;

    const maxPower = Math.max(...data, 100);

    ctx.beginPath();
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;

    data.forEach((power, i) => {
      const x = (i / (Math.max(data.length - 1, 1))) * width;
      const y = height - (power / maxPower) * (height - 10) - 5;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.stroke();
  }, [liveData]);

  const avgPower = recordingData.length > 0
    ? Math.round(recordingData.reduce((sum, d) => sum + d.power, 0) / recordingData.length)
    : 0;

  const maxPower = recordingData.length > 0
    ? Math.max(...recordingData.map(d => d.power))
    : 0;

  const handleStopRecording = () => {
    stopRecording();
    if (onRecordingComplete && recordingData.length > 0) {
      onRecordingComplete({
        data: recordingData,
        duration: recordingData[recordingData.length - 1]?.time || 0,
        avgPower,
        maxPower,
      });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        <span className="text-3xl">⚡</span> Smart Trainer
      </h2>

      {/* Connection */}
      {!isConnected ? (
        <div className="text-center py-8">
          <p className="text-gray-500 mb-4">
            Hubungkan smart trainer via Bluetooth untuk membaca data power secara live
          </p>
          <button
            onClick={connect}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition flex items-center gap-2 mx-auto"
          >
            <span>🔗</span> Hubungkan Smart Trainer
          </button>
          <p className="text-xs text-gray-400 mt-3">
            Mendukung: Wahoo, Tacx, Saris, CycleOps, Elite, dan trainer BLE lainnya
          </p>
        </div>
      ) : (
        <div>
          {/* Device Info */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
              <span className="font-medium text-gray-700">{deviceName}</span>
            </div>
            <button
              onClick={disconnect}
              className="text-sm text-red-500 hover:text-red-700"
            >
              Disconnect
            </button>
          </div>

          {/* Live Power Display */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <p className="text-sm text-blue-600 font-medium">Power</p>
              <p className="text-3xl font-bold text-blue-800">{liveData.power}</p>
              <p className="text-xs text-blue-500">watts</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <p className="text-sm text-green-600 font-medium">Cadence</p>
              <p className="text-3xl font-bold text-green-800">{liveData.cadence}</p>
              <p className="text-xs text-green-500">rpm</p>
            </div>
            <div className="bg-orange-50 rounded-lg p-4 text-center">
              <p className="text-sm text-orange-600 font-medium">Status</p>
              <p className="text-lg font-bold text-orange-800">
                {isRecording ? '🔴 REC' : liveData.power > 0 ? '🚴 Active' : '⏸ Idle'}
              </p>
            </div>
          </div>

          {/* Power Chart */}
          <div className="mb-6">
            <p className="text-sm font-medium text-gray-600 mb-2">Power History</p>
            <canvas
              ref={canvasRef}
              width={600}
              height={120}
              className="w-full bg-gray-50 rounded-lg border"
            />
          </div>

          {/* Recording Controls */}
          <div className="border-t pt-4">
            {!isRecording ? (
              <button
                onClick={startRecording}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition flex items-center gap-2"
              >
                🔴 Mulai Rekam Power
              </button>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <button
                    onClick={handleStopRecording}
                    className="px-6 py-3 bg-red-800 hover:bg-red-900 text-white rounded-lg font-medium transition flex items-center gap-2 animate-pulse"
                  >
                    ⏹ Stop Rekam
                  </button>
                  <span className="text-sm text-gray-500">
                    {recordingData.length} data points terkumpul
                  </span>
                </div>

                {/* Recording Stats */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <p className="text-xs text-gray-500">Rata-rata</p>
                    <p className="text-lg font-bold text-gray-800">{avgPower}W</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <p className="text-xs text-gray-500">Maksimum</p>
                    <p className="text-lg font-bold text-gray-800">{maxPower}W</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <p className="text-xs text-gray-500">Durasi</p>
                    <p className="text-lg font-bold text-gray-800">
                      {recordingData.length > 0
                        ? `${Math.round(recordingData[recordingData.length - 1].time)}s`
                        : '0s'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
