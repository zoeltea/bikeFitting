// Bike Fitting Constants & Ranges

export const BIKE_CATEGORIES = {
  road: {
    name: 'Road',
    icon: '🚴',
    saddleHeightFactor: 1.02,
    setbackRatio: 0.09,
    handlebarDrop: { min: 8, max: 12 },
    hipAngle: { min: 85, max: 90 },
    position: 'Aggressive',
  },
  gravel: {
    name: 'Gravel',
    icon: '🪨',
    saddleHeightFactor: 1.00,
    setbackRatio: 0.11,
    handlebarDrop: { min: 4, max: 8 },
    hipAngle: { min: 90, max: 95 },
    position: 'Semi-Upright',
  },
  mtb: {
    name: 'MTB',
    icon: '🏔️',
    saddleHeightFactor: 0.98,
    setbackRatio: 0.07,
    handlebarDrop: { min: 0, max: 4 },
    hipAngle: { min: 95, max: 100 },
    position: 'Upright',
  },
  triathlon: {
    name: 'Triathlon',
    icon: '🏁',
    saddleHeightFactor: 1.03,
    setbackRatio: 0.13,
    handlebarDrop: { min: 12, max: 18 },
    hipAngle: { min: 80, max: 85 },
    position: 'Super Aero',
  },
};

export const PURPOSE_TYPES = {
  performance: {
    name: 'Performa',
    icon: '⚡',
    saddleHeightAdjust: 1.02,
    kneeAngle: { min: 145, max: 150 },
    hipAngle: { min: 85, max: 90 },
    shoulderAngle: { min: 60, max: 70 },
  },
  comfort: {
    name: 'Kenyamanan',
    icon: '🛋️',
    saddleHeightAdjust: 0.98,
    kneeAngle: { min: 140, max: 145 },
    hipAngle: { min: 90, max: 95 },
    shoulderAngle: { min: 75, max: 85 },
  },
  injury: {
    name: 'Cedera (Recovery)',
    icon: '🩹',
    saddleHeightAdjust: 1.00,
    kneeAngle: { min: 142, max: 148 },
    hipAngle: { min: 88, max: 93 },
    shoulderAngle: { min: 80, max: 90 },
  },
};

export const PAIN_AREAS = [
  { id: 'knee_front', name: 'Lutut Depan (Anterior)', icon: '🦵' },
  { id: 'knee_back', name: 'Lutut Belakang (Posterior)', icon: '🦵' },
  { id: 'lower_back', name: 'Punggung Bawah', icon: '🔙' },
  { id: 'upper_back', name: 'Punggung Atas', icon: '🔙' },
  { id: 'shoulder', name: 'Bahu', icon: '💪' },
  { id: 'neck', name: 'Leher', icon: '🧘' },
  { id: 'hip', name: 'Pinggul', icon: '🦴' },
  { id: 'hand', name: 'Telapak Tangan', icon: '✋' },
  { id: 'saddle', name: 'Sadel', icon: '🪑' },
  { id: 'hamstring', name: 'Hamstring', icon: '🦵' },
  { id: 'it_band', name: 'IT Band', icon: '🦵' },
  { id: 'achilles', name: 'Achilles', icon: '🦶' },
];

export const SEVERITY_LEVELS = {
  light: { name: 'Ringan', color: 'yellow', adjustFactor: 0.5 },
  moderate: { name: 'Sedang', color: 'orange', adjustFactor: 1.0 },
  severe: { name: 'Berat', color: 'red', adjustFactor: 1.5 },
};

export const DURATION_TYPES = {
  acute: { name: 'Akut (<2 minggu)', factor: 1.0 },
  chronic: { name: 'Kronis (>2 minggu)', factor: 1.5 },
};

export const ANGLE_RANGES = {
  knee: { optimal: { min: 145, max: 150 }, acceptable: { min: 140, max: 155 } },
  hip: { optimal: { min: 85, max: 95 }, acceptable: { min: 80, max: 100 } },
  ankle: { optimal: { min: 15, max: 25 }, acceptable: { min: 10, max: 30 } },
  shoulder: { optimal: { min: 65, max: 80 }, acceptable: { min: 60, max: 90 } },
};

export const CADENCE_ZONES = {
  grinding: { min: 0, max: 60, label: 'Grinding', color: 'red', risk: 'Tinggi' },
  low: { min: 60, max: 70, label: 'Low', color: 'orange', risk: 'Sedang' },
  acceptable: { min: 70, max: 80, label: 'Acceptable', color: 'yellow', risk: 'Rendah' },
  optimal: { min: 80, max: 95, label: 'Optimal', color: 'green', risk: 'Minimal' },
  spinning: { min: 95, max: 110, label: 'Spinning', color: 'blue', risk: 'Rendah' },
  overspin: { min: 110, max: 999, label: 'Overspin', color: 'purple', risk: 'Sedang' },
};

export const POWER_ZONES = {
  z1: { name: 'Recovery', min: 0, max: 0.55, description: 'Active Recovery' },
  z2: { name: 'Endurance', min: 0.56, max: 0.75, description: 'Aerobic Base' },
  z3: { name: 'Tempo', min: 0.76, max: 0.90, description: 'Tempo/Sweet Spot' },
  z4: { name: 'Threshold', min: 0.91, max: 1.05, description: 'Lactate Threshold' },
  z5: { name: 'VO2 Max', min: 1.06, max: 1.20, description: 'VO2 Max' },
  z6: { name: 'Anaerobic', min: 1.21, max: 1.50, description: 'Anaerobic Capacity' },
};
