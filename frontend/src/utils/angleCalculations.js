// Angle Calculation Utilities

/**
 * Calculate angle between three points
 * @param {Object} p1 - First point {x, y}
 * @param {Object} p2 - Vertex point {x, y}
 * @param {Object} p3 - Third point {x, y}
 * @returns {number} Angle in degrees
 */
export function calculateAngle(p1, p2, p3) {
  const radians = Math.atan2(p3.y - p2.y, p3.x - p2.x) - Math.atan2(p1.y - p2.y, p1.x - p2.x);
  let degrees = Math.abs((radians * 180) / Math.PI);

  if (degrees > 180) {
    degrees = 360 - degrees;
  }

  return Math.round(degrees * 10) / 10;
}

/**
 * Calculate knee angle
 * @param {Object} hip - Hip landmark {x, y}
 * @param {Object} knee - Knee landmark {x, y}
 * @param {Object} ankle - Ankle landmark {x, y}
 * @returns {number} Knee angle in degrees
 */
export function calculateKneeAngle(hip, knee, ankle) {
  return calculateAngle(hip, knee, ankle);
}

/**
 * Calculate hip angle
 * @param {Object} shoulder - Shoulder landmark {x, y}
 * @param {Object} hip - Hip landmark {x, y}
 * @param {Object} knee - Knee landmark {x, y}
 * @returns {number} Hip angle in degrees
 */
export function calculateHipAngle(shoulder, hip, knee) {
  return calculateAngle(shoulder, hip, knee);
}

/**
 * Calculate ankle angle
 * @param {Object} knee - Knee landmark {x, y}
 * @param {Object} ankle - Ankle landmark {x, y}
 * @param {Object} foot - Foot landmark {x, y}
 * @returns {number} Ankle angle in degrees
 */
export function calculateAnkleAngle(knee, ankle, foot) {
  return calculateAngle(knee, ankle, foot);
}

/**
 * Calculate shoulder angle
 * @param {Object} elbow - Elbow landmark {x, y}
 * @param {Object} shoulder - Shoulder landmark {x, y}
 * @param {Object} hip - Hip landmark {x, y}
 * @returns {number} Shoulder angle in degrees
 */
export function calculateShoulderAngle(elbow, shoulder, hip) {
  return calculateAngle(elbow, shoulder, hip);
}

/**
 * Calculate torso angle (from vertical)
 * @param {Object} shoulder - Shoulder landmark {x, y}
 * @param {Object} hip - Hip landmark {x, y}
 * @returns {number} Torso angle in degrees from vertical
 */
export function calculateTorsoAngle(shoulder, hip) {
  const dx = shoulder.x - hip.x;
  const dy = shoulder.y - hip.y;
  const angle = Math.atan2(dx, dy) * (180 / Math.PI);
  return Math.round(Math.abs(angle) * 10) / 10;
}

/**
 * Process MediaPipe pose landmarks and calculate all angles
 * @param {Object} landmarks - MediaPipe pose landmarks
 * @returns {Object} Calculated angles
 */
export function processPoseLandmarks(landmarks) {
  if (!landmarks || landmarks.length < 33) {
    return null;
  }

  // Extract key landmarks
  const leftShoulder = landmarks[11];
  const rightShoulder = landmarks[12];
  const leftHip = landmarks[23];
  const rightHip = landmarks[24];
  const leftKnee = landmarks[25];
  const rightKnee = landmarks[26];
  const leftAnkle = landmarks[27];
  const rightAnkle = landmarks[28];
  const leftElbow = landmarks[13];
  const rightElbow = landmarks[14];

  // Use left side by default (side-view should be consistent)
  const shoulder = leftShoulder;
  const hip = leftHip;
  const knee = leftKnee;
  const ankle = leftAnkle;
  const elbow = leftElbow;

  // Calculate angles
  const kneeAngle = calculateKneeAngle(hip, knee, ankle);
  const hipAngle = calculateHipAngle(shoulder, hip, knee);
  const ankleAngle = calculateAnkleAngle(knee, ankle, { x: ankle.x, y: ankle.y + 50 });
  const shoulderAngle = calculateShoulderAngle(elbow, shoulder, hip);
  const torsoAngle = calculateTorsoAngle(shoulder, hip);

  return {
    knee: kneeAngle,
    hip: hipAngle,
    ankle: ankleAngle,
    shoulder: shoulderAngle,
    torso: torsoAngle,
    landmarks: {
      shoulder: { x: shoulder.x, y: shoulder.y },
      hip: { x: hip.x, y: hip.y },
      knee: { x: knee.x, y: knee.y },
      ankle: { x: ankle.x, y: ankle.y },
      elbow: { x: elbow.x, y: elbow.y },
    },
  };
}

