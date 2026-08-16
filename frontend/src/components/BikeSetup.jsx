import { BIKE_CATEGORIES, PURPOSE_TYPES } from '../utils/constants';

export default function BikeSetup({ data, onChange }) {
  const handleChange = (field, value) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-3xl">🚴</span> Pengaturan Sepeda
      </h2>

      {/* Bike Category */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Kategori Sepeda</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(BIKE_CATEGORIES).map(([key, category]) => (
            <button
              key={key}
              onClick={() => handleChange('category', key)}
              className={`p-4 rounded-xl border-2 transition-all ${
                data.category === key
                  ? 'border-blue-500 bg-blue-50 shadow-md'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <span className="text-4xl block mb-2">{category.icon}</span>
              <span className="font-semibold text-gray-800">{category.name}</span>
              <span className="block text-xs text-gray-500 mt-1">{category.position}</span>
            </button>
          ))}
        </div>

        {data.category && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold text-gray-700 mb-2">Karakteristik {BIKE_CATEGORIES[data.category].name}</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Saddle Height:</span>
                <span className="ml-2 font-semibold">{BIKE_CATEGORIES[data.category].saddleHeightFactor * 100}% inseam</span>
              </div>
              <div>
                <span className="text-gray-600">Setback:</span>
                <span className="ml-2 font-semibold">{BIKE_CATEGORIES[data.category].setbackRatio * 100}% SH</span>
              </div>
              <div>
                <span className="text-gray-600">Drop:</span>
                <span className="ml-2 font-semibold">{BIKE_CATEGORIES[data.category].handlebarDrop.min}-{BIKE_CATEGORIES[data.category].handlebarDrop.max} cm</span>
              </div>
              <div>
                <span className="text-gray-600">Hip Angle:</span>
                <span className="ml-2 font-semibold">{BIKE_CATEGORIES[data.category].hipAngle.min}-{BIKE_CATEGORIES[data.category].hipAngle.max}°</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Purpose */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Tujuan Bersepeda</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(PURPOSE_TYPES).map(([key, purpose]) => (
            <button
              key={key}
              onClick={() => handleChange('purpose', key)}
              className={`p-4 rounded-xl border-2 transition-all text-left ${
                data.purpose === key
                  ? 'border-blue-500 bg-blue-50 shadow-md'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <span className="text-3xl block mb-2">{purpose.icon}</span>
              <span className="font-semibold text-gray-800">{purpose.name}</span>
              <div className="mt-2 text-xs text-gray-500">
                <div>Knee Angle: {purpose.kneeAngle.min}-{purpose.kneeAngle.max}°</div>
                <div>Hip Angle: {purpose.hipAngle.min}-{purpose.hipAngle.max}°</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Current Setup (Optional) */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Pengaturan Saat Ini (Opsional)</h3>
        <p className="text-sm text-gray-500 mb-4">
          Jika diketahui, masukkan pengaturan sepeda saat ini untuk perbandingan yang lebih akurat
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Saddle Height (cm)
            </label>
            <input
              type="number"
              value={data.currentSaddleHeight || ''}
              onChange={(e) => handleChange('currentSaddleHeight', parseFloat(e.target.value) || '')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="72"
              step="0.1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Saddle Setback (cm)
            </label>
            <input
              type="number"
              value={data.currentSetback || ''}
              onChange={(e) => handleChange('currentSetback', parseFloat(e.target.value) || '')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="5.8"
              step="0.1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Stem Length (mm)
            </label>
            <input
              type="number"
              value={data.currentStemLength || ''}
              onChange={(e) => handleChange('currentStemLength', parseInt(e.target.value) || '')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="110"
              step="5"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Handlebar Drop (cm)
            </label>
            <input
              type="number"
              value={data.currentDrop || ''}
              onChange={(e) => handleChange('currentDrop', parseFloat(e.target.value) || '')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="10"
              step="0.5"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Crank Length (mm)
            </label>
            <input
              type="number"
              value={data.currentCrankLength || ''}
              onChange={(e) => handleChange('currentCrankLength', parseInt(e.target.value) || '')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="170"
              step="2.5"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Saddle Tilt (°)
            </label>
            <input
              type="number"
              value={data.currentTilt || ''}
              onChange={(e) => handleChange('currentTilt', parseInt(e.target.value) || '')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="0"
              min="-5"
              max="5"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
