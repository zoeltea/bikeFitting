// Bike Fitting Calculations

import { BIKE_CATEGORIES, PURPOSE_TYPES } from './constants';

/**
 * Calculate saddle height based on inseam and preferences
 */
export function calculateSaddleHeight(inseam, category = 'road', purpose = 'performance') {
  const base = inseam * 0.883; // LeMond method
  const categoryFactor = BIKE_CATEGORIES[category]?.saddleHeightFactor || 1.0;
  const purposeFactor = PURPOSE_TYPES[purpose]?.saddleHeightAdjust || 1.0;

  const result = base * categoryFactor * purposeFactor;
  return {
    value: Math.round(result * 10) / 10,
    formula: `Inseam × 0.883 × ${categoryFactor} × ${purposeFactor}`,
    base: Math.round(base * 10) / 10,
    unit: 'cm',
  };
}

/**
 * Calculate saddle setback based on saddle height
 */
export function calculateSaddleSetback(saddleHeight, category = 'road') {
  const ratio = BIKE_CATEGORIES[category]?.setbackRatio || 0.09;
  const result = saddleHeight * ratio;
  return {
    value: Math.round(result * 10) / 10,
    formula: `Saddle Height × ${ratio}`,
    unit: 'cm',
  };
}

/**
 * Calculate handlebar drop based on rider flexibility and purpose
 */
export function calculateHandlebarDrop(inseam, purpose = 'performance') {
  const baseDrop = inseam * 0.10; // 10% of inseam
  const purposeAdjust = {
    performance: 1.0,
    comfort: 0.7,
    injury: 0.5,
  };
  const result = baseDrop * (purposeAdjust[purpose] || 1.0);
  return {
    value: Math.round(result * 10) / 10,
    formula: `Inseam × 0.10 × ${purposeAdjust[purpose] || 1.0}`,
    unit: 'cm',
  };
}

/**
 * Calculate reach based on torso and arm length
 */
export function calculateReach(torsoLength, armLength, category = 'road') {
  const factor = {
    road: 0.37,
    gravel: 0.35,
    mtb: 0.33,
    triathlon: 0.38,
  };
  const totalLength = torsoLength + armLength;
  const result = totalLength * (factor[category] || 0.37);
  return {
    value: Math.round(result * 10) / 10,
    formula: `(Torso + Arm) × ${factor[category] || 0.37}`,
    unit: 'cm',
  };
}

/**
 * Calculate crank length based on inseam
 */
export function calculateCrankLength(inseam) {
  const result = inseam * 0.216;
  // Round to nearest 2.5mm
  const rounded = Math.round(result / 2.5) * 2.5;
  return {
    value: rounded,
    formula: `Inseam × 0.216`,
    unit: 'mm',
  };
}

/**
 * Calculate knee angle target based on purpose
 */
export function calculateKneeAngleTarget(purpose = 'performance') {
  return PURPOSE_TYPES[purpose]?.kneeAngle || { min: 145, max: 150 };
}

/**
 * Calculate hip angle target based on category and purpose
 */
export function calculateHipAngleTarget(category = 'road', purpose = 'performance') {
  const categoryAngle = BIKE_CATEGORIES[category]?.hipAngle || { min: 85, max: 90 };
  const purposeAngle = PURPOSE_TYPES[purpose]?.hipAngle || { min: 85, max: 90 };

  // Average of category and purpose targets
  return {
    min: Math.round((categoryAngle.min + purposeAngle.min) / 2),
    max: Math.round((categoryAngle.max + purposeAngle.max) / 2),
  };
}

/**
 * Calculate saddle tilt based on pain complaints
 */
export function calculateSaddleTilt(painAreas = []) {
  let tilt = 0; // Default flat

  if (painAreas.includes('saddle')) {
    tilt = 1; // Slightly nose up
  }
  if (painAreas.includes('lower_back')) {
    tilt = -1; // Slightly nose down
  }

  return {
    value: tilt,
    formula: tilt === 0 ? 'Flat (0°)' : `${tilt > 0 ? '+' : ''}${tilt}° ${tilt > 0 ? 'Up' : 'Down'}`,
    unit: 'degrees',
  };
}

