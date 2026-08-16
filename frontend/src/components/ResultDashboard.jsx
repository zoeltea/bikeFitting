import { useState } from 'react';
import { BIKE_CATEGORIES, PURPOSE_TYPES } from '../utils/constants';
import RecommendationCard from './RecommendationCard';
import BikeDiagram from './BikeDiagram';

const ANGLE_LABELS = {
  shoulder: { label: 'Shoulder', icon: '💪', desc: 'Elbow → Shoulder → Hip' },
  arm: { label: 'Arm', icon: '🦾', desc: 'Shoulder → Elbow → Wrist' },
  hip: { label: 'Hip', icon: '🦴', desc: 'Shoulder → Hip → Knee' },
  knee: { label: 'Knee', icon: '🦵', desc: 'Hip → Knee → Ankle' },
  ankle: { label: 'Ankle', icon: '🦶', desc: 'Knee → Ankle → Toes' },
};

export default function ResultDashboard({ riderData, analysisResults, recommendations, summary }) {
  const category = BIKE_CATEGORIES[riderData.category];
  const purpose = PURPOSE_TYPES[riderData.purpose];
  const [imageTab, setImageTab] = useState('after');

  const bikeSetupItems = [
    {
      label: 'Saddle Height',
      icon: '🪑',
      current: riderData.currentSaddleHeight ? `${riderData.currentSaddleHeight} cm` : '-',
      recommended: summary?.saddleHeight ? `${summary.saddleHeight.value.toFixed(1)} cm` : '-',
      unit: 'cm',
      recObj: recommendations?.find((r) => r.id === 'saddle_height'),
    },
    {
      label: 'Saddle Setback',
      icon: '↔️',
      current: riderData.currentSetback ? `${riderData.currentSetback} cm` : '-',
      recommended: summary?.saddleSetback ? `${summary.saddleSetback.value.toFixed(1)} cm` : '-',
      unit: 'cm',
      recObj: recommendations?.find((r) => r.id === 'saddle_setback'),
    },
    {
      label: 'Handlebar Drop',
      icon: '📐',
      current: riderData.currentDrop ? `${riderData.currentDrop} cm` : '-',
      recommended: summary?.handlebarDrop ? `${summary.handlebarDrop.value.toFixed(1)} cm` : '-',
      unit: 'cm',
      recObj: recommendations?.find((r) => r.id === 'handlebar_drop'),
    },
    {
      label: 'Stem Length',
      icon: '🔧',
      current: riderData.currentStemLength ? `${riderData.currentStemLength} mm` : '-',
      recommended: summary?.stemLength ? `${summary.stemLength.value.toFixed(0)} mm` : '-',
      unit: 'mm',
      recObj: recommendations?.find((r) => r.id === 'stem_length'),
    },
    {
      label: 'Crank Length',
      icon: '⚙️',
      current: riderData.currentCrankLength ? `${riderData.currentCrankLength} mm` : '-',
      recommended: summary?.crankLength ? `${summary.crankLength.value.toFixed(0)} mm` : '-',
      unit: 'mm',
      recObj: recommendations?.find((r) => r.id === 'crank_length'),
    },
    {
      label: 'Saddle Tilt',
      icon: '🔄',
      current: riderData.currentTilt ? `${riderData.currentTilt}°` : '-',
      recommended: summary?.saddleTilt ? `${summary.saddleTilt.value}°` : '-',
      unit: '°',
      recObj: recommendations?.find((r) => r.id === 'saddle_tilt'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-white">
        <h2 className="text-3xl font-bold mb-2">📊 Hasil Bike Fit</h2>
        <p className="text-blue-100">Analisis lengkap untuk {riderData.name || 'Pengendara'}</p>
        <div className="flex gap-3 mt-3">
          {category && (
            <span className="px-3 py-1 bg-white/20 rounded-full text-sm">{category.icon} {category.name}</span>
          )}
          {purpose && (
            <span className="px-3 py-1 bg-white/20 rounded-full text-sm">{purpose.icon} {purpose.name}</span>
          )}
        </div>
      </div>

      {/* Before/After Images */}
      {analysisResults?.originalImageUrl && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">📸 Perbandingan Gambar</h3>

          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setImageTab('after')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                imageTab === 'after' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              ✅ Hasil Analisis
            </button>
            <button
              onClick={() => setImageTab('before')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                imageTab === 'before' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              🖼️ Gambar Asli
            </button>
            <button
              onClick={() => setImageTab('compare')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                imageTab === 'compare' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              ↔️ Bandingkan
            </button>
          </div>

          {imageTab === 'compare' ? (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500 mb-2 text-center font-medium">🖼️ Gambar Asli</p>
                <img
                  src={analysisResults.originalImageUrl}
                  alt="Original"
                  className="w-full rounded-lg border border-gray-200"
                />
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-2 text-center font-medium">✅ Hasil Analisis</p>
                {analysisResults.analyzedImageUrl ? (
                  <img
                    src={analysisResults.analyzedImageUrl}
                    alt="Analyzed"
                    className="w-full rounded-lg border border-gray-200"
                  />
                ) : (
                  <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                    Gambar analisis tidak tersedia
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <img
                src={imageTab === 'after' ? analysisResults.analyzedImageUrl : analysisResults.originalImageUrl}
                alt={imageTab === 'after' ? 'Analyzed' : 'Original'}
                className="max-w-full max-h-[500px] rounded-lg border border-gray-200"
              />
            </div>
          )}
        </div>
      )}

      {/* Rider Summary */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">👤 Ringkasan Pengendara</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-3 bg-gray-50 rounded-lg">
            <span className="text-sm text-gray-500">Tinggi</span>
            <p className="text-lg font-semibold">{riderData.height || '-'} cm</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <span className="text-sm text-gray-500">Inseam</span>
            <p className="text-lg font-semibold">{riderData.inseam || '-'} cm</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <span className="text-sm text-gray-500">Sepeda</span>
            <p className="text-lg font-semibold">{category?.icon} {category?.name || '-'}</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <span className="text-sm text-gray-500">Tujuan</span>
            <p className="text-lg font-semibold">{purpose?.icon} {purpose?.name || '-'}</p>
          </div>
        </div>
      </div>

      {/* Angle Comparison Table */}
      {analysisResults && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">📐 Perbandingan Sudut</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Sudut</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Current</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Target</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Selisih</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(ANGLE_LABELS).map(([key, config]) => {
                  const comparison = analysisResults.comparisons?.[key];
                  if (!comparison) return null;

                  const angle = comparison.angle;
                  const target = comparison.target;
                  const status = comparison.status;
                  const diff = comparison.diff;

                  let statusBg = 'bg-green-50';
                  let statusText = 'text-green-700';
                  let statusLabel = '✅ Optimal';

                  if (status === 'needs_adjustment') {
                    statusBg = 'bg-red-50';
                    statusText = 'text-red-700';
                    statusLabel = '❌ Perlu Adjustment';
                  } else if (status === 'acceptable') {
                    statusBg = 'bg-yellow-50';
                    statusText = 'text-yellow-700';
                    statusLabel = '⚠️ Acceptable';
                  }

                  return (
                    <tr key={key} className={`border-b ${statusBg}`}>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{config.icon}</span>
                          <div>
                            <span className="font-semibold text-gray-800">{config.label}</span>
                            <p className="text-xs text-gray-500">{config.desc}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-lg font-bold text-gray-800">{angle?.toFixed(1)}°</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-gray-600">{target?.min}–{target?.max}°</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusBg} ${statusText}`}>
                          {statusLabel}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {diff != null ? (
                          <span className={`font-semibold ${diff === 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {diff > 0 ? '+' : ''}{diff.toFixed(1)}°
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bike Setup Summary */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">🚴 Ringkasan Pengaturan Sepeda</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Komponen</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Saat Ini</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Rekomendasi</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Selisih</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {bikeSetupItems.map((item, idx) => {
                const hasRec = item.recObj;
                const diff = hasRec ? item.recObj.diff : null;
                const direction = hasRec ? item.recObj.direction : null;

                let aksi = '-';
                let aksiColor = 'text-gray-400';
                if (direction === 'up') { aksi = '⬆️ Naikkan'; aksiColor = 'text-blue-600'; }
                else if (direction === 'down') { aksi = '⬇️ Turunkan'; aksiColor = 'text-orange-600'; }
                else if (direction === 'back') { aksi = '⬅️ Geser Belakang'; aksiColor = 'text-purple-600'; }
                else if (direction === 'forward') { aksi = '➡️ Geser Depan'; aksiColor = 'text-green-600'; }
                else if (direction === 'longer') { aksi = '↔️ Perpanjang'; aksiColor = 'text-blue-600'; }
                else if (direction === 'shorter') { aksi = '↔️ Perpendek'; aksiColor = 'text-orange-600'; }

                return (
                  <tr key={idx} className={`border-b ${hasRec ? 'bg-yellow-50' : 'bg-white'}`}>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{item.icon}</span>
                        <span className="font-semibold text-gray-800">{item.label}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center text-gray-600">{item.current}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`font-bold ${hasRec ? 'text-blue-600' : 'text-gray-600'}`}>
                        {item.recommended}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {diff != null ? (
                        <span className={`font-semibold ${diff > 0 ? 'text-blue-600' : diff < 0 ? 'text-orange-600' : 'text-green-600'}`}>
                          {diff > 0 ? '+' : ''}{diff.toFixed(1)} {item.unit}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className={`py-3 px-4 text-center font-semibold ${aksiColor}`}>
                      {aksi}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recommendations */}
      {recommendations && recommendations.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">🎯 Rekomendasi Penyesuaian</h3>
          <div className="space-y-4">
            {recommendations.map((rec, index) => (
              <RecommendationCard key={rec.id || index} recommendation={rec} index={index} />
            ))}
          </div>
        </div>
      )}

      {/* Bike Diagram */}
      <BikeDiagram recommendations={recommendations} summary={summary} />

      {/* Follow-up */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">📋 Follow-up</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-2">⏰ Jadwal Penyesuaian</h4>
            <ul className="text-sm text-blue-700 space-y-2">
              <li>• <strong>Hari 1-3:</strong> Implementasi perubahan prioritas TINGGI saja</li>
              <li>• <strong>Hari 4-7:</strong> Test ride, catati ketidaknyamanan baru</li>
              <li>• <strong>Hari 7-14:</strong> Jika nyeri masih ada, implementasi prioritas SEDANG</li>
              <li>• <strong>Hari 14+:</strong> Fine-tuning item prioritas RENDAH</li>
            </ul>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="font-semibold text-green-800 mb-2">🔄 Re-Assessment</h4>
            <ul className="text-sm text-green-700 space-y-2">
              <li>• Disarankan: 3-6 bulan setelah penyesuaian</li>
              <li>• Atau setelah peningkatan jarak tempuh signifikan</li>
              <li>• Atau jika ada keluhan baru muncul</li>
              <li>• Gunakan aplikasi ini lagi untuk tracking</li>
            </ul>
          </div>
        </div>

        {/* Warning Signs */}
        <div className="mt-6 p-4 bg-red-50 rounded-lg">
          <h4 className="font-semibold text-red-800 mb-2">⚠️ Tanda Bahaya - Hentikan & Evaluasi Ulang</h4>
          <ul className="text-sm text-red-700 space-y-1">
            <li>• Nyeri baru berkembang</li>
            <li>• Nyeri yang ada memburuk</li>
            <li>• Kebas atau kesemutan</li>
            <li>• Penurunan performa signifikan</li>
          </ul>
        </div>
      </div>

      {/* Export Options */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">💾 Export</h3>
        <div className="flex flex-wrap gap-4">
          <button
            onClick={() => alert('PDF export akan diimplementasikan')}
            className="px-6 py-3 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition flex items-center gap-2"
          >
            <span>📄</span> PDF Report
          </button>
          <button
            onClick={() => alert('CSV export akan diimplementasikan')}
            className="px-6 py-3 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition flex items-center gap-2"
          >
            <span>📊</span> CSV Data
          </button>
          <button
            onClick={() => alert('Print akan diimplementasikan')}
            className="px-6 py-3 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition flex items-center gap-2"
          >
            <span>🖨️</span> Print
          </button>
          <button
            onClick={() => alert('Share akan diimplementasikan')}
            className="px-6 py-3 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition flex items-center gap-2"
          >
            <span>📱</span> Share
          </button>
        </div>
      </div>
    </div>
  );
}
