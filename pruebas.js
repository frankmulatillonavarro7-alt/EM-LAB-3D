// Pruebas de fórmulas: node pruebas.js
global.window={};require('./antenna-calculations.js');require('./em-antenna-3d.js');
const {EM3D:E,EMCalc:C}=window;let mal=0;
const ok=(n,v,r,t)=>{const b=Math.abs(v-r)<=t;if(!b)mal++;console.log(b?'OK  ':'MAL ',n,v.toFixed(3),'ref',r);};
for(const [t,l,D,h] of [['dipole',.5,1.641,78],['dipole',1,2.411,47.8],['dipole',1.25,3.282,32.6],['dipole',1.5,2.226,32.7],['monopole',.25,3.282,39]]){
  const i=E.getAntennaInfo(t,E.crearPatron(t,l));ok(`D ${t} ${l}`,i.directivity,D,.01);ok(`HPBW ${t} ${l}`,i.hpbw_deg,h,.2);}
ok('lambda 300 MHz',C.calculateWavelength(3e8).wavelength,.999,.001);
const g=C.calculateGainAndEfficiency(2,.8,.5),p=C.calculateTransmitPowerMetrics(10,.5,.8,2);
ok('G',g.gainLinear,1.6,1e-9);ok('G realizada',g.realizedGainLinear,1.2,1e-9);ok('P radiada',p.radiatedPowerW,6,1e-9);ok('EIRP',p.eirpW,12,1e-9);
process.exitCode=mal?1:0;