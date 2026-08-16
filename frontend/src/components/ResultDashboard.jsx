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

// Helper function to count recommendation priorities
const countRecommendationsByPriority = (recs) => {
  if (!recs || recs.length === 0) return { high: 0, medium: 0, low: 0, total: 0 };
  const counts = { high: 0, medium: 0, low: 0, total: recs.length };
  recs.forEach((r) => {
    if (r.priority === 'high') counts.high++;
    else if (r.priority === 'medium') counts.medium++;
    else counts.low++;
  });
  return counts;
};

// Generate personalized adjustment schedule based on recommendations
const getAdjustmentSchedule = (recs, riderData) => {
  const { high, medium, low, total } = countRecommendationsByPriority(recs);
  const painAreas = riderData.painAreas || [];
  const hasPain = painAreas.length > 0;

  const schedule = [];

  // Phase 1: High priority adjustments
  if (high > 0) {
    const days = high <= 2 ? '1-3' : high <= 4 ? '1-4' : '1-7';
    schedule.push({
      phase: `Hari ${days}`,
      title: 'Implementasi Prioritas TINGGI',
      desc: `Terapkan ${high} perubahan prioritas tinggi untuk mengurangi nyeri dan meningkatkan komfort.`,
      items: recs.filter((r) => r.priority === 'high').map((r) => r.component),
    });
  }

  // Phase 2: Test period
  const testDay = high > 0 ? (high <= 2 ? '4' : '5') : '1';
  schedule.push({
    phase: `Hari ${testDay}-7`,
    title: 'Test Ride & Monitor',
    desc: 'Test ride selama 30-45 menit. Catat ketidaknyamanan, nyeri, atau perubahan performa.',
    items: painAreas.length > 0
      ? painAreas.map((p) => `Monitor ${p.replace('_', ' ')}`)
      : ['Monitor kenyamanan keseluruhan'],
  });

  // Phase 3: Medium priority
  if (medium > 0) {
    schedule.push({
      phase: 'Hari 7-14',
      title: 'Fine-tune Prioritas SEDANG',
      desc: hasPain ? 'Jika belum merasa perbaikan, lanjutkan ke perubahan prioritas sedang.' : 'Optimalkan pengaturan untuk performa maksimal.',
      items: recs.filter((r) => r.priority === 'medium').map((r) => r.component),
    });
  }

  // Phase 4: Low priority
  if (low > 0) {
    schedule.push({
      phase: 'Hari 14+',
      title: 'Fine-tuning Prioritas RENDAH',
      desc: 'Perbaikan detail untuk optimasi akhir. Lakukan secara bertahap.',
      items: recs.filter((r) => r.priority === 'low').map((r) => r.component),
    });
  }

  // If no recommendations, generic message
  if (total === 0) {
    schedule.push({
      phase: 'Hari 1-7',
      title: 'Break-in Period',
      desc: 'Karena tidak ada rekomendasi spesifik, gunakan minggu ini untuk beradaptasi dengan posisi baru.',
      items: ['Monitor kenyamanan', 'Catat posisi yang tidak nyaman'],
    });
  }

  return schedule;
};

// Generate personalized re-assessment timeline
const getReassessmentTimeline = (riderData) => {
  const painAreas = riderData.painAreas || [];
  const hasPain = painAreas.length > 0;
  const purpose = riderData.purpose;
  const category = riderData.category;

  const timeline = [];

  // When to reassess
  if (hasPain) {
    timeline.push({
      timeframe: '1-2 bulan',
      reason: painAreas.length > 2
        ? 'Beberapa keluhan terdeteksi — prioritaskan pemantauan'
        : 'Keluhan masih ada — pantau perbaikan',
    });
  } else {
    if (purpose === 'performance') {
      timeline.push({
        timeframe: '2-3 bulan',
        reason: 'Untuk tujuan performa, beri cukup waktu untuk beradaptasi',
      });
    } else {
      timeline.push({
        timeframe: '3-6 bulan',
        reason: 'Konsumsi / comfort — perubahan biasanya stabil dalam 3-6 bulan',
      });
    }
  }

  // Distance-based triggers
  if (category === 'triathlon') {
    timeline.push({ timeframe: 'Setelah 300km', reason: 'Triathlon — jarak lebih pendek karena frekuensi tinggi' });
  } else if (category === 'mtb') {
    timeline.push({ timeframe: 'Setelah 500km', reason: 'MTB — variasi trail lebih kompleks' });
  } else {
    timeline.push({ timeframe: 'Setelah 750km', reason: 'Road/Gravel — jarak tempuh signifikan untuk adaptasi' });
  }

  timeline.push({
    timeframe: 'Jika keluhan baru muncul',
    reason: 'Jika merasa tidak nyaman, kebas, atau nyeri baru',
  });

  timeline.push({
    timeframe: 'Setelah upgrade komponen',
    reason: 'Ganti stem, saddle, atau handlebar — perlu penyesuaian ulang',
  });

  return timeline;
};