/**
 * Generate comprehensive bike fit recommendations
 */
export function generateRecommendations(riderData) {
  const {
    inseam,
    height,
    weight,
    torsoLength,
    armLength,
    shoulderWidth,
    age,
    category,
    purpose,
    painAreas = [],
    painSeverity,
    painDuration,
    currentAngles = {},
  } = riderData;

  const recommendations = [];

  // Saddle Height
  const saddleHeight = calculateSaddleHeight(inseam, category, purpose);
  const currentSaddleHeight = riderData.currentSaddleHeight || saddleHeight.value;
  const saddleHeightDiff = saddleHeight.value - currentSaddleHeight;

  if (Math.abs(saddleHeightDiff) > 0.3) {
    recommendations.push({
      id: 'saddle_height',
      component: 'Saddle',
      adjustment: 'Height',
      current: currentSaddleHeight,
      recommended: saddleHeight.value,
      diff: Math.round(saddleHeightDiff * 10) / 10,
      direction: saddleHeightDiff > 0 ? 'up' : 'down',
      priority: painAreas.includes('knee_front') || painAreas.includes('knee_back') ? 'high' : 'medium',
      reason: getSaddleHeightReason(painAreas, currentAngles),
      tools: 'Allen key 5mm',
      location: 'Seatpost clamp',
      instructions: 'Loosen seatpost bolt, adjust height, retighten to spec',
      warning: 'Mark original position before adjusting',
    });
  }

  // Saddle Setback
  const saddleSetback = calculateSaddleSetback(saddleHeight.value, category);
  const currentSetback = riderData.currentSetback || saddleSetback.value;
  const setbackDiff = saddleSetback.value - currentSetback;

  if (Math.abs(setbackDiff) > 0.3) {
    recommendations.push({
      id: 'saddle_setback',
      component: 'Saddle',
      adjustment: 'Setback',
      current: currentSetback,
      recommended: saddleSetback.value,
      diff: Math.round(setbackDiff * 10) / 10,
      direction: setbackDiff > 0 ? 'back' : 'forward',
      priority: painAreas.includes('knee_front') ? 'high' : 'medium',
      reason: 'Optimize knee-over-pedal-spindle position',
      tools: 'Allen key 6mm',
      location: 'Saddle rails',
      instructions: 'Loosen saddle clamp, slide along rails, retighten',
      warning: 'Check rail alignment and limits',
    });
  }

  // Handlebar Drop
  const handlebarDrop = calculateHandlebarDrop(inseam, purpose);
  const currentDrop = riderData.currentDrop || handlebarDrop.value;
  const dropDiff = handlebarDrop.value - currentDrop;

  if (Math.abs(dropDiff) > 1) {
    recommendations.push({
      id: 'handlebar_drop',
      component: 'Handlebar',
      adjustment: 'Drop',
      current: currentDrop,
      recommended: handlebarDrop.value,
      diff: Math.round(dropDiff * 10) / 10,
      direction: dropDiff > 0 ? 'down' : 'up',
      priority: painAreas.includes('neck') || painAreas.includes('shoulder') ? 'high' : 'low',
      reason: getDropReason(painAreas, purpose),
      tools: 'Allen key 4mm',
      location: 'Spacers under stem',
      instructions: dropDiff < 0 ? 'Add spacers to raise handlebar' : 'Remove spacers to lower handlebar',
      warning: 'Check steerer tube length before removing spacers',
    });
  }

  // Stem Length
  const stemLength = calculateStemLength(torsoLength, armLength, category);
  const currentStem = riderData.currentStemLength || stemLength.value;
  const stemDiff = stemLength.value - currentStem;

  if (Math.abs(stemDiff) > 5) {
    recommendations.push({
      id: 'stem_length',
      component: 'Stem',
      adjustment: 'Length',
      current: currentStem,
      recommended: stemLength.value,
      diff: Math.round(stemDiff),
      direction: stemDiff > 0 ? 'longer' : 'shorter',
      priority: painAreas.includes('lower_back') || painAreas.includes('neck') ? 'high' : 'medium',
      reason: getStemReason(painAreas, purpose),
      tools: 'Allen key 4mm',
      location: 'Steerer tube clamp',
      instructions: 'Remove handlebar, replace with appropriate stem length',
      warning: 'May need to purchase new stem',
    });
  }

  // Saddle Tilt
  const saddleTilt = calculateSaddleTilt(painAreas);
  if (saddleTilt.value !== 0) {
    recommendations.push({
      id: 'saddle_tilt',
      component: 'Saddle',
      adjustment: 'Tilt',
      current: riderData.currentTilt || 0,
      recommended: saddleTilt.value,
      diff: saddleTilt.value,
      direction: saddleTilt.value > 0 ? 'nose up' : 'nose down',
      priority: painAreas.includes('saddle') ? 'high' : 'low',
      reason: 'Relieve pressure and improve comfort',
      tools: 'Allen key 6mm',
      location: 'Saddle clamp',
      instructions: 'Adjust saddle tilt in small increments',
      warning: 'Adjust 1° at a time and test ride',
    });
  }

  // Crank Length
  const crankLength = calculateCrankLength(inseam);
  if (riderData.currentCrankLength && Math.abs(crankLength.value - riderData.currentCrankLength) > 2) {
    recommendations.push({
      id: 'crank_length',
      component: 'Crank',
      adjustment: 'Length',
      current: riderData.currentCrankLength,
      recommended: crankLength.value,
      diff: crankLength.value - riderData.currentCrankLength,
      direction: crankLength.value > riderData.currentCrankLength ? 'longer' : 'shorter',
      priority: 'low',
      reason: 'Optimize leverage for your inseam',
      tools: 'Crank puller',
      location: 'Bottom bracket',
      instructions: 'Replace crankset with appropriate length',
      warning: 'Requires new crankset',
    });
  }

  return {
    recommendations,
    summary: {
      saddleHeight,
      saddleSetback,
      handlebarDrop,
      stemLength,
      crankLength,
      saddleTilt,
    },
  };
}

