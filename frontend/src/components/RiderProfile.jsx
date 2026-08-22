import { useState } from 'react';
import { calculateSaddleHeight } from '../utils/calculations';

export default function RiderProfile({ data, onChange }) {
  const [showFrameGeometry, setShowFrameGeometry] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    height: '',
    weight: '',
    inseam: '',
    torsoLength: '',
    armLength: '',
    shoulderWidth: '',
    age: '',
    frameGeometry: {
      effectiveTopTube: '',
      headTube: '',
      seatTubeAngle: '',
      headTubeAngle: '',
      stack: '',
      reach: '',
    },
    ...data,
  });

  const handleChange = (field, value) => {
    const newData = { ...formData, [field]: value };
    setFormData(newData);
    onChange(newData);
  };

  const handleFrameGeometryChange = (field, value) => {
    const newFrameGeometry = { ...formData.frameGeometry, [field]: value };
    const newData = { ...formData, frameGeometry: newFrameGeometry };
    setFormData(newData);
    onChange(newData);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-3xl">👤</span> Profil Pengendara
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Name */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nama
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            placeholder="Masukkan nama"
          />
        </div>

        {/* Height */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tinggi Badan (cm)
          </label>
          <input
            type="number"
            value={formData.height}
            onChange={(e) => handleChange('height', parseFloat(e.target.value) || '')}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            placeholder="175"
            min="100"
            max="250"
          />
        </div>

        {/* Weight */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Berat Badan (kg)
          </label>
          <input
            type="number"
            value={formData.weight}
            onChange={(e) => handleChange('weight', parseFloat(e.target.value) || '')}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            placeholder="70"
            min="30"
            max="200"
          />
        </div>

        {/* Inseam */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Inseam (cm) *
            <span className="text-gray-500 text-xs ml-1">(Jarak selangkangan ke lantai)</span>
          </label>
          <input
            type="number"
            value={formData.inseam}
            onChange={(e) => handleChange('inseam', parseFloat(e.target.value) || '')}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            placeholder="82"
            min="50"
            max="120"
          />
          <p className="text-xs text-gray-500 mt-1">
            Cara ukur: Berdiri tegak, ukur dari selangkangan ke lantai
          </p>
        </div>

        {/* Age */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Usia (tahun)
          </label>
          <input
            type="number"
            value={formData.age}
            onChange={(e) => handleChange('age', parseInt(e.target.value) || '')}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            placeholder="30"
            min="10"
            max="100"
          />
        </div>

        {/* Torso Length */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Panjang Torso (cm)
            <span className="text-gray-500 text-xs ml-1">(Bahu ke pinggul)</span>
          </label>
          <input
            type="number"
            value={formData.torsoLength}
            onChange={(e) => handleChange('torsoLength', parseFloat(e.target.value) || '')}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            placeholder="55"
            min="30"
            max="80"
          />
        </div>

        {/* Arm Length */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Panjang Lengan (cm)
            <span className="text-gray-500 text-xs ml-1">(Bahu ke pergelangan)</span>
          </label>
          <input
            type="number"
            value={formData.armLength}
            onChange={(e) => handleChange('armLength', parseFloat(e.target.value) || '')}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            placeholder="60"
            min="40"
            max="80"
          />
        </div>

        {/* Shoulder Width */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Lebar Bahu (cm)
          </label>
          <input
            type="number"
            value={formData.shoulderWidth}
            onChange={(e) => handleChange('shoulderWidth', parseFloat(e.target.value) || '')}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            placeholder="42"
            min="30"
            max="60"
          />
        </div>
      </div>

      {/* Frame Geometry - Optional */}
      <div className="mt-6 border-t pt-4">
        <button
          type="button"
          onClick={() => setShowFrameGeometry(!showFrameGeometry)}
          className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          <span>{showFrameGeometry ? '▼' : '▶'}</span>
          🚲 Data Frame (Opsional)
          <span className="text-gray-400 text-xs">- Untuk perbandingan dengan rekomendasi</span>
        </button>

        {showFrameGeometry && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Effective Top Tube (mm)
              </label>
              <input
                type="number"
                value={formData.frameGeometry.effectiveTopTube}
                onChange={(e) => handleFrameGeometryChange('effectiveTopTube', parseFloat(e.target.value) || '')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-sm"
                placeholder="540"
                min="400"
                max="700"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Head Tube (mm)
              </label>
              <input
                type="number"
                value={formData.frameGeometry.headTube}
                onChange={(e) => handleFrameGeometryChange('headTube', parseFloat(e.target.value) || '')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-sm"
                placeholder="150"
                min="80"
                max="250"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Seat Tube Angle (°)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.frameGeometry.seatTubeAngle}
                onChange={(e) => handleFrameGeometryChange('seatTubeAngle', parseFloat(e.target.value) || '')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-sm"
                placeholder="73.5"
                min="70"
                max="80"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Head Tube Angle (°)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.frameGeometry.headTubeAngle}
                onChange={(e) => handleFrameGeometryChange('headTubeAngle', parseFloat(e.target.value) || '')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-sm"
                placeholder="73"
                min="65"
                max="78"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Stack (mm)
              </label>
              <input
                type="number"
                value={formData.frameGeometry.stack}
                onChange={(e) => handleFrameGeometryChange('stack', parseFloat(e.target.value) || '')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-sm"
                placeholder="550"
                min="400"
                max="700"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reach (mm)
              </label>
              <input
                type="number"
                value={formData.frameGeometry.reach}
                onChange={(e) => handleFrameGeometryChange('reach', parseFloat(e.target.value) || '')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-sm"
                placeholder="380"
                min="300"
                max="500"
              />
            </div>
            <p className="text-xs text-gray-500 md:col-span-2">
              Data ini dapat ditemukan di spesifikasi frame sepeda Anda atau di situs produsen
            </p>
          </div>
        )}
      </div>

      {/* Measurement Guide */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h3 className="font-semibold text-blue-800 mb-2">📐 Panduan Pengukuran</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• <strong>Inseam:</strong> Berdiri tegak, ukur dari selangkangan ke lantai (tanpa sepatu)</li>
          <li>• <strong>Torso:</strong> Ukur dari tulang bahu (acromion) ke tulang pinggul (iliac crest)</li>
          <li>• <strong>Lengan:</strong> Ukur dari tulang bahu ke pergelangan tangan</li>
          <li>• <strong>Bahu:</strong> Ukur lebar dari ujung bahu kiri ke kanan</li>
        </ul>
      </div>

      {/* Summary */}
      {formData.inseam && (
        <div className="mt-4 p-4 bg-green-50 rounded-lg">
          <h3 className="font-semibold text-green-800 mb-2">📊 Ringkasan</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Inseam:</span>
              <span className="ml-2 font-semibold">{formData.inseam} cm</span>
            </div>
            <div>
              <span className="text-gray-600">Tinggi:</span>
              <span className="ml-2 font-semibold">{formData.height || '-'} cm</span>
            </div>
            <div>
              <span className="text-gray-600">Berat:</span>
              <span className="ml-2 font-semibold">{formData.weight || '-'} kg</span>
            </div>
            <div>
              <span className="text-gray-600">BMI:</span>
              <span className="ml-2 font-semibold">
                {formData.height && formData.weight
                  ? (formData.weight / ((formData.height / 100) ** 2)).toFixed(1)
                  : '-'}
              </span>
            </div>
          </div>

          {/* Live LeMond saddle height preview */}
          <div className="mt-4 p-4 bg-white rounded-lg border border-green-200">
            <h4 className="font-semibold text-gray-800 mb-2">🚲 Estimasi Tinggi Sadel (Metode LeMond)</h4>
            <p className="text-sm text-gray-700">
              Tinggi sadel awal ≈{' '}
              <strong className="text-lg text-green-700">
                {calculateSaddleHeight(parseFloat(formData.inseam), 'road', 'performance').value} cm
              </strong>{' '}
              <span className="text-gray-500 text-xs">
                (dari center bottom bracket ke permukaan atas sadel)
              </span>
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Rumus: Inseam × 0.883 = {formData.inseam} × 0.883. Ini titik awal — validasi dengan
              sudut lutut <strong>25°–35°</strong> (statis, pedal terbawah) atau{' '}
              <strong>33°–43°</strong> (dinamis via analisis video). Sesuaikan bertahap ±2 mm.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
