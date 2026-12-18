// Evaluación: opción múltiple y numéricas (corrección automática) + razonamiento (autoevaluación)
(() => {
const M=[
['¿Dónde radia al máximo un dipolo de media onda?',['Perpendicular a su eje','Sobre su eje','Igual en todas direcciones'],'F(θ) es máximo en 90° y nulo en el eje.'],
['Si la frecuencia se duplica, λ…',['se reduce a la mitad','se duplica','no cambia'],'λ = c/f.'],
['La ganancia G de una antena es…',['η·D','D/η','D + |Γ|'],'Las pérdidas reducen G respecto a D.'],
['¿Qué incluye la ganancia realizada además de η?',['La desadaptación (1 − |Γ|²)','La potencia de entrada','El HPBW'],'G realizada = (1 − |Γ|²)·η·D.'],
['D de un monopolo λ/4 ideal frente al dipolo λ/2:',['El doble','Igual','La mitad'],'Radia solo en el semiespacio superior.'],
['Un dipolo de 1.5 λ presenta…',['varios lóbulos y nulos inclinados','un solo lóbulo toroidal','radiación nula a 90°'],'La corriente cambia de fase a lo largo del conductor.']];
const N=[['λ en metros para f = 150 MHz',1.9986,0.02,'299 792 458 / 150×10⁶ ≈ 1.999 m.'],['P aceptada (W) con P = 10 W y |Γ| = 0.5',7.5,0.05,'10·(1 − 0.25) = 7.5 W.']];
const R=[['¿Por qué acortar un dipolo resonante no se refleja solo en su patrón?','El patrón de un dipolo corto se parece al de media onda, pero Rr cae y aparece reactancia, lo que dificulta la adaptación.'],['¿Por qué una antena muy directiva no entrega más potencia total?','Redistribuye la potencia en el espacio; la directividad no crea energía.']];
const s=document.createElement('section');
s.innerHTML='<div class="panel mod"><h2>Evaluación</h2><p id="qProg"></p>'+M.map((q,i)=>`<p><b>${i+1}. ${q[0]}</b></p>`+q[1].map((o,j)=>[o,j]).sort((a,b)=>(a[1]+i)%3-(b[1]+i)%3).map(([o,j])=>`<label class="toggle"><input type="radio" name="q${i}" value="${j}">${o}</label>`).join('')+`<p id="r${i}"></p>`).join('')+N.map((q,i)=>`<label><b>${q[0]}</b><input type="number" step="any" id="n${i}"></label><p id="rn${i}"></p>`).join('')+'<button class="btn primary" id="qOk">Corregir</button><h3>Razonamiento (autoevaluación, no suma puntos)</h3>'+R.map(q=>`<p>${q[0]}</p><textarea rows="3" style="width:100%"></textarea><details><summary>Comparar con la respuesta de referencia</summary><p>${q[1]}</p></details>`).join('')+'</div>';
LAB.agregar('Evaluación',s);
let h=[];try{h=JSON.parse(localStorage.getItem('emlabNotas'))||[];}catch{}
const prog=()=>$('qProg').textContent=h.length?`Intentos: ${h.length} · último: ${h.at(-1)}/8 · mejor: ${Math.max(...h)}/8`:'Aún no hay intentos.';
$('qOk').onclick=()=>{
  let n=0;
  const corregir=(el,ok,exp)=>{if(ok)n++;$(el).textContent=(ok?'✔ Correcto. ':'✘ Incorrecto. ')+exp;};
  M.forEach((q,i)=>corregir('r'+i,s.querySelector(`[name=q${i}]:checked`)?.value==='0',q[2]));
  N.forEach((q,i)=>corregir('rn'+i,$('n'+i).value!==''&&Math.abs($('n'+i).value-q[1])<=q[2],q[3]));
  h.push(n);try{localStorage.setItem('emlabNotas',JSON.stringify(h));}catch{}
  window.NOTA=`${n}/8`;prog();
};
prog();
})();