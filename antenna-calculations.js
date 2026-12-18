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

// Paccepted = Pin(1-|Γ|²); Pradiated = Paccepted·η.
function calculateGainAndEfficiency(directivityLinear, inputPowerW, acceptedPowerW, radiationEfficiency = 1) {
  const D = Number(directivityLinear), pin = Number(inputPowerW), pacc = Number(acceptedPowerW), etaRad = Number(radiationEfficiency);
  if (!(D > 0) || pin < 0 || pacc < 0 || pacc > pin || etaRad < 0 || etaRad > 1) {
    throw new RangeError('Parámetros de potencia, directividad o eficiencia inválidos.');
  }
  const mismatchEfficiency = pin > 0 ? pacc / pin : 0;
  const totalEfficiency = mismatchEfficiency * etaRad;
  const gainLinear = D * etaRad;
  const realizedGainLinear = D * totalEfficiency;
  return {
    mismatchEfficiency,
    radiationEfficiency: etaRad,
    totalEfficiency,
    gainLinear,
    gain_dBi: gainLinear > 0 ? 10 * Math.log10(gainLinear) : -Infinity,
    realizedGainLinear,
    realizedGain_dBi: realizedGainLinear > 0 ? 10 * Math.log10(realizedGainLinear) : -Infinity
  };
}

function calculateTransmitPowerMetrics(inputPowerW, reflectionCoefficient = 0, radiationEfficiency = 1, directivityLinear = 1) {
  const pin = Number(inputPowerW), gamma = Number(reflectionCoefficient), eta = Number(radiationEfficiency), D = Number(directivityLinear);
  if (pin < 0 || gamma < 0 || gamma > 1 || eta < 0 || eta > 1 || !(D > 0)) throw new RangeError('Parámetros de transmisión inválidos.');
  const acceptedPowerW = pin * (1 - gamma * gamma);
  const radiatedPowerW = acceptedPowerW * eta;
  const eirpW = radiatedPowerW * D;
  const eirpDbm = eirpW > 0 ? 10 * Math.log10(eirpW * 1000) : -Infinity;
  return { acceptedPowerW, radiatedPowerW, eirpW, eirpDbm };
}

window.EMCalc = { CONSTANTS, calculateWavelength, estimateResonantLength, calculateGainAndEfficiency, calculateTransmitPowerMetrics };
})();
