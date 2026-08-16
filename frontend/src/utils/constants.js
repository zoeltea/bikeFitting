// Bike Fitting Constants & Ranges

export const BIKE_CATEGORIES = {
  road: {
    name: 'Road',
    icon: '🚴',
    saddleHeightFactor: 1.02,
    setbackRatio: 0.09,
    handlebarDrop: { min: 8, max: 12 },
    position: 'Aggressive',
    angles: {
      shoulder: { min: 60, max: 75 },
      arm: { min: 150, max: 170 },
      hip: { min: 85, max: 90 },
      knee: { min: 145, max: 150 },
      ankle: { min: 95, max: 125 },
      torso: { min: 40, max: 55 },
    },
  },
  gravel: {
    name: 'Gravel',
    icon: '🪨',
    saddleHeightFactor: 1.00,
    setbackRatio: 0.11,
    handlebarDrop: { min: 4, max: 8 },
    position: 'Semi-Upright',
    angles: {
      shoulder: { min: 65, max: 80 },
      arm: { min: 150, max: 170 },
      hip: { min: 90, max: 95 },
      knee: { min: 145, max: 150 },
      ankle: { min: 95, max: 125 },
      torso: { min: 45, max: 60 },
    },
  },
  mtb: {
    name: 'MTB',
    icon: '🏔️',
    saddleHeightFactor: 0.98,
    setbackRatio: 0.07,
    handlebarDrop: { min: 0, max: 4 },
    position: 'Upright',
    angles: {
      shoulder: { min: 70, max: 85 },
      arm: { min: 145, max: 165 },
      hip: { min: 95, max: 100 },
      knee: { min: 142, max: 148 },
      ankle: { min: 95, max: 125 },
      torso: { min: 50, max: 65 },
    },
  },
  triathlon: {
    name: 'Triathlon',
    icon: '🏁',
    saddleHeightFactor: 1.03,
    setbackRatio: 0.13,
    handlebarDrop: { min: 12, max: 18 },
    position: 'Super Aero',
    angles: {
      shoulder: { min: 55, max: 70 },
      arm: { min: 155, max: 175 },
      hip: { min: 80, max: 85 },
      knee: { min: 148, max: 155 },
      ankle: { min: 95, max: 125 },
      torso: { min: 35, max: 50 },
    },
  },
};

export const PURPOSE_TYPES = {
  performance: {
    name: 'Performa',
    icon: '⚡',
    saddleHeightAdjust: 1.02,
    angleAdjust: {
      shoulder: -5,
      hip: -3,
      knee: 3,
      torso: -5,
    },
  },
  comfort: {
    name: 'Kenyamanan',
    icon: '🛋️',
    saddleHeightAdjust: 0.98,
    angleAdjust: {
      shoulder: 5,
      hip: 5,
      knee: -3,
      torso: 5,
    },
  },
  injury: {
    name: 'Cedera (Recovery)',
    icon: '🩹',
    saddleHeightAdjust: 1.00,
    angleAdjust: {
      shoulder: 5,
      hip: 3,
      knee: 0,
      torso: 3,
    },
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
  ankle: { optimal: { min: 95, max: 125 }, acceptable: { min: 85, max: 135 } },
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
