// Experimentos guiados y registro de mediciones
(() => {
const E=[
['Frecuencia variable, longitud fija','Ver cómo cambia L/λ con f.','dipole',300,0.5,'Registra a 300, 600 y 900 MHz sin tocar L.','L/λ crece con f y aparecen lóbulos.','¿Por qué no cambia L?'],
['Longitud variable, frecuencia fija','Ver el efecto de L a 300 MHz.','dipole',300,0.5,'Registra con L = 0.5, 1.0, 1.25 y 1.5 m.','El haz se estrecha y luego se divide.','¿Más longitud siempre da más D?'],
['Dipolo y monopolo','Comparar ambos en resonancia.','dipole',300,0.5,'Registra; cambia a monopolo con L = 0.25 m y registra.','El monopolo ideal duplica D (+3 dB).','¿De dónde salen esos 3 dB?'],
['Lóbulos y nulos','Localizar lóbulos y nulos.','dipole',900,0.5,'Abre Análisis y el corte lateral; anota los ángulos.','Para 1.5 λ: nulos en 0°, 70.5°, 109.5° y 180°.','¿Qué lóbulo es el principal?'],
['Directividad y HPBW','Relacionar haz y directividad.','dipole',300,0.5,'Registra con L = 0.5, 1.0 y 1.25 m.','HPBW baja y D sube en este intervalo.','¿Por qué no es una proporción exacta?']];
const s=document.createElement('section');
s.innerHTML='<div class="panel mod"><h2>Experimentos guiados</h2><select id="xSel"></select><div id="xTxt"></div><div class="btnrow"><button class="btn primary" id="xPrep">Preparar y abrir simulador</button><button class="btn" id="xReg">Registrar medición actual</button></div><div id="xTab" style="overflow-x:auto"></div><label>Interpretación y conclusiones<textarea id="xCon" rows="4" style="width:100%"></textarea></label></div>';
LAB.agregar('Experimentos',s);
E.forEach((e,i)=>$('xSel').add(new Option(e[0],i)));
const datos=window.MEDICIONES=[];
const ver=()=>{const e=E[$('xSel').value];$('xTxt').innerHTML=['Objetivo: '+e[1],'Procedimiento: '+e[5],'Resultado esperado: '+e[6],'Pregunta: '+e[7]].map(t=>`<p>${t}</p>`).join('')+'<p>Variables: tipo, frecuencia y longitud. Fundamento: el patrón depende de L/λ.</p>';};
window.medir=()=>{
  const tipo=$('type').value, f=+$('freq').value, L=+$('length').value, le=L*f*1e6/EMCalc.CONSTANTS.C;
  const i=EM3D.getAntennaInfo(tipo), g=EMCalc.calculateGainAndEfficiency(i.directivity,Math.min(1,Math.max(0,Number($('pE')?.value ?? 1))),Math.min(1,Math.max(0,Number($('pG')?.value ?? 0))));
  const db=x=>(10*Math.log10(x)).toFixed(2);
  return {Antena:tipo==='dipole'?'Dipolo':'Monopolo','f (MHz)':f,'L (m)':L,'L/λ':le.toFixed(3),'D (dBi)':db(i.directivity),'G (dBi)':db(g.gainLinear),'G realizada (dBi)':db(g.realizedGainLinear),'HPBW (°)':i.hpbw_deg.toFixed(1)};
};
window.tabla=filas=>filas.length?'<table border="1" cellpadding="4" style="border-collapse:collapse"><tr>'+Object.keys(filas[0]).map(k=>`<th>${k}</th>`).join('')+'</tr>'+filas.map(r=>'<tr>'+Object.values(r).map(v=>`<td>${v}</td>`).join('')+'</tr>').join('')+'</table>':'<p>Sin mediciones registradas.</p>';
const pintar=()=>$('xTab').innerHTML=tabla(datos);
$('xSel').onchange=ver;
$('xPrep').onclick=()=>{const e=E[$('xSel').value];$('type').value=e[2];$('freq').value=e[3];$('length').value=e[4];LAB.abrir('Simulador 3D');};
$('xReg').onclick=()=>{datos.push({Experimento:+$('xSel').value+1,...medir()});pintar();};
ver();pintar();
})();