// Generate personalized warning signs based on pain areas
const getPersonalizedWarnings = (painAreas) => {
  const general = [
    'Kebasan atau kesemutan pada tangan/jari',
    'Penurunan performa signifikan (kelelahan lebih cepat)',
    'Nyeri yang persisten meskipun sudah ada adjustment',
  ];

  const specific = {
    knee_front: [
      ' ❗ Nyeri di depan lutut yang memburuk saat startup atau climbing',
      ' ❗ Nyeri lutut yang terasa "menggigit" saat pedal stroke',
      ' ❗ Ketidaknyamanan saat transit dari kaki ke pedal',
    ],
    knee_side: [
      ' ❗ Nyeri samping lutut, terutama saat cornering atau sustained effort',
      ' ❗ Ketegangan di pinggang lutut saat jalan flat',
    ],
    lower_back: [
      ' ❗ Nyeri / ketegangan di pinggang bawah yang memburuk setelah 30+ menit',
      ' ❗ Kesusahan membungkuk / melengkungkan punggung',
      ' ❗ Nyeri yang meradiasi ke perut atau panggul',
    ],
    neck: [
      ' ❗ Kebasan leher, terutama di akhir ride',
      ' ❗ Sakit kepala yang tidak biasual',
      ' ❗ Ketegangan di bahu yang tidak kunjung ilang',
    ],
    saddle: [
      ' ❗ Tekanan genital yang berlebihan',
      ' ❗ Keean / luka pada area kontak saddle',
      ' ❗ Nyeri yang hilang setelah turun dari sepeda',
    ],
    hand: [
      ' ❗ Kebasan, kesemutan di tangan/jari saat menggenggam handlebar',
      ' ❗ Nyeri di tengah jari saat jalan berbatu',
      ' ❗ Hilangnya sensasi di jari kaki',
    ],
    foot: [
      ' ❗ Kebasan atau nyeri telapak kaki',
      ' ❗ Hot spot / luka kecil di dalam sepatu',
      ' ❗ Kesulitan menggerakkan jari saat pedal',
    ],
  };

  const allWarnings = [...general];
  painAreas.forEach((area) => {
    if (specific[area]) {
      allWarnings.push(...specific[area]);
    }
  });

  return allWarnings;
};

// Generate quick wins (high impact, immediate adjustments)
const getQuickWins = (recs) => {
  const quickWinIds = ['saddle_height', 'saddle_setback', 'handlebar_drop', 'stem_length', 'saddle_tilt'];
  const quickWins = recs
    .filter((r) => quickWinIds.includes(r.id))
    .sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return (priorityOrder[a.priority] || 99) - (priorityOrder[b.priority] || 99);
    })
    .slice(0, 4);

  return quickWins;
};

