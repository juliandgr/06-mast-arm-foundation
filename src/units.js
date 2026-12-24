export const FT_TO_M = 0.3048;
export const IN_TO_MM = 25.4;
export const MPH_TO_KMH = 1.60934;
export const PSF_TO_KPA = 0.0478803;
export const SF_TO_M2 = 0.092903;
export const KIPFT_TO_KNM = 1.35582;

export const SOIL_STIFFNESS = {
  soft:  { label: 'Soft Clay',   factor: 0.42 },
  sand:  { label: 'Medium Sand', factor: 0.72 },
  stiff: { label: 'Stiff Clay',  factor: 1.15 },
};

export function formatLength(feet, unitSystem, decimals = 0) {
  return unitSystem === 'si'
    ? `${(feet * FT_TO_M).toFixed(decimals === 0 ? 1 : decimals)} m`
    : `${feet.toFixed(decimals)} ft`;
}

export function formatInches(inches, unitSystem, decimals = 1) {
  return unitSystem === 'si'
    ? `${Math.round(inches * IN_TO_MM)} mm`
    : `${inches.toFixed(decimals)} in`;
}

export function formatSpeed(mph, unitSystem) {
  return unitSystem === 'si'
    ? `${Math.round(mph * MPH_TO_KMH)} km/h`
    : `${Math.round(mph)} mph`;
}

export function formatArea(sf, unitSystem) {
  return unitSystem === 'si'
    ? `${(sf * SF_TO_M2).toFixed(1)} m²`
    : `${Math.round(sf)} sf`;
}

export function formatPressure(psf, unitSystem) {
  return unitSystem === 'si'
    ? `${(psf * PSF_TO_KPA).toFixed(2)} kPa`
    : `${psf.toFixed(1)} psf`;
}

export function formatMoment(kipFt, unitSystem) {
  return unitSystem === 'si'
    ? `${Math.round(kipFt * KIPFT_TO_KNM)} kN·m`
    : `${Math.round(kipFt)} k-ft`;
}
