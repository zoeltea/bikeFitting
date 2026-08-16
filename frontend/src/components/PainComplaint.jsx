import { PAIN_AREAS, SEVERITY_LEVELS, DURATION_TYPES } from '../utils/constants';
import { getPainRecommendations } from '../utils/painRecommendations';

export default function PainComplaint({ data, onChange }) {
  const handleChange = (field, value) => {
    onChange({ ...data, [field]: value });
  };

  const togglePainArea = (areaId) => {
    const current = data.painAreas || [];
    const updated = current.includes(areaId)
      ? current.filter((a) => a !== areaId)
      : [...current, areaId];
    handleChange('painAreas', updated);
  };

  const recommendations = data.painAreas?.length > 0
    ? data.painAreas.map((area) => ({
        area,
        ...getPainRecommendations(area, data.severity || 'light'),
      }))
    : [];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-3xl">🩺</span> Keluhan & Nyeri
      </h2>

      {/* Pain Areas */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Area Nyeri (jika ada)</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {PAIN_AREAS.map((area) => (
            <button
              key={area.id}
              onClick={() => togglePainArea(area.id)}
              className={`p-3 rounded-xl border-2 transition-all text-left ${
                data.painAreas?.includes(area.id)
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <span className="text-2xl block mb-1">{area.icon}</span>
              <span className="text-sm font-medium text-gray-700">{area.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Severity & Duration */}
      {data.painAreas?.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Severity */}
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Tingkat Keparahan</h3>
            <div className="space-y-2">
              {Object.entries(SEVERITY_LEVELS).map(([key, level]) => (
                <label
                  key={key}
                  className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition ${
                    data.severity === key
                      ? `border-${level.color}-500 bg-${level.color}-50`
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="severity"
                    value={key}
                    checked={data.severity === key}
                    onChange={() => handleChange('severity', key)}
                    className="mr-3"
                  />
                  <span className={`w-3 h-3 rounded-full bg-${level.color}-500 mr-3`}></span>
                  <span className="font-medium text-gray-700">{level.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Durasi</h3>
            <div className="space-y-2">
              {Object.entries(DURATION_TYPES).map(([key, duration]) => (
                <label
                  key={key}
                  className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition ${
                    data.duration === key
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="duration"
                    value={key}
                    checked={data.duration === key}
                    onChange={() => handleChange('duration', key)}
                    className="mr-3"
                  />
                  <span className="font-medium text-gray-700">{duration.name}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Additional Notes */}
      {data.painAreas?.length > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Keterangan Tambahan</h3>
          <textarea
            value={data.notes || ''}
            onChange={(e) => handleChange('notes', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            rows={3}
            placeholder="Deskripsikan nyeri lebih detail (kapan terjadi, aktivitas yang memicu, dll)"
          />
        </div>
      )}

      {/* Pain Recommendations Preview */}
      {recommendations.length > 0 && (
        <div className="border-t pt-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">
            💡 Rekomendasi Awal Berdasarkan Keluhan
          </h3>
          <div className="space-y-4">
            {recommendations.map((rec, index) => (
              <div key={index} className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <h4 className="font-semibold text-yellow-800 mb-2">
                  {PAIN_AREAS.find((a) => a.id === rec.area)?.icon}{' '}
                  {PAIN_AREAS.find((a) => a.id === rec.area)?.name}
                </h4>

                {/* Causes */}
                <div className="mb-3">
                  <span className="text-sm font-medium text-gray-700">Kemungkinan Penyebab:</span>
                  <ul className="mt-1 text-sm text-gray-600 list-disc list-inside">
                    {rec.causes.slice(0, 2).map((cause, i) => (
                      <li key={i}>{cause}</li>
                    ))}
                  </ul>
                </div>

                {/* Adjustments */}
                <div>
                  <span className="text-sm font-medium text-gray-700">Penyesuaian yang Direkomendasikan:</span>
                  <div className="mt-2 space-y-1">
                    {rec.adjustments.filter((a) => a.priority === 'high').map((adj, i) => (
                      <div key={i} className="flex items-center text-sm">
                        <span className="w-2 h-2 rounded-full bg-red-500 mr-2"></span>
                        <span className="font-medium">{adj.component}:</span>
                        <span className="ml-1">{adj.action} {adj.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Severity Advice */}
                {data.severity && (
                  <div className="mt-3 p-2 bg-white rounded text-sm">
                    <span className="font-medium">Saran: </span>
                    <span>{rec.severityAdvice}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Pain Selected */}
      {(!data.painAreas || data.painAreas.length === 0) && (
        <div className="text-center py-8 text-gray-500">
          <span className="text-4xl block mb-2">✅</span>
          <p>Pilih area nyeri jika ada keluhan</p>
          <p className="text-sm mt-1">Jika tidak ada nyeri, lanjut ke langkah berikutnya</p>
        </div>
      )}
    </div>
  );
}
