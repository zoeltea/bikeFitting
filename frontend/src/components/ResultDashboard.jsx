import { BIKE_CATEGORIES, PURPOSE_TYPES } from '../utils/constants';
import RecommendationCard from './RecommendationCard';
import BikeDiagram from './BikeDiagram';

export default function ResultDashboard({ riderData, analysisResults, recommendations, summary }) {
  const category = BIKE_CATEGORIES[riderData.category];
  const purpose = PURPOSE_TYPES[riderData.purpose];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-white">
        <h2 className="text-3xl font-bold mb-2">📊 Hasil Bike Fit</h2>
        <p className="text-blue-100">Analisis lengkap untuk {riderData.name || 'Pengendara'}</p>
      </div>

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

      {/* Angle Analysis */}
      {analysisResults && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">🔬 Analisis Sudut</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(analysisResults.comparisons || {}).map(([key, comparison]) => (
              <div
                key={key}
                className={`p-4 rounded-xl text-center ${
                  comparison.status === 'optimal'
                    ? 'bg-green-100 text-green-800'
                    : comparison.status === 'acceptable'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                <span className="text-sm font-medium capitalize">{key}</span>
                <p className="text-3xl font-bold mt-1">{comparison.angle?.toFixed(1)}°</p>
                <p className="text-xs opacity-75">
                  Target: {comparison.target?.min}-{comparison.target?.max}°
                </p>
                <span className="mt-2 inline-block">
                  {comparison.status === 'optimal' ? '✅' : comparison.status === 'acceptable' ? '⚠️' : '❌'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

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