// Generate adaptation tips based on specific adjustments
const getAdaptationTips = (recs) => {
  const tips = [];

  const hasSaddleHeight = recs.some((r) => r.id === 'saddle_height');
  if (hasSaddleHeight) {
    tips.push({
      adjustment: 'Saddle Height',
      tip: 'Minggu pertama: kaki terasa lebih panjang. Turunkan power 10-15% dan fokus pada kenyamanan.',
    });
  }

  const hasHandlebarDrop = recs.some((r) => r.id === 'handlebar_drop');
  if (hasHandlebarDrop) {
    tips.push({
      adjustment: 'Handlebar Drop',
      tip: 'Hari pertama: punggung dan bahu mungkin kaku. Mulakan dengan ride pendek (15-20min) dan naikkan secara bertahap.',
    });
  }

  const hasStemLength = recs.some((r) => r.id === 'stem_length');
  if (hasStemLength) {
    tips.push({
      adjustment: 'Stem Length',
      tip: 'Posisi reach yang baru — beri 2-3 hari untuk beradaptasi. Jika tidak nyaman, turunkan atau perpendekkan secara bertahap.',
    });
  }

  const hasSaddleSetback = recs.some((r) => r.id === 'saddle_setback');
  if (hasSaddleSetback) {
    tips.push({
      adjustment: 'Saddle Setback',
      tip: 'Perubahan ini mempengaruhi leverage dan stabilitas. Test dengan cadence tinggi (80-90 rpm) untuk merasa perbedaannya.',
    });
  }

  if (tips.length === 0) {
    tips.push({
      adjustment: 'Semua',
      tip: 'Beradaptasi dengan perubahan posisi biasanya membutuhkan 5-7 hari. Jika merasa tidak nyaman, turunkan intensity dan jarak sementara.',
    });
  }

  return tips;
};

