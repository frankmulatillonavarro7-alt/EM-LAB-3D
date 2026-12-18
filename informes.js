// Informes y exportación
(() => {
const s=document.createElement('section');
s.innerHTML='<div class="panel mod"><h2>Informes y exportación</h2><p>El informe usa la configuración actual, las mediciones y las conclusiones de Experimentos.</p><div class="btnrow"><button class="btn primary" id="iHtml">Informe (HTML)</button><button class="btn" id="iCsv">Mediciones (CSV)</button><button class="btn" id="iJson">Configuración (JSON)</button></div><p>Las capturas PNG se guardan desde el Simulador 3D.</p></div>';
LAB.agregar('Informes',s);
const bajar=(nombre,texto,tipo)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texto],{type:tipo}));a.download=nombre;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
const config=()=>({...medir(),'P entrada (W)':+$('power').value,'|Γ|':Number($('pG')?.value ?? 0),'η':Number($('pE')?.value ?? 1),'Escala':$('patternMode').value});
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
$('iCsv').onclick=()=>{const f=MEDICIONES.length?MEDICIONES:[medir()];bajar('mediciones.csv','\ufeff'+[Object.keys(f[0]),...f.map(Object.values)].map(r=>r.join(';')).join('\r\n'),'text/csv');};
$('iJson').onclick=()=>bajar('configuracion.json',JSON.stringify(config(),null,2),'application/json');
$('iHtml').onclick=()=>{
  LAB.abrir('Simulador 3D');
  setTimeout(()=>{
    const img=[$('polarCanvas').toDataURL()];
    // La captura 3D se exporta desde el botón PNG del simulador; aquí se adjunta el corte polar.
    bajar('informe_EM_LAB.html',`<!DOCTYPE html><meta charset="utf-8"><title>Informe EM LAB 3D</title><body style="font-family:sans-serif"><h1>Informe de práctica · EM LAB 3D</h1><p>${new Date().toLocaleString('es')}</p><h2>Configuración y resultados</h2>${tabla([config()])}<h2>Fórmulas</h2><p>λ = c/f · D = 2/∫F² sinθ dθ · G = η·D · G realizada = (1−|Γ|²)·G · EIRP = D·P radiada</p><h2>Gráficas</h2>${img.map(u=>`<img src="${u}" style="max-width:100%">`).join('')}<h2>Mediciones</h2>${tabla(MEDICIONES)}<h2>Conclusiones</h2><p style="white-space:pre-wrap">${esc($('xCon').value)||'(sin redactar)'}</p><p>Evaluación: ${window.NOTA||'no realizada'}</p><p>Modelo analítico didáctico; no es un solver de onda completa.</p>`,'text/html');
    LAB.abrir('Informes');
  },200);
};
})();