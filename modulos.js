// Navegación y módulos. Usa $, update y window.EMCalc definidos antes.
(() => {
const main=document.querySelector('main'), sim=document.createElement('section');
sim.append(...main.childNodes);
const app=document.createElement('div'), nav=document.createElement('nav');
app.className='app'; main.before(app); app.append(nav,main);
const panel=html=>{const s=document.createElement('section');s.innerHTML=html;return s;};
const num=(id,t,min,max,step,v='')=>`<label>${t}<input type="number" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;

const inicio=panel(`<div class="home-hero">
 <div class="home-copy"><span class="home-kicker">DISEÑA · SIMULA · APRENDE</span><h2>EM LAB <em>3D</em></h2><h3>Diseño y simulación de antenas</h3>
 <p>Explora el mundo de las antenas y el electromagnetismo. Ajusta parámetros, analiza resultados y visualiza patrones de radiación en un entorno interactivo.</p>
 <div class="home-tags"><span>Unidad III · Semana 14</span><span>Curso EE3405</span></div></div>
 <div class="home-art" aria-hidden="true"><div class="antenna-orbit"><i></i><b></b><span></span></div><div class="wave-rings"></div><div class="home-art-caption">ONDAS ELECTROMAGNÉTICAS</div></div>
 </div>
 <section class="home-team"><div class="home-section-title"><span>◈</span><div><h3>Nuestro equipo</h3><p>Desarrollado por estudiantes de Teoría de Campos Electromagnéticos</p></div></div>
 <div class="home-team-grid">
 <article class="home-person"><div class="member-emblem emblem-frank"><svg viewBox="0 0 100 100" role="img" aria-label="Emblema de ondas y antena"><path d="M50 26v48M43 74h14M50 26l-9 48M50 26l9 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="21" r="5" fill="currentColor"/><path d="M36 15q-13 13 0 26M64 15q13 13 0 26M27 8q-22 20 0 40M73 8q22 20 0 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><text x="50" y="91" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor">FM</text></svg></div><div><b>Mulatillo Navarro<br>Frank Miguel</b><small>ANTENAS · ONDAS</small></div></article>
 <article class="home-person"><div class="member-emblem emblem-jhonh"><svg viewBox="0 0 100 100" role="img" aria-label="Emblema de energía e ingeniería"><path d="M56 8 27 53h21l-5 39 31-51H52z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="50" r="43" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="2"/><text x="50" y="96" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor">JA</text></svg></div><div><b>Calle Alvarado<br>Jhonh Anderson</b><small>ENERGÍA · INGENIERÍA</small></div></article>
 <article class="home-person"><div class="member-emblem emblem-derian"><svg viewBox="0 0 100 100" role="img" aria-label="Emblema de antena y diseño tridimensional"><path d="M50 15 80 32v35L50 84 20 67V32zM50 15v34m30-17L50 49 20 32m30 17v35" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M50 5v10M44 8h12M39 2q-12 10 0 20M61 2q12 10 0 20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><text x="50" y="98" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor">DA</text></svg></div><div><b>Valdiviezo Ordinola<br>Derian Andre</b><small>ANTENAS · DISEÑO 3D</small></div></article>
 </div></section>
 <section class="home-shortcuts"><div class="home-section-title"><span>⚡</span><div><h3>Accesos rápidos</h3><p>Continúa explorando el laboratorio</p></div></div><div class="btnrow" id="accesos"></div></section>
 <div class="home-bottom"><p id="avance"></p><strong>EM LAB 3D</strong><span> · Innovación, ciencia y tecnología</span></div>`);
const calc=panel(`<div class="panel mod"><h2>Calculadora de antenas</h2>${num('cF','Frecuencia (MHz)',50,1000,1)}${num('cL','Longitud física (m)',0.05,3.1,0.001)}<div id="cOut"></div><button class="btn primary" id="cAj">Ajustar antena a la longitud resonante</button></div>`);
const par=panel(`<div class="panel mod"><h2>Parámetros de radiación</h2>${num('pG','Coeficiente de reflexión |Γ| (0 a 1)',0,1,0.05,0)}${num('pE','Eficiencia de radiación η (0 a 1)',0,1,0.05,1)}<div id="pOut"></div></div>`);
const tema=(t,p)=>`<p><b>${t}.</b> ${p}</p>`;
const fund=panel(`<div class="panel mod"><h2>Fundamentos electromagnéticos</h2><canvas id="onda" style="width:100%;height:260px"></canvas><p><span style="color:#35d7f2">E (campo eléctrico)</span> · <span style="color:#ffc56b">H (campo magnético)</span>, dibujado en perspectiva. E, H y la propagación son perpendiculares.</p><div class="btnrow"><button class="btn" id="oPol">Polarización: vertical</button><button class="btn" id="oPlay">Pausar onda</button></div>`
+tema('Antena','Conductor que convierte una señal guiada en ondas radiadas, y al revés.')
+tema('Transmisión y recepción','Las cargas aceleradas radian; una onda incidente induce corriente. Por reciprocidad, el patrón es el mismo en ambos casos.')
+tema('Campos E y H','En campo lejano están en fase y E/H ≈ 377 Ω; E se mide en V/m y H en A/m.')
+tema('Propagación y frecuencia','En el vacío la onda viaja a c. La frecuencia (Hz) cuenta ciclos por segundo y λ = c/f.')
+tema('Polarización','Es la orientación de E. Un dipolo vertical genera polarización vertical; antenas cruzadas acoplan mal.')
+tema('Resonancia','La reactancia de entrada se anula. Ocurre algo por debajo de λ/2 (dipolo) o λ/4 (monopolo).')+'</div>');
const ana=panel(`<div class="panel mod"><h2>Análisis del patrón</h2><div id="aOut"></div></div>`);
const cmp=panel(`<div class="panel mod"><h2>Comparador</h2><p>Misma frecuencia y potencia; η y |Γ| de Parámetros. Longitud vacía = resonante.</p><div class="calc-grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">${['dipole','monopole'].map(t=>`<div>${num('L_'+t,(t==='dipole'?'Dipolo':'Monopolo')+', longitud (m)',0.05,3.1,0.001)}<canvas id="c_${t}" style="width:100%;height:260px"></canvas><div id="o_${t}"></div></div>`).join('')}</div></div>`);
const exp=panel(`<div class="panel mod"><h2>Experimentos guiados</h2><p>Explora cómo cambia la longitud eléctrica cuando modificas la frecuencia o la longitud física. Los cálculos usan λ = c/f.</p><div class="calc-grid"><label>Frecuencia (MHz)<input id="eF" type="number" min="50" max="1000" step="1" value="900"></label><label>Longitud física (m)<input id="eL" type="number" min="0.01" max="3.1" step="0.001" value="0.5"></label></div><div class="btnrow" style="margin:12px 0"><button class="btn primary" id="eRun">Ejecutar experimento</button><button class="btn" id="eSave">Exportar resultado .txt</button></div><div id="eResult"></div><h3 class="subhead">Guía de observación</h3><ol><li>Registra la frecuencia y la longitud física.</li><li>Calcula λ = c/f.</li><li>Compara L con λ y observa L/λ.</li><li>Regresa al simulador y reproduce esos valores para observar el patrón.</li></ol><p class="hint">Este experimento es analítico y didáctico; no predice por sí solo la impedancia real ni sustituye una simulación electromagnética de onda completa.</p></div>`);
const evalua=panel(`<div class="panel mod"><h2>Evaluación de conocimientos</h2><p>Responde las preguntas y comprueba tu comprensión de los conceptos básicos.</p><form id="quiz"><div id="questions"></div><button class="btn primary" type="submit">Corregir evaluación</button></form><div id="qResult" aria-live="polite"></div></div>`);
const mods=[['Inicio',inicio],['Fundamentos',fund],['Simulador 3D',sim],['Calculadora',calc],['Parámetros',par],['Análisis',ana],['Comparador',cmp],['Experimentos',exp],['Evaluación',evalua]];

function analizar(){
  const d=EM3D.getPolarData($('type').value,1801), mono=$('type').value==='monopole', v=d.slice(0,mono?901:1801);
  const at=i=>v[i]?.field??-1, max=[], nul=[];
  v.forEach((p,i)=>{
    if(p.field>0.1&&p.field>=at(i-1)&&p.field>at(i+1)) max.push(`${p.theta_deg.toFixed(1)}° (${(20*Math.log10(p.field)).toFixed(1)} dB)`);
    if(p.field<0.02&&(i===0||p.field<=at(i-1))&&(i===v.length-1||p.field<at(i+1))) nul.push(p.theta_deg.toFixed(1)+'°');
  });
  const n=EM3D.getAntennaInfo($('type').value);
  $('aOut').innerHTML=`<p>${$('viewTitle').textContent}. θ se mide desde el eje de la antena${mono?', solo sobre el plano de tierra':''}.</p>`
    +box(`Máximos de cada lóbulo: ${max.join(', ')}`)+box(`Nulos: ${nul.join(', ')}`)+box(`HPBW del lóbulo principal (plano E): ${n.hpbw_deg.toFixed(1)}°`)
    +'<p>Plano H: omnidireccional. Los gráficos E y H y las escalas de campo, potencia y dB están en Simulador 3D.</p>';
}
function comparar(){
  if(!$('c_dipole').clientWidth) return;
  const l=EMCalc.calculateWavelength($('freq').value*1e6).wavelength, g=+$('pG').value, e=+$('pE').value;
  for(const [t,k,geo] of [['dipole',2,'Dos brazos, alimentación central'],['monopole',4,'Un conductor sobre plano de tierra perfecto']]){
    const L=+$('L_'+t).value||l/k; EM3D.setLargo(L/l);
    const i=EM3D.getAntennaInfo(t), G=Math.min(1,Math.max(0,e))*i.directivity;
    EM3D.drawPolarPlot($('c_'+t),t);
    $('o_'+t).innerHTML=box([geo,`L = ${f(L)} m (${f(L/l,2)} λ), λ = ${f(l)} m`,`D = ${f(10*Math.log10(i.directivity),2)} dBi`,`G = ${f(10*Math.log10(G),2)} dBi`,`HPBW = ${f(i.hpbw_deg,1)}°`,`Rr = ${f(i.rr,1)} Ω`,`P radiada = ${f(EMCalc.calculateTransmitPowerMetrics(+$('power').value,Math.min(1,Math.abs(g)),Math.min(1,Math.max(0,e))).radiatedPowerW)} W`].join('<br>'));
  }
  EM3D.setLargo($('length').value/l);
}
let t=0, andando=!matchMedia('(prefers-reduced-motion: reduce)').matches, horizontal=false;
function onda(){
  const c=$('onda'), W=c.clientWidth, H=260;
  if(W){
    c.width=W; c.height=H; const x=c.getContext('2d'), l=Math.max(40,Math.min(W,60000/$('freq').value));
    for(const [color,eje] of [['#35d7f2',horizontal?1:0],['#ffc56b',horizontal?0:1]]){
      x.strokeStyle=color; x.beginPath();
      for(let p=0;p<W;p+=6){const a=80*Math.sin(2*Math.PI*p/l-t); x.moveTo(p,H/2); x.lineTo(p+(eje?a*0.5:0),H/2-(eje?-a*0.5:a));}
      x.stroke();
    }
    x.fillStyle='#eaf4ff'; x.fillText(`Propagación →   f = ${$('freq').value} MHz (escala ilustrativa)`,8,14);
  }
}
function ciclo(){ if(andando&&!fund.hidden){t+=0.05;onda();} requestAnimationFrame(ciclo); }

let visto; try{visto=new Set(JSON.parse(localStorage.getItem('emlab2')));}catch{visto=new Set();}
const f=(x,d=3)=>x.toFixed(d), box=t=>`<div class="formula">${t}</div>`;
const tipo=()=>$('type').value==='dipole'?['Dipolo',2,EMCalc.CONSTANTS.DIPOLE_D0_LINEAR]:['Monopolo',4,EMCalc.CONSTANTS.MONOPOLE_D0_LINEAR];

function calcular(){
  const [n,k]=tipo(), fr=+$('freq').value, l=EMCalc.calculateWavelength(fr*1e6).wavelength, L=+$('length').value;
  $('cF').value=fr; $('cL').value=L;
  $('cOut').innerHTML=box(`λ = c / f = 299 792 458 / ${fr}×10⁶ = <b>${f(l)} m</b>`)+'<p>Distancia que recorre la onda en un periodo, en el vacío.</p>'
    +box(`L<sub>res</sub> ≈ λ / ${k} = ${f(l)} / ${k} = <b>${f(l/k)} m</b>`)+`<p>Referencia ideal del ${n.toLowerCase()} (antena seleccionada en el simulador). Una antena real suele ser algo más corta.</p>`
    +box(`L / L<sub>res</sub> = ${f(L)} / ${f(l/k)} = <b>${f(L/(l/k),2)}</b>`);
}
function parametros(){
  const clamp=v=>Math.min(1,Math.max(0,+v||0)), g=clamp($('pG').value), e=clamp($('pE').value);
  const [n]=tipo(), D=+EM3D.getAntennaInfo($('type').value).directivity.toFixed(3), P=+$('power').value, t=EMCalc.calculateTransmitPowerMetrics(P,g,e,D);
  const ref=P-t.acceptedPowerW, perd=t.acceptedPowerW-t.radiatedPowerW, dbi=x=>x>0?f(10*Math.log10(x),2)+' dBi':'sin radiación';
  $('pOut').innerHTML=`<p>${n} ideal, P<sub>entrada</sub> = ${P} W (cambia antena y potencia en el simulador).</p>`
    +box(`Directividad D = ${D} → ${dbi(D)}`)+box(`Ganancia G = η·D = ${f(e,2)} × ${D} = ${f(e*D)} → ${dbi(e*D)}`)
    +box(`Ganancia realizada = (1 − |Γ|²)·G → ${dbi((1-g*g)*e*D)}`)
    +box(`P<sub>aceptada</sub> = P(1 − |Γ|²) = ${f(t.acceptedPowerW)} W`)+box(`P<sub>radiada</sub> = η·P<sub>aceptada</sub> = ${f(t.radiatedPowerW)} W`)
    +box(`Conservación: radiada ${f(t.radiatedPowerW)} + reflejada ${f(ref)} + disipada ${f(perd)} = ${f(t.radiatedPowerW+ref+perd)} W`)
    +box(`EIRP = D·P<sub>radiada</sub> = ${f(t.eirpW)} W`);
}
function abrir(i){
  mods.forEach(([,s],j)=>{s.hidden=i!==j;nav.children[j].toggleAttribute('aria-current',i===j);});
  if(i){visto.add(i);try{localStorage.setItem('emlab2',JSON.stringify([...visto]));}catch{}}
  $('avance').textContent=`Módulos visitados: ${visto.size} de ${mods.length-1}`;
  update(); calcular(); parametros(); analizar(); comparar(); onda();
}
const boton=(t,i,p)=>{const b=document.createElement('button');b.className='btn';b.textContent=t;b.onclick=()=>abrir(i);p.append(b);};
mods.forEach(([t,s],i)=>{s.dataset.m=t;main.append(s);boton(t,i,nav);});
mods.slice(1).forEach(([t],i)=>boton(t,i+1,$('accesos')));
$('cF').onchange=$('cL').onchange=()=>{$('freq').value=$('cF').value;$('length').value=$('cL').value;update();calcular();};
$('cAj').onclick=()=>{$('length').value=EMCalc.calculateWavelength($('freq').value*1e6).wavelength/tipo()[1];update();calcular();};
$('pG').oninput=$('pE').oninput=parametros;
$('L_dipole').oninput=$('L_monopole').oninput=comparar;
$('oPlay').onclick=()=>{andando=!andando;$('oPlay').textContent=andando?'Pausar onda':'Animar onda';};
$('oPol').onclick=()=>{horizontal=!horizontal;$('oPol').textContent='Polarización: '+(horizontal?'horizontal':'vertical');onda();};
if(!andando)$('oPlay').textContent='Animar onda';
window.addEventListener('resize',comparar);
const png=document.createElement('button');png.className='btn';png.id='savePolar';png.textContent='Guardar gráfica polar';
png.onclick=()=>{const a=document.createElement('a');a.href=$('polarCanvas').toDataURL();a.download='EM_LAB_polar.png';a.click();};
$('polarCanvas').parentNode.after(png);
function ejecutarExperimento(){
 const fr=Number($('eF').value), L=Number($('eL').value);
 if(!(fr>=50&&fr<=1000&&L>0&&L<=3.1)){ $('eResult').innerHTML='<p class="note">Introduce una frecuencia entre 50 y 1000 MHz y una longitud mayor que 0 y hasta 3.1 m.</p>';return; }
 const lambda=EMCalc.calculateWavelength(fr*1e6).wavelength, ratio=L/lambda, lres=lambda/2;
 const estado=ratio<0.45?'Más corta que la referencia de media onda':ratio<=0.55?'Cercana a media onda':ratio>0.55?'Más larga que la referencia de media onda':'Fuera de referencia';
 window.emlabLastExperiment={frecuenciaMHz:fr,longitudM:L,longitudOndaM:lambda,relacionLsobreLambda:ratio,referenciaDipoloMediaOndaM:lres,interpretacion:estado};
 $('eResult').innerHTML=box(`λ = ${f(lambda,4)} m`)+box(`L/λ = ${f(ratio,3)} λ`)+box(`Referencia λ/2 = ${f(lres,4)} m`)+`<p><b>Interpretación:</b> ${estado}.</p>`;
}
$('eRun').onclick=ejecutarExperimento;
$('eSave').onclick=()=>{if(!window.emlabLastExperiment)ejecutarExperimento();if(!window.emlabLastExperiment)return;const blob=new Blob([JSON.stringify(window.emlabLastExperiment,null,2)],{type:'text/plain'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='EM_LAB_resultado_experimento.txt';a.click();URL.revokeObjectURL(a.href);};
const questions=[
 {q:'¿Qué relación permite calcular la longitud de onda en el vacío?',a:['λ = c/f','λ = f/c','λ = c·f'],correct:0,why:'La longitud de onda es la velocidad de propagación dividida entre la frecuencia.'},
 {q:'¿Qué representa el patrón de radiación?',a:['La distancia física de alcance','La distribución angular de radiación','La masa del conductor'],correct:1,why:'Describe cómo varía la radiación según la dirección.'},
 {q:'En un dipolo ideal, ¿dónde aparecen los nulos principales del patrón?',a:['Sobre el eje del dipolo','Perpendicular al dipolo','En todas las direcciones'],correct:0,why:'El dipolo ideal presenta radiación nula sobre su propio eje.'},
 {q:'¿Qué significa L/λ?',a:['La potencia radiada','La longitud eléctrica expresada en longitudes de onda','La eficiencia de adaptación'],correct:1,why:'Es la longitud física dividida entre la longitud de onda.'}
];
$('questions').innerHTML=questions.map((q,i)=>`<fieldset style="border:1px solid var(--line);border-radius:12px;margin:12px 0;padding:12px"><legend><b>${i+1}. ${q.q}</b></legend>${q.a.map((a,j)=>`<label style="display:block;margin:7px 0"><input type="radio" name="q${i}" value="${j}" required> ${a}</label>`).join('')}<div id="why${i}"></div></fieldset>`).join('');
$('quiz').onsubmit=e=>{e.preventDefault();let score=0;questions.forEach((q,i)=>{const chosen=Number(new FormData(e.target).get('q'+i));const ok=chosen===q.correct;if(ok)score++;$('why'+i).innerHTML=`<p style="color:${ok?'var(--green)':'var(--amber)'}"><b>${ok?'Correcto':'Revisa esta respuesta'}.</b> ${q.why}</p>`;});$('qResult').innerHTML=`<div class="formula" style="margin-top:14px">Resultado: <b>${score} de ${questions.length}</b> (${Math.round(score/questions.length*100)} %)</div>`;};
ejecutarExperimento();
abrir(0); ciclo();
})();
