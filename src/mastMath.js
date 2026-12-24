import { SOIL_STIFFNESS } from './units.js';

// Structural Steel Properties (AASHTO A572 / A595 galvanized signal mast arm)
export const STEEL_E_KSI = 29000; // Modulus of Elasticity (200 GPa)
export const STEEL_E_GPA = 200;

/**
 * Euler-Bernoulli Cantilever Deflection + Broms-Inspired Drilled Shaft Lateral Capacity
 * (Conceptual educational visualization only — not for AASHTO design or PE sign-off.)
 */
export function computeMastArmMetrics(state) {
  const V = state.windMph;
  const spanFt = state.spanFt;
  const areaSf = state.signalAreaSf;
  const depthFt = state.shaftDepthFt;
  const soil = SOIL_STIFFNESS[state.soilType] || SOIL_STIFFNESS.sand;

  // Approximate hollow octagonal steel section properties (increases slightly for longer spans)
  const armODIn = 9.5 + (spanFt - 30) * 0.14; // ~9.5" to 13.7"
  const armWallIn = spanFt >= 48 ? 0.3125 : 0.25;
  const armIDIn = armODIn - 2 * armWallIn;
  const iArmIn4 = (Math.PI / 64) * (Math.pow(armODIn, 4) - Math.pow(armIDIn, 4)); // ~120 - 380 in^4

  const poleODIn = 13.5 + (spanFt - 30) * 0.15;
  const poleWallIn = 0.3125;
  const poleIDIn = poleODIn - 2 * poleWallIn;
  const iPoleIn4 = (Math.PI / 64) * (Math.pow(poleODIn, 4) - Math.pow(poleIDIn, 4));

  // ASCE-inspired velocity pressure q_z (psf) at ~18.5 ft elevation
  const qzPsf = 0.00256 * 1.12 * V * V;

  // Wind drag forces (kips)
  const fArmKip = (qzPsf * (spanFt * (armODIn / 12)) * 1.15) / 1000;
  const fSignalsKip = (qzPsf * areaSf * 1.25) / 1000;
  const poleHeightFt = 19.0;
  const fPoleKip = (qzPsf * (poleHeightFt * (poleODIn / 12)) * 1.1) / 1000;

  // Horizontal mast-arm cantilever bending moment at clamp (kip-ft)
  const armCentroidFt = spanFt * 0.65;
  const mClampKipFt = fSignalsKip * armCentroidFt + fArmKip * (spanFt * 0.45);

  // Overturning moment at groundline / baseplate (kip-ft)
  const mBaseBendKipFt = (fArmKip + fSignalsKip) * poleHeightFt + fPoleKip * (poleHeightFt * 0.5);
  const mTotalKipFt = Math.hypot(mBaseBendKipFt, mClampKipFt * 0.5);

  // Real Euler-Bernoulli horizontal tip deflection (in): F*L^3 / (3*E*I)
  const L_in = spanFt * 12;
  const H_in = poleHeightFt * 12;
  const tipFromArmIn =
    ((fSignalsKip * Math.pow(L_in * 0.65, 3)) / (3 * STEEL_E_KSI * iArmIn4)) +
    ((fArmKip * Math.pow(L_in, 3)) / (8 * STEEL_E_KSI * iArmIn4));
  const tipFromPoleIn =
    (((fArmKip + fSignalsKip) * Math.pow(H_in, 3)) / (3 * STEEL_E_KSI * iPoleIn4)) * (spanFt / 40);
  const tipSwayIn = Math.min(24.0, Math.max(0.05, tipFromArmIn + tipFromPoleIn * 0.35));

  // Broms-inspired drilled shaft lateral moment capacity (kip-ft)
  const shaftDiamFt = state.shearCollar ? 5.0 : 3.5;
  const gammaPcf = 120;
  let mCapKipFt;
  if (state.soilType === 'soft') {
    // Soft clay (cohesive cu ~ 500 psf): reduced resistance below top 1.5D
    const effD = Math.max(2, depthFt - shaftDiamFt * 1.2);
    mCapKipFt = (0.5 * 4.5 * 0.5 * shaftDiamFt * effD * effD);
  } else if (state.soilType === 'stiff') {
    // Stiff clay / weathered rock (cu ~ 2,200 psf)
    mCapKipFt = (0.5 * 4.5 * 2.2 * shaftDiamFt * depthFt * depthFt * 0.72);
  } else {
    // Medium sand (Kp ~ 3.25, gamma ~ 120 pcf)
    const kp = 3.25;
    mCapKipFt = (0.5 * (gammaPcf / 1000) * shaftDiamFt * kp * Math.pow(depthFt, 3)) * 0.14;
  }
  if (state.shearCollar) mCapKipFt *= 1.38;

  const dcRatio = mTotalKipFt / Math.max(5, mCapKipFt);
  const baseTiltDeg = Math.min(
    8.5,
    Math.max(0.02, dcRatio > 0.75 ? (dcRatio - 0.55) * 4.2 : dcRatio * 0.18)
  );

  const isCritical = dcRatio >= 1.0;
  const isCaution = !isCritical && dcRatio >= 0.72;

  return {
    qzPsf,
    fArmKip,
    fSignalsKip,
    fPoleKip,
    mClampKipFt,
    mBaseBendKipFt,
    mTotalKipFt,
    mCapKipFt,
    dcRatio,
    tipSwayIn,
    baseTiltDeg,
    iArmIn4,
    iPoleIn4,
    shaftDiamFt,
    soilLabel: soil.label,
    isCritical,
    isCaution,
  };
}