/**
 * Dynamic (in-motion) knee angle targets based on kinematics research.
 * Static evaluation (pedal at bottom, not pedalling): knee flexion 25-35°
 *   → internal angle 145°-155°.
 * Dynamic evaluation (while pedalling, pedal at bottom dead centre):
 *   knee flexion 33°-43° (sweet spot ~38°) → internal angle 137°-147°.
 * Source: PubMed 2020 (Comparison of static and dynamic methods...),
 * Holmes method; see docs/Riset-Saddle-Fitting.md
 */
export const KNEE_ANGLE_MODES = {
  static: {
    flexionMin: 25,
    flexionMax: 35,
    sweetSpot: 30,
    label: 'Statis',
    description: 'Pedal di posisi terbawah, tidak mengayuh (metode Holmes)',
  },
  dynamic: {
    flexionMin: 33,
    flexionMax: 43,
    sweetSpot: 38,
    label: 'Dinamis',
    description: 'Saat mengayuh di posisi terbawah (analisis video/live pose)',
  },
};

/**
 * Get the target internal knee-angle range for a measurement mode
 * @param {string} mode - 'static' | 'dynamic'
 * @returns {{min: number, max: number, sweetSpot: number}} Internal angle range in degrees
 */
export function getKneeAngleTarget(mode = 'static') {
  const m = KNEE_ANGLE_MODES[mode] || KNEE_ANGLE_MODES.static;
  return {
    min: 180 - m.flexionMax,
    max: 180 - m.flexionMin,
    sweetSpot: 180 - m.sweetSpot,
  };
}

/**
 * Evaluate a knee angle against dynamic-mode research targets and give
 * an actionable saddle-height suggestion.
 * @param {number} kneeAngle - Measured internal knee angle (degrees)
 * @param {string} mode - 'static' | 'dynamic'
 * @returns {Object} { status, message, adjust }
 */
export function evaluateKneeAngle(kneeAngle, mode = 'dynamic') {
  const target = getKneeAngleTarget(mode);
  if (kneeAngle > target.max) {
    return {
      status: 'too_extended',
      message: `Lutut terlalu lurus (${kneeAngle}°) — sadel kemungkinan TERLALU TINGGI.`,
      adjust: 'Turunkan sadel ±2-3 mm lalu test ulang.',
    };
  }
  if (kneeAngle < target.min) {
    return {
      status: 'too_flexed',
      message: `Lutut terlalu menekuk (${kneeAngle}°) — sadel kemungkinan TERLALU RENDAH.`,
      adjust: 'Naikkan sadel ±2-3 mm lalu test ulang.',
    };
  }
  return {
    status: 'optimal',
    message: `Sudut lutut ${kneeAngle}° berada dalam rentang target ${target.min}°–${target.max}°. 👍`,
    adjust: null,
  };
}

/**
 * Compare angle with target range
 * @param {number} angle - Measured angle
 * @param {Object} target - Target range {min, max}
 * @returns {Object} Comparison result
 */
export function compareAngleWithTarget(angle, target) {
  const { min, max } = target;
  const midpoint = (min + max) / 2;
  const diff = angle - midpoint;

  let status;
  if (angle >= min && angle <= max) {
    status = 'optimal';
  } else if (angle >= min - 5 && angle <= max + 5) {
    status = 'acceptable';
  } else {
    status = 'needs_adjustment';
  }

  return {
    angle,
    target,
    diff: Math.round(diff * 10) / 10,
    status,
    isOptimal: status === 'optimal',
    isAcceptable: status === 'acceptable' || status === 'optimal',
  };
}

/**
 * Get angle status color
 * @param {string} status - Angle status
 * @returns {string} Color class
 */
export function getAngleStatusColor(status) {
  switch (status) {
    case 'optimal':
      return 'text-green-600 bg-green-100';
    case 'acceptable':
      return 'text-yellow-600 bg-yellow-100';
    case 'needs_adjustment':
      return 'text-red-600 bg-red-100';
    default:
      return 'text-gray-600 bg-gray-100';
  }
}

/**
 * Get angle status icon
 * @param {string} status - Angle status
 * @returns {string} Icon
 */
export function getAngleStatusIcon(status) {
  switch (status) {
    case 'optimal':
      return '✓';
    case 'acceptable':
      return '⚠';
    case 'needs_adjustment':
      return '✗';
    default:
      return '?';
  }
}

/**
 * Calculate joint positions from angle and segment lengths
 * @param {number} angle - Joint angle
 * @param {number} segmentLength1 - First segment length
 * @param {number} segmentLength2 - Second segment length
 * @param {Object} origin - Origin point {x, y}
 * @returns {Object} Joint positions
 */
export function calculateJointPositions(angle, segmentLength1, segmentLength2, origin) {
  const radians = (angle * Math.PI) / 180;

  const joint = {
    x: origin.x + segmentLength1 * Math.cos(radians),
    y: origin.y + segmentLength1 * Math.sin(radians),
  };

  const end = {
    x: joint.x + segmentLength2 * Math.cos(radians),
    y: joint.y + segmentLength2 * Math.sin(radians),
  };

  return { joint, end };
}
