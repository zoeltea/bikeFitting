// Pain-based Recommendations
// Enriched with research findings — see docs/Riset-Saddle-Fitting.md
// (Holmes method, PubMed 2020 dynamic knee kinematics, KOPS, sit-bone width)

export const PAIN_RECOMMENDATIONS = {
  knee_front: {
    causes: [
      'Saddle too low → excessive knee flexion',
      'Cleat position too far back',
      'Excessive toe-in or foot rotation',
      'Crank arms too long',
    ],
    researchNote: 'Nyeri depan lutut = penanda klasik sadel TERLALU RENDAH (tekukan lutut berlebihan). Validasi: sudut lutut statis harus 25°–35° di pedal terbawah; dinamis 33°–43°.',
    adjustments: [
      { component: 'Saddle', action: 'Increase height', value: '+2-3mm', priority: 'high' },
      { component: 'Saddle', action: 'Move forward', value: '-2mm', priority: 'medium' },
      { component: 'Cleat', action: 'Move forward', value: '+2-3mm', priority: 'medium' },
      { component: 'Cleat', action: 'Increase float', value: '6° → 9°', priority: 'low' },
    ],
    avoidPositions: ['Aggressive low position'],
    recommendedPositions: ['Moderate height', 'Neutral cleat'],
    severity: {
      light: 'Minor adjustment, monitor for 1 week',
      moderate: 'Immediate adjustment, rest 3-5 days',
      severe: 'Stop cycling, consult professional',
    },
  },

  knee_back: {
    causes: [
      'Saddle too high → overextension',
      'Saddle too far back',
      'Crank arms too short',
      'Heel dropping too much',
    ],
    researchNote: 'Nyeri belakang lutut + pinggul bergoyang saat mengayuh = penanda klasik sadel TERLALU TINGGI. Validasi: sudut lutut statis 25°–35° di pedal terbawah; dinamis 33°–43° (sweet spot ≈38°).',
    adjustments: [
      { component: 'Saddle', action: 'Decrease height', value: '-2-3mm', priority: 'high' },
      { component: 'Saddle', action: 'Move forward', value: '+2mm', priority: 'medium' },
      { component: 'Cleat', action: 'Adjust height', value: 'Add shim', priority: 'low' },
    ],
    avoidPositions: ['Very high saddle'],
    recommendedPositions: ['Moderate height', 'Forward position'],
    severity: {
      light: 'Minor adjustment, monitor for 1 week',
      moderate: 'Immediate adjustment, rest 3-5 days',
      severe: 'Stop cycling, consult professional',
    },
  },

  lower_back: {
    causes: [
      'Reach too long → overextension',
      'Handlebar too low → excessive forward lean',
      'Weak core muscles',
      'Saddle too high',
    ],
    adjustments: [
      { component: 'Stem', action: 'Shorten', value: '-5-10mm', priority: 'high' },
      { component: 'Spacers', action: 'Add', value: '+10mm', priority: 'high' },
      { component: 'Saddle', action: 'Decrease height', value: '-2-3mm', priority: 'medium' },
      { component: 'Handlebar', action: 'Raise', value: '+10-15mm', priority: 'medium' },
    ],
    avoidPositions: ['Aggressive aero', 'Long reach'],
    recommendedPositions: ['Upright', 'Shorter reach'],
    exercises: ['Core strengthening', 'Planks', 'Cat-cow stretches'],
    severity: {
      light: 'Adjust position, continue light cycling',
      moderate: 'Adjust position, reduce intensity 50%',
      severe: 'Rest, consult physiotherapist',
    },
  },

  upper_back: {
    causes: [
      'Reach too long',
      'Handlebar too low',
      'Shoulders hunched',
      'Tense upper body',
    ],
    adjustments: [
      { component: 'Stem', action: 'Shorten', value: '-5-10mm', priority: 'high' },
      { component: 'Spacers', action: 'Add', value: '+5-10mm', priority: 'high' },
      { component: 'Handlebar', action: 'Raise', value: '+5-10mm', priority: 'medium' },
    ],
    avoidPositions: ['Very aggressive', 'Extended reach'],
    recommendedPositions: ['Relaxed', 'Shoulders down'],
    exercises: ['Shoulder rolls', 'Upper back stretches'],
    severity: {
      light: 'Stretch before riding, adjust position',
      moderate: 'Reduce intensity, focus on form',
      severe: 'Rest, consult professional',
    },
  },

  shoulder: {
    causes: [
      'Reach too long',
      'Handlebar too low',
      'Bar width too narrow',
      'Tense grip',
    ],
    adjustments: [
      { component: 'Stem', action: 'Shorten', value: '-5-10mm', priority: 'high' },
      { component: 'Spacers', action: 'Add', value: '+10mm', priority: 'high' },
      { component: 'Handlebar', action: 'Consider wider', value: '+20mm', priority: 'low' },
    ],
    avoidPositions: ['Very low', 'Extended arms'],
    recommendedPositions: ['Relaxed', 'Slight elbow bend'],
    exercises: ['Shoulder stretches', 'Arm circles'],
    severity: {
      light: 'Stretch, check position',
      moderate: 'Reduce intensity, adjust position',
      severe: 'Rest, consult professional',
    },
  },

  neck: {
    causes: [
      'Handlebar too low → neck extension',
      'Reach too long',
      'Helmet too far forward',
      'Looking up too much',
    ],
    adjustments: [
      { component: 'Spacers', action: 'Add', value: '+10-15mm', priority: 'high' },
      { component: 'Stem', action: 'Shorten', value: '-5-10mm', priority: 'high' },
      { component: 'Stem', action: 'Change angle', value: '+6° to +8°', priority: 'medium' },
    ],
    avoidPositions: ['Very aggressive', 'Low front end'],
    recommendedPositions: ['Upright', 'Relaxed neck'],
    exercises: ['Neck stretches', 'Chin tucks'],
    severity: {
      light: 'Stretch, raise handlebar',
      moderate: 'Significant adjustment needed',
      severe: 'Stop cycling, consult professional',
    },
  },

  hip: {
    causes: [
      'Saddle too high',
      'Saddle too narrow',
      'Asymmetric pedaling',
      'Cleat misalignment',
    ],
    adjustments: [
      { component: 'Saddle', action: 'Decrease height', value: '-2-3mm', priority: 'high' },
      { component: 'Saddle', action: 'Check width', value: 'Measure sit bones', priority: 'high' },
      { component: 'Cleat', action: 'Check alignment', value: 'Both feet', priority: 'medium' },
    ],
    avoidPositions: ['Very high saddle', 'Narrow saddle'],
    recommendedPositions: ['Proper width', 'Even pedaling'],
    severity: {
      light: 'Check saddle fit, monitor',
      moderate: 'Professional bike fit recommended',
      severe: 'Rest, consult professional',
    },
  },

  hand: {
    causes: [
      'Too much weight on hands',
      'Grip too tight',
      'Handlebar angle wrong',
      'Padding insufficient',
    ],
    adjustments: [
      { component: 'Handlebar', action: 'Adjust angle', value: 'Tilt slightly up', priority: 'high' },
      { component: 'Bar Tape', action: 'Add gel padding', value: 'Extra layer', priority: 'medium' },
      { component: 'Gloves', action: 'Use padded gloves', value: 'Gel padding', priority: 'low' },
      { component: 'Position', action: 'Shift weight back', value: 'Engage core', priority: 'medium' },
    ],
    avoidPositions: ['Weight forward', 'Locked elbows'],
    recommendedPositions: ['Relaxed grip', 'Slight elbow bend'],
    severity: {
      light: 'Check position, use gloves',
      moderate: 'Adjust handlebar, reduce weight on hands',
      severe: 'Check for nerve compression, consult doctor',
    },
  },

  saddle: {
    causes: [
      'Saddle too narrow or too wide',
      'Saddle tilt incorrect',
      'Sit bones not supported',
      'Pressure points',
    ],
    researchNote:
      'Lebar sadel ideal = sit bone width + 20–30 mm (sit bone 100–110mm → sadel 130–140mm; 110–120 → 140–150; 120–130 → 150–160). Tilt default datar (0°), toleransi maksimal ±3°. Beban harus di tulang duduk, bukan jaringan lunak selangkangan.',
    adjustments: [
      { component: 'Saddle', action: 'Check width', value: 'Measure sit bones', priority: 'high' },
      { component: 'Saddle', action: 'Adjust tilt', value: '0-2° adjustment', priority: 'high' },
      { component: 'Saddle', action: 'Consider cutout', value: 'Pressure relief', priority: 'medium' },
      { component: 'Shorts', action: 'Use chamois cream', value: 'Reduce friction', priority: 'low' },
    ],
    avoidPositions: ['Wrong saddle width', 'Excessive tilt'],
    recommendedPositions: ['Proper width', 'Neutral tilt'],
    severity: {
      light: 'Check saddle fit, use chamois cream',
      moderate: 'Try different saddle, adjust position',
      severe: 'Professional bike fit, consider saddle replacement',
    },
  },

  hamstring: {
    causes: [
      'Saddle too high',
      'Reach too long',
      'Insufficient flexibility',
      'Poor pedaling technique',
    ],
    adjustments: [
      { component: 'Saddle', action: 'Decrease height', value: '-2-3mm', priority: 'high' },
      { component: 'Stem', action: 'Shorten', value: '-5-10mm', priority: 'medium' },
      { component: 'Cleat', action: 'Check position', value: 'Optimize', priority: 'medium' },
    ],
    avoidPositions: ['High saddle', 'Long reach'],
    recommendedPositions: ['Moderate height', 'Shorter reach'],
    exercises: ['Hamstring stretches', 'Yoga'],
    severity: {
      light: 'Stretch, adjust position',
      moderate: 'Reduce intensity, adjust saddle',
      severe: 'Rest, consult physiotherapist',
    },
  },

  it_band: {
    causes: [
      'Saddle too high',
      'Cleat rotation incorrect',
      'Wide Q-factor',
      'Overuse',
    ],
    adjustments: [
      { component: 'Saddle', action: 'Decrease height', value: '-2mm', priority: 'high' },
      { component: 'Cleat', action: 'Check float', value: 'Increase if needed', priority: 'high' },
      { component: 'Cleat', action: 'Check rotation', value: 'Natural foot position', priority: 'medium' },
    ],
    avoidPositions: ['High saddle', 'Restricted cleat float'],
    recommendedPositions: ['Proper height', 'Adequate float'],
    exercises: ['Foam rolling', 'IT band stretches'],
    severity: {
      light: 'Stretch, foam roll, adjust position',
      moderate: 'Reduce cycling, focus on recovery',
      severe: 'Stop cycling, consult physiotherapist',
    },
  },

  achilles: {
    causes: [
      'Saddle too high',
      'Cleat too far back',
      'Cleat angle wrong',
      'Insufficient ankle flexibility',
    ],
    adjustments: [
      { component: 'Saddle', action: 'Decrease height', value: '-2-3mm', priority: 'high' },
      { component: 'Cleat', action: 'Move forward', value: '+3-5mm', priority: 'high' },
      { component: 'Cleat', action: 'Check rotation', value: 'Natural position', priority: 'medium' },
    ],
    avoidPositions: ['High saddle', 'Cleat far back'],
    recommendedPositions: ['Proper height', 'Cleat forward'],
    exercises: ['Calf stretches', 'Eccentric heel drops'],
    severity: {
      light: 'Stretch, adjust position',
      moderate: 'Reduce intensity, focus on recovery',
      severe: 'Rest, consult physiotherapist',
    },
  },
};

