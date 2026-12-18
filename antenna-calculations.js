// Script clásico (sin módulos) para que funcione también con file://
(() => {
'use strict';
// EM LAB 3D – cálculos de referencia para el laboratorio didáctico.
const CONSTANTS = Object.freeze({
  C: 299792458,
  DIPOLE_D0_LINEAR: 1.643,
  MONOPOLE_D0_LINEAR: 3.28,
  DIPOLE_RR_IDEAL: 73.13,
  MONOPOLE_RR_IDEAL: 36.56
});

function calculateWavelength(frequencyHz) {
  const f = Number(frequencyHz);
  if (!Number.isFinite(f) || f <= 0) throw new RangeError('La frecuencia debe ser mayor que cero.');
  return { wavelength: CONSTANTS.C / f };
}

function estimateResonantLength(wavelengthM, type, shorteningFactor = 0.95) {
  const lambda = Number(wavelengthM), k = Number(shorteningFactor);
  if (!(lambda > 0) || !(k > 0 && k <= 1)) throw new RangeError('Longitud de onda o factor de acortamiento inválido.');
  const fraction = type === 'dipole' ? 0.5 : type === 'monopole' ? 0.25 : null;
  if (fraction === null) throw new Error('Tipo de antena no reconocido.');
  return { estimatedLengthM: lambda * fraction * k, idealLengthM: lambda * fraction, shorteningFactor: k };
}

// Adaptación (1−|Γ|²) y radiación (η) son independientes. G = η·D; G realizada = (1−|Γ|²)·η·D.
function calculateGainAndEfficiency(directivityLinear, radiationEfficiency = 1, reflectionCoefficient = 0) {
  const D = Number(directivityLinear), eta = Number(radiationEfficiency), g = Number(reflectionCoefficient);
  if (!(D > 0) || !(eta >= 0 && eta <= 1) || !(g >= 0 && g <= 1)) throw new RangeError('Parámetros inválidos.');
  const mismatchEfficiency = 1 - g * g;
  return { radiationEfficiency: eta, mismatchEfficiency, totalEfficiency: eta * mismatchEfficiency, gainLinear: eta * D, realizedGainLinear: mismatchEfficiency * eta * D };
}

function calculateTransmitPowerMetrics(inputPowerW, reflectionCoefficient = 0, radiationEfficiency = 1, directivityLinear = 1) {
  const pin = Number(inputPowerW), gamma = Number(reflectionCoefficient), eta = Number(radiationEfficiency), D = Number(directivityLinear);
  if (![pin,gamma,eta,D].every(Number.isFinite) || pin < 0 || gamma < 0 || gamma > 1 || eta < 0 || eta > 1 || !(D > 0)) throw new RangeError('Parámetros de transmisión inválidos.');
  const acceptedPowerW = pin * (1 - gamma * gamma);
  const radiatedPowerW = acceptedPowerW * eta;
  const eirpW = radiatedPowerW * D;
  const eirpDbm = eirpW > 0 ? 10 * Math.log10(eirpW * 1000) : -Infinity;
  return { acceptedPowerW, radiatedPowerW, eirpW, eirpDbm };
}

window.EMCalc = { CONSTANTS, calculateWavelength, estimateResonantLength, calculateGainAndEfficiency, calculateTransmitPowerMetrics };
})();