function calculateStemLength(torsoLength, armLength, category) {
  const totalLength = torsoLength + armLength;
  const factor = {
    road: 0.26,
    gravel: 0.24,
    mtb: 0.22,
    triathlon: 0.28,
  };
  const result = totalLength * (factor[category] || 0.26);
  return {
    value: Math.round(result / 5) * 5, // Round to nearest 5mm
    formula: `(Torso + Arm) × ${factor[category] || 0.26}`,
    unit: 'mm',
  };
}

function getSaddleHeightReason(painAreas, currentAngles) {
  if (painAreas.includes('knee_front')) {
    return 'Saddle may be too low, causing excessive knee flexion';
  }
  if (painAreas.includes('knee_back')) {
    return 'Saddle may be too high, causing overextension';
  }
  if (currentAngles.knee && currentAngles.knee < 140) {
    return 'Knee angle below optimal range';
  }
  if (currentAngles.knee && currentAngles.knee > 150) {
    return 'Knee angle above optimal range';
  }
  return 'Optimize based on inseam measurement';
}

function getDropReason(painAreas, purpose) {
  if (painAreas.includes('neck')) {
    return 'Reduce neck strain by raising handlebar';
  }
  if (painAreas.includes('shoulder')) {
    return 'Reduce shoulder pressure by reducing drop';
  }
  if (purpose === 'comfort') {
    return 'More upright position for comfort';
  }
  return 'Optimize aerodynamic position';
}

function getStemReason(painAreas, purpose) {
  if (painAreas.includes('lower_back')) {
    return 'Shorter reach to reduce lower back strain';
  }
  if (painAreas.includes('neck')) {
    return 'Adjust reach to reduce neck extension';
  }
  if (purpose === 'performance') {
    return 'Optimize reach for power transfer';
  }
  return 'Optimize cockpit fit';
}
