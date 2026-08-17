// Bike Fitting Constants & Ranges
// Based on biomechanics research: BikeFittr, BikeFit Adviser, Millour 2019, DIDI.BIKE

// === PEDAL POSITION RANGES (Research-based) ===
// Knee angle @6 o'clock (BDC) = saddle height indicator
// Hip angle @12 o'clock (TDC) = reach/saddle position indicator

export const BIKE_CATEGORIES = {
  road: {
    name: 'Road',
    icon: '🚴',
    saddleHeightFactor: 1.02,
    setbackRatio: 0.09,
    handlebarDrop: { min: 8, max: 12 },
    position: 'Aggressive',
    pedalPositions: {
      knee: { min: 140, max: 150 },   // @6 o'clock BDC
      hip: { min: 45, max: 60 },       // @12 o'clock TDC
      ankle: { min: 95, max: 125 },    // general range
    },
    angles: {
      shoulder: { min: 65, max: 80 },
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
    pedalPositions: {
      knee: { min: 138, max: 148 },   // slightly lower than road
      hip: { min: 50, max: 65 },       // more upright than road
      ankle: { min: 95, max: 125 },
    },
    angles: {
      shoulder: { min: 68, max: 83 },
      arm: { min: 150, max: 170 },
      hip: { min: 90, max: 95 },
      knee: { min: 143, max: 148 },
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
    pedalPositions: {
      knee: { min: 135, max: 145 },   // lowest saddle
      hip: { min: 55, max: 70 },       // most upright
      ankle: { min: 95, max: 125 },
    },
    angles: {
      shoulder: { min: 72, max: 87 },
      arm: { min: 145, max: 165 },
      hip: { min: 95, max: 100 },
      knee: { min: 140, max: 145 },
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
    pedalPositions: {
      knee: { min: 145, max: 155 },   // highest saddle
      hip: { min: 50, max: 65 },       // aero but not too closed
      ankle: { min: 95, max: 125 },
    },
    angles: {
      shoulder: { min: 58, max: 73 },
      arm: { min: 155, max: 175 },
      hip: { min: 80, max: 85 },
      knee: { min: 148, max: 155 },
      ankle: { min: 95, max: 125 },
      torso: { min: 35, max: 50 },
    },
  },
};

// === PURPOSE ADJUSTMENTS ===
// Angle adjustments applied to base category ranges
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
    pedalPositionAdjust: {
      knee: 3,    // higher saddle → more knee extension at BDC
      hip: -5,    // more aggressive → closed hip at TDC
    },
  },
  endurance: {
    name: 'Endurance / Long Ride',
    icon: '🚴',
    saddleHeightAdjust: 1.01,
    angleAdjust: {
      shoulder: 0,
      hip: 2,
      knee: 1,
      torso: 2,
    },
    pedalPositionAdjust: {
      knee: 1,
      hip: 3,     // slightly more upright for comfort on long rides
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
    pedalPositionAdjust: {
      knee: -3,   // lower saddle → more knee flexion at BDC
      hip: 5,     // more upright → open hip at TDC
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
    pedalPositionAdjust: {
      knee: 0,    // neutral saddle
      hip: 5,     // open hip to reduce strain
    },
  },
};

// === PEDAL POSITION DEFINITIONS ===
export const PEDAL_POSITIONS = {
  tdc: { name: '12 O\'Clock (TDC)', icon: '⬆️', description: 'Pedal atas — ukur hip angle', key: 'hip' },
  bdc: { name: '6 O\'Clock (BDC)', icon: '⬇️', description: 'Pedal bawah — ukur knee angle', key: 'knee' },
};

// === PAIN AREAS ===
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
  knee: { optimal: { min: 140, max: 150 }, acceptable: { min: 135, max: 155 } },
  hip: { optimal: { min: 45, max: 60 }, acceptable: { min: 40, max: 65 } },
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

// Frame Geometry Reference Data
export const FRAME_GEOMETRY = {
  road: {
    topTube: {
      48: { min: 520, max: 530 }, 50: { min: 530, max: 540 },
      52: { min: 540, max: 550 }, 54: { min: 550, max: 560 },
      56: { min: 560, max: 570 }, 58: { min: 570, max: 580 },
      60: { min: 580, max: 600 }, 62: { min: 600, max: 620 },
    },
    headTube: {
      48: { min: 100, max: 120 }, 50: { min: 120, max: 140 },
      52: { min: 130, max: 150 }, 54: { min: 140, max: 160 },
      56: { min: 150, max: 170 }, 58: { min: 160, max: 180 },
      60: { min: 170, max: 200 }, 62: { min: 190, max: 220 },
    },
    seatTubeAngle: {
      48: { min: 74.5, max: 75.5 }, 50: { min: 74.5, max: 75.5 },
      52: { min: 73.5, max: 74.5 }, 54: { min: 73.5, max: 74.5 },
      56: { min: 73.0, max: 74.0 }, 58: { min: 73.0, max: 74.0 },
      60: { min: 72.5, max: 73.5 }, 62: { min: 72.5, max: 73.5 },
    },
    headTubeAngle: {
      48: { min: 71.0, max: 72.0 }, 50: { min: 71.0, max: 72.0 },
      52: { min: 72.0, max: 73.0 }, 54: { min: 72.0, max: 73.0 },
      56: { min: 72.5, max: 73.5 }, 58: { min: 72.5, max: 73.5 },
      60: { min: 73.0, max: 74.0 }, 62: { min: 73.0, max: 74.0 },
    },
  },
  mtb: {
    topTube: {
      'XS': { min: 500, max: 520 }, 'S': { min: 520, max: 545 },
      'M': { min: 545, max: 570 }, 'M/L': { min: 570, max: 595 },
      'L': { min: 595, max: 620 }, 'XL': { min: 620, max: 645 },
    },
    headTube: {
      'XS': { min: 90, max: 110 }, 'S': { min: 100, max: 120 },
      'M': { min: 110, max: 130 }, 'M/L': { min: 120, max: 140 },
      'L': { min: 130, max: 150 }, 'XL': { min: 140, max: 160 },
    },
  },
  gravel: {
    topTube: {
      48: { min: 525, max: 535 }, 50: { min: 535, max: 545 },
      52: { min: 545, max: 555 }, 54: { min: 555, max: 565 },
      56: { min: 565, max: 575 }, 58: { min: 575, max: 585 },
      60: { min: 585, max: 605 }, 62: { min: 605, max: 625 },
    },
    headTube: {
      48: { min: 110, max: 130 }, 50: { min: 130, max: 150 },
      52: { min: 140, max: 160 }, 54: { min: 150, max: 170 },
      56: { min: 160, max: 180 }, 58: { min: 170, max: 190 },
      60: { min: 180, max: 210 }, 62: { min: 200, max: 230 },
    },
  },
  triathlon: {
    topTube: {
      48: { min: 510, max: 520 }, 50: { min: 520, max: 530 },
      52: { min: 530, max: 540 }, 54: { min: 540, max: 550 },
      56: { min: 550, max: 560 }, 58: { min: 560, max: 570 },
      60: { min: 570, max: 590 }, 62: { min: 590, max: 610 },
    },
    headTube: {
      48: { min: 80, max: 100 }, 50: { min: 90, max: 110 },
      52: { min: 100, max: 120 }, 54: { min: 110, max: 130 },
      56: { min: 120, max: 140 }, 58: { min: 130, max: 150 },
      60: { min: 140, max: 170 }, 62: { min: 160, max: 190 },
    },
  },
};

export const HANDLEBAR_WIDTH = {
  36: { min: 38, max: 40 }, 38: { min: 40, max: 42 },
  40: { min: 42, max: 44 }, 42: { min: 44, max: 46 },
};

export const STEM_LENGTH = {
  short: { max: 42, min: 70, maxLen: 90 },
  medium: { min: 42, max: 47, minLen: 90, maxLen: 110 },
  long: { min: 47, minLen: 110, maxLen: 130 },
};

export const STACK_REACH_RATIO = {
  road: { race: { min: 1.35, max: 1.45 }, endurance: { min: 1.45, max: 1.55 } },
  gravel: { min: 1.50, max: 1.60 },
  mtb: { min: 1.35, max: 1.50 },
  triathlon: { min: 1.20, max: 1.35 },
};