/**
 * Get recommendations based on pain area
 */
export function getPainRecommendations(painArea, severity = 'light') {
  const recommendations = PAIN_RECOMMENDATIONS[painArea];
  if (!recommendations) return null;

  return {
    ...recommendations,
    severityAdvice: recommendations.severity[severity] || recommendations.severity.light,
  };
}

// Saddle width lookup from sit-bone measurement (research: +20-30mm tolerance)
export function getSaddleWidthRecommendation(sitBoneWidthMm) {
  if (!sitBoneWidthMm || sitBoneWidthMm < 80 || sitBoneWidthMm > 160) return null;
  const table = [
    { max: 110, width: '130–140 mm' },
    { max: 120, width: '140–150 mm' },
    { max: 130, width: '150–160 mm' },
    { max: 160, width: '160–170 mm' },
  ];
  const row = table.find((r) => sitBoneWidthMm <= r.max);
  return { sitBoneWidthMm, recommendedWidth: row.width, formula: 'Sit bone + 20–30 mm' };
}

/**
 * Get all recommendations for multiple pain areas
 */
export function getAllPainRecommendations(painAreas = [], severity = 'light') {
  return painAreas.map(area => ({
    area,
    ...getPainRecommendations(area, severity),
  })).filter(Boolean);
}

/**
 * Check if adjustment is safe given pain areas
 */
export function isAdjustmentSafe(adjustment, painAreas = []) {
  const unsafeCombinations = {
    knee_front: ['saddle_height_decrease'],
    knee_back: ['saddle_height_increase'],
    lower_back: ['stem_length_increase', 'handlebar_drop_increase'],
    neck: ['handlebar_drop_increase'],
  };

  for (const area of painAreas) {
    const unsafe = unsafeCombinations[area] || [];
    if (unsafe.includes(adjustment)) {
      return false;
    }
  }

  return true;
}
