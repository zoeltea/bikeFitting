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
                <span className="ml-2 font-semibold">{BIKE_CATEGORIES[data.category].angles.hip.min}-{BIKE_CATEGORIES[data.category].angles.hip.max}°</span>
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
                <div>Sudut disesuaikan untuk posisi lebih {purpose.name === 'Performa' ? 'agresif' : purpose.name === 'Kenyamanan' ? 'tegak' : 'aman'}</div>
              </div>
            </button>
          ))}
        </div>

        {data.category && data.purpose && (() => {
          const cat = BIKE_CATEGORIES[data.category];
          const pur = PURPOSE_TYPES[data.purpose];
          const adj = pur.angleAdjust || {};
          const ppAdj = pur.pedalPositionAdjust || {};
          const pp = cat.pedalPositions || {};
          return (
            <div className="mt-4 space-y-3">
              {/* Pedal Position Ranges (Research-based) */}
              <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                <h4 className="font-semibold text-amber-800 mb-2">🎯 Target Posisi Pedal ({pur.name})</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {[
                    { key: 'knee', label: 'Knee @6 o\'clock (BDC)', icon: '⬇️', desc: 'Saddle height' },
                    { key: 'hip', label: 'Hip @12 o\'clock (TDC)', icon: '⬆️', desc: 'Reach / saddle pos' },
                  ].map(({ key, label, icon, desc }) => {
                    const base = pp[key];
                    if (!base) return null;
                    const adjustment = ppAdj[key] || 0;
                    const finalMin = base.min + adjustment;
                    const finalMax = base.max + adjustment;
                    const changed = adjustment !== 0;
                    return (
                      <div key={key} className={`p-3 rounded-lg ${changed ? 'bg-white border border-amber-300' : 'bg-white/50'}`}>
                        <div className="flex items-center gap-2 text-amber-700 font-medium">
                          <span>{icon}</span> {label}
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">{desc}</div>
                        <div className="font-bold text-lg mt-1">
                          {changed && (
                            <span className="text-gray-400 line-through text-sm font-normal">{base.min}-{base.max}°</span>
                          )}{' '}
                          {finalMin}-{finalMax}°
                          {changed && (
                            <span className={`ml-1 text-xs font-normal ${adjustment > 0 ? 'text-amber-600' : 'text-blue-600'}`}>
                              ({adjustment > 0 ? '+' : ''}{adjustment}°)
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* General Angle Ranges */}
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-blue-800 mb-2">📐 Target Sudut Umum ({pur.name})</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  {['shoulder', 'hip', 'knee', 'ankle'].map((key) => {
                    const base = cat.angles[key];
                    const adjustment = adj[key] || 0;
                    const finalMin = base.min + adjustment;
                    const finalMax = base.max + adjustment;
                    const changed = adjustment !== 0;
                    return (
                      <div key={key} className={`p-2 rounded-lg ${changed ? 'bg-white border border-blue-300' : 'bg-gray-50'}`}>
                        <div className="text-gray-600 capitalize">{key}:</div>
                        <div className="font-semibold">
                          {changed && (
                            <span className="text-gray-400 line-through text-xs">{base.min}-{base.max}°</span>
                          )}{' '}
                          {finalMin}-{finalMax}°
                          {changed && (
                            <span className={`ml-1 text-xs ${adjustment > 0 ? 'text-blue-600' : 'text-orange-600'}`}>
                              ({adjustment > 0 ? '+' : ''}{adjustment}°)
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}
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