// Generate milestone checklist
const getMilestoneChecklist = (recs) => {
  const { high, medium, low } = countRecommendationsByPriority(recs);
  const total = high + medium + low;

  return [
    {
      time: '1-3 hari pertama',
      title: 'Adaptasi Awal',
      desc: 'Fokus pada comfort, bukan performa. Rasa tidak nyaman ringan adalah normal.',
      check: 'Riding tanpa nyeri / ketegangan',
    },
    {
      time: '1 minggu',
      title: 'Kenyamanan Dasar',
      desc: `Evaluasi ${high > 0 ? high : total} perubahan utama. Harus ada perasaan lebih lega / sedikit nyeri.`,
      check: 'Nyeri berkurang atau hilang',
    },
    {
      time: '2-3 minggu',
      title: 'Ketahanan',
      desc: 'Panjangkan durasi ride. Posisi harus stabil tanpa kompensasi.',
      check: 'Ride 30-45 menit tanpa nyeri',
    },
    {
      time: '1 bulan',
      title: 'Stabilitas Penuh',
      desc: 'Posisi terasa alami. Performa bisa mulai dioptimalkan.',
      check: 'Nyaman untuk ride normal (60+ menit)',
    },
    {
      time: '3 bulan',
      title: 'Assessment Akhir',
      desc: 'Semua perubahan sudah full teradaptasi. Evaluasi jika butuh fine-tuning.',
      check: 'Tidak ada keluhan baru, performa optimal',
    },
  ];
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

              {/* Frame Size */}
              {summary?.frameSize && (
                <tr className="border-b bg-blue-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">📐</span>
                      <span className="font-semibold text-gray-800">Frame Size</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center text-gray-600">-</td>
                  <td className="py-3 px-4 text-center">
                    <span className="font-bold text-blue-600">
                      {summary.frameSize.value} {summary.frameSize.unit}
                    </span>
                    {summary.frameSize.sizeLabel && (
                      <span className="ml-2 text-xs text-gray-500">({summary.frameSize.sizeLabel})</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center text-gray-400">-</td>
                  <td className="py-3 px-4 text-center text-blue-600 font-semibold">Referensi</td>
                </tr>
              )}

              {/* Handlebar Width */}
              {summary?.handlebarWidth && (
                <tr className="border-b bg-blue-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">Handlebar</span>
                      <span className="font-semibold text-gray-800">Lebar Stang</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center text-gray-600">-</td>
                  <td className="py-3 px-4 text-center">
                    <span className="font-bold text-blue-600">
                      {summary.handlebarWidth.value} {summary.handlebarWidth.unit}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center text-gray-400">-</td>
                  <td className="py-3 px-4 text-center text-blue-600 font-semibold">Referensi</td>
                </tr>
              )}

              {/* Stem from Torso */}
              {summary?.stemFromTorso && (
                <tr className="border-b bg-blue-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">📏</span>
                      <span className="font-semibold text-gray-800">Stem (dari Torso)</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center text-gray-600">-</td>
                  <td className="py-3 px-4 text-center">
                    <span className="font-bold text-blue-600">
                      {summary.stemFromTorso.min}-{summary.stemFromTorso.max} {summary.stemFromTorso.unit}
                    </span>
                    <span className="ml-2 text-xs text-gray-500">({summary.stemFromTorso.category})</span>
                  </td>
                  <td className="py-3 px-4 text-center text-gray-400">-</td>
                  <td className="py-3 px-4 text-center text-blue-600 font-semibold">Referensi</td>
                </tr>
              )}

              {/* Top Tube Target */}
              {summary?.topTubeTarget && (
                <tr className="border-b bg-blue-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">↔️</span>
                      <span className="font-semibold text-gray-800">Top Tube Target</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center text-gray-600">-</td>
                  <td className="py-3 px-4 text-center">
                    <span className="font-bold text-blue-600">
                      {summary.topTubeTarget.value} {summary.topTubeTarget.unit}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center text-gray-400">-</td>
                  <td className="py-3 px-4 text-center text-blue-600 font-semibold">Referensi</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Frame Geometry Comparison */}
      {summary?.frameComparison && summary.frameComparison.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">🚲 Perbandingan Frame</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Measurement</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Frame Anda</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Rekomendasi</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Selisih</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {summary.frameComparison.map((comp, idx) => (
                  <tr key={idx} className={`border-b ${
                    comp.status === 'optimal' ? 'bg-green-50' :
                    comp.status === 'acceptable' ? 'bg-yellow-50' : 'bg-red-50'
                  }`}>
                    <td className="py-3 px-4 font-semibold text-gray-800">{comp.measurement}</td>
                    <td className="py-3 px-4 text-center text-gray-600">{comp.user} {comp.unit}</td>
                    <td className="py-3 px-4 text-center text-blue-600 font-bold">{Math.round(comp.recommended)} {comp.unit}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`font-semibold ${
                        Math.abs(comp.diff) < 10 ? 'text-green-600' :
                        Math.abs(comp.diff) < 20 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {comp.diff > 0 ? '+' : ''}{comp.diff} {comp.unit}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        comp.status === 'optimal' ? 'bg-green-100 text-green-800' :
                        comp.status === 'acceptable' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {comp.status === 'optimal' ? '✅ Optimal' :
                         comp.status === 'acceptable' ? '⚠️ Acceptable' : '❌ Perlu Adjustment'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-gray-500">
            💡 Jika frame geometry tidak sesuai, pertimbangkan untuk mengganti stem atau adjust saddle position untuk mengkompensasi.
          </p>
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
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          📋 Follow-up & Monitoring
          <span className="text-sm font-normal text-gray-500 ml-2">
            ({riderData.painAreas && riderData.painAreas.length > 0
              ? `Berdasarkan keluhan: ${riderData.painAreas.map((p) => p.replace('_', ' ')).join(', ')}`
              : 'Personalized berdasarkan profil Anda'})
          </span>
        </h3>

        {/* Adjustment Schedule */}
        <div className="mb-6">
          <h4 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
            ⏰ Jadwal Penyesuaian ({getAdjustmentSchedule(recommendations, riderData).length} fase)
          </h4>
          <div className="space-y-3">
            {getAdjustmentSchedule(recommendations, riderData).map((phase, idx) => (
              <div key={idx} className={`p-3 rounded-lg border-l-4 ${
                idx === 0 ? 'border-blue-500 bg-blue-50' :
                idx === 1 ? 'border-gray-400 bg-gray-50' :
                idx === 2 ? 'border-orange-500 bg-orange-50' :
                'border-purple-500 bg-purple-50'
              }`}>
                <div className="flex items-baseline gap-3">
                  <span className={`text-sm font-bold min-w-[50px] ${
                    idx === 0 ? 'text-blue-700' :
                    idx === 1 ? 'text-gray-600' :
                    idx === 2 ? 'text-orange-700' :
                    'text-purple-700'
                  }`}>{phase.phase}</span>
                  <h5 className="font-semibold text-gray-800">{phase.title}</h5>
                </div>
                <p className={`text-sm mt-1 ${
                  idx === 0 ? 'text-blue-700' :
                  idx === 1 ? 'text-gray-600' :
                  idx === 2 ? 'text-orange-700' :
                  'text-purple-700'
                }`}>{phase.desc}</p>
                {phase.items && phase.items.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {phase.items.map((item, i) => (
                      <span key={i} className={`text-xs px-2 py-0.5 rounded-full ${
                        idx === 0 ? 'bg-blue-100 text-blue-800' :
                        idx === 1 ? 'bg-gray-200 text-gray-700' :
                        idx === 2 ? 'bg-orange-100 text-orange-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                        {item}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Milestone Tracking */}
        <div className="mb-6">
          <h4 className="font-semibold text-green-800 mb-3">🏁 Milestone Tracking</h4>
          <div className="space-y-3">
            {getMilestoneChecklist(recommendations, riderData).map((milestone, idx) => (
              <div key={idx} className="border-l-2 border-green-200 pl-4">
                <div className="flex items-baseline gap-3">
                  <span className="text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded">
                    {milestone.time}
                  </span>
                  <h5 className="font-semibold text-gray-800">{milestone.title}</h5>
                </div>
                <p className="text-sm text-gray-600 mt-1">{milestone.desc}</p>
                <p className="text-xs text-gray-500 mt-1">✓ Cek: <strong>{milestone.check}</strong></p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Wins */}
        {getQuickWins(recommendations).length > 0 && (
          <div className="mb-6">
            <h4 className="font-semibold text-yellow-800 mb-3 flex items-center gap-2">
              🔥 Quick Wins — Implementasi Langsung
              <span className="text-xs text-gray-500 font-normal">
                (impact tinggi, effort rendah)
              </span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {getQuickWins(recommendations).map((rec, idx) => (
                <div key={idx} className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-yellow-800">{rec.component}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      rec.priority === 'high' ? 'bg-red-100 text-red-800' :
                      rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-orange-100 text-orange-800'
                    }`}>
                      {rec.priority === 'high' ? 'TINGGI' : rec.priority === 'medium' ? 'SEDANG' : 'RENDAH'}
                    </span>
                  </div>
                  <p className="text-sm text-yellow-700 mt-1">{rec.instructions}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Adaptation Tips */}
        <div className="mb-6">
          <h4 className="font-semibold text-indigo-800 mb-3">💡 Tips Adaptasi</h4>
          <div className="space-y-2">
            {getAdaptationTips(recommendations).map((tip, idx) => (
              <div key={idx} className="p-3 bg-indigo-50 rounded-lg">
                <span className="font-semibold text-indigo-700 text-sm">{tip.adjustment}:</span>
                <p className="text-sm text-indigo-800 mt-0.5">{tip.tip}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Re-Assessment */}
        <div className="mb-6">
          <h4 className="font-semibold text-emerald-800 mb-3">🔄 Re-Assessment</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {getReassessmentTimeline(riderData).map((item, idx) => (
              <div key={idx} className="p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                <div className="flex items-baseline justify-between">
                  <span className="font-bold text-emerald-700 text-sm">{item.timeframe}</span>
                </div>
                <p className="text-xs text-emerald-700 mt-1">{item.reason}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Warning Signs */}
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <h4 className="font-semibold text-red-800 mb-2 flex items-center gap-2">
            ⚠️ Tanda Bahaya — Hentikan & Evaluasi Ulang
          </h4>
          <ul className="text-sm text-red-700 space-y-1.5">
            {getPersonalizedWarnings(riderData.painAreas).map((warning, idx) => (
              <li key={idx} className="flex items-start">
                <span className="text-red-500 mr-1">⚠️</span>
                <span>{warning}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-red-600">
            Jika tanda-tanda ini muncul: hentikan riding selama 24-48 jam. Jika berlanjut, konsultasi dengan fisioterapis atau bike fitter profesional.
          </p>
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
