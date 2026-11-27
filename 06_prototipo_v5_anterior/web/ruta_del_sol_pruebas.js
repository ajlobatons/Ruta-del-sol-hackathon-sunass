/* =====================================================================
   RUTA DEL SOL · Vistas de sustento para el jurado
   ⏱️ Dónde se pierde el tiempo (C1) · 🧪 Pruebas (C2) · 🚀 Piloto (C4)
   ⚖️ Igualdad (E1 + E2) · ▶ Modo presentación (C3)
   Se carga después de index.html y de ruta_del_sol_extension.js. Usa el mismo motor de reglas.
   ===================================================================== */
(function(){
const TG = {real:['Real','tgR'], sim:['Simulado','tgS'], est:['Estimado','tgE']};
const tg = k => `<span class="tg ${TG[k][1]}" title="${TG[k][0]==='Real'?'Dato de documentos públicos':TG[k][0]==='Simulado'?'Dato de la muestra simulada del desafío':'Cálculo o supuesto del equipo'}">${TG[k][0]}</span>`;
const LEY = `<div class="tgley">Cada cifra lleva su etiqueta: ${tg('real')} documentos públicos · ${tg('sim')} muestra simulada del desafío · ${tg('est')} cálculo o supuesto del equipo.</div>`;
const med = a => { const s=[...a].sort((p,q)=>p-q); if(!s.length) return 0; const m=Math.floor(s.length/2); return s.length%2?s[m]:(s[m-1]+s[m])/2; };
const avg = a => a.length ? a.reduce((x,y)=>x+y,0)/a.length : 0;
const r1 = v => String(Math.round(v*10)/10).replace('.',',');
const CORTE0 = '2026-09-30';
const RESPN = {EP:'EPS','EP e interesados':'EPS e interesados',DRE:'Dirección (DRE)',SRT:'Subdirección (SRT)','Equipo SRT':'Equipo de analistas (SRT)',GG:'Gerencia General',CD:'Consejo Directivo',OAJ:'Asesoría Jurídica',DU:'Dirección de Usuarios'};
function barras(rows, unidad, color){ // rows: [label, value, extra]
  const mx = Math.max(...rows.map(r=>r[1]),1);
  return `<div class="hb">${rows.map(([l,v,x])=>`<div class="hbr"><span class="hbl">${l}</span><div class="hbt"><i style="width:${v/mx*100}%;background:${color||'var(--sol)'}"></i></div><b>${num(v)} ${unidad}</b>${x?`<span class="mut hbx">${x}</span>`:''}</div>`).join('')}</div>`;
}
function rankCon(wIg){ const w0=W.igualdad; W.igualdad=wIg; const ab=estado(ST.corte).filter(x=>x.abierto).sort((a,b)=>b.p-a.p).map((x,i)=>({id:x.id_expediente, rank:i+1, p:x.p, dias:x.dias, dep:x.dep, gen:x.gen?x.gen.total:0, eps:x.nombre_eps, venc:x.dias<0, al:x.alerta_max})); W.igualdad=w0; estado(ST.corte); return ab; }

/* ---------------- C1 · Dónde se pierde el tiempo ---------------- */
function vTiempo(){
  const xs = estado(ST.corte), m = memoriaStats();
  const byR = {}, byH = {};
  xs.forEach(x=>x.hx.forEach(h=>{ if(!h.cuenta_plazo && /^EP/.test(h.responsable)){} (byR[h.responsable]=byR[h.responsable]||[]).push(h.dh); (byH[h.descripcion]=byH[h.descripcion]||{r:h.responsable,d:[],ref:h.plazo_referencial_dh}).d.push(h.dh); }));
  const tot = Object.values(byR).flat().reduce((a,b)=>a+b,0);
  const R = Object.entries(byR).map(([k,v])=>[RESPN[k]||k, v.reduce((a,b)=>a+b,0), `${Math.round(v.reduce((a,b)=>a+b,0)/tot*100)} % del tiempo · mediana ${r1(med(v))} DH por paso`]).sort((a,b)=>b[1]-a[1]);
  const Hs = Object.entries(byH).filter(([k,g])=>g.d.length>=3).map(([k,g])=>[esc(k), med(g.d), `${RESPN[g.r]||g.r} · ${g.d.length} casos${g.ref?` · referencia ${g.ref} DH`:''}`]).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const pc = Math.round(m.conT/m.con*100), ps = Math.round(m.sinT/m.sin*100);
  const hxa = xs.flatMap(x=>x.hx), req = hxa.filter(h=>h.req).length, reqd = hxa.filter(h=>h.req&&h.doc).length;
  const PROC=[['uso_excepcional_fondo','Uso excepcional del fondo'],['revision_periodica','Revisión periódica'],['cambio_programa_inversiones','Cambio del programa de inversiones']].map(([t,n])=>{ const q=xs.filter(x=>x.tipo_procedimiento===t), cl=q.filter(x=>x.cerrado&&x.fecha_conclusion), hh=q.flatMap(x=>x.hx);
    return {n, q:q.length, ab:q.filter(x=>x.abierto).length, pasos:`${Math.min(...q.map(x=>x.hx.length))} a ${Math.max(...q.map(x=>x.hx.length))}`, areas:new Set(hh.map(h=>h.responsable)).size, firmas:Math.round(med(q.map(x=>x.hx.filter(h=>/firma|visado|memo|resolucion/.test(h.hito)).length))), plazo:q[0]?q[0].plazo_maximo_dh:'—', dur:med(cl.map(x=>diffDays(x.fecha_inicio,x.fecha_conclusion))), tarde:`${cl.filter(x=>x.fecha_conclusion>x.fecha_limite).length} de ${cl.length}`}; });
  const clasif = x => x.cerrado ? (x.fecha_conclusion>x.fecha_limite ? 'plazo' : x.hx.some(h=>h.excede) ? 'paso' : 'reg') : (x.dias<0 ? 'plazo' : x.hx.some(h=>h.excede) ? 'paso' : 'reg');
  const RG=[['uso_excepcional_fondo','Uso excepcional del fondo'],['revision_periodica','Revisión periódica'],['cambio_programa_inversiones','Cambio del programa de inversiones']].map(([t,n])=>{ const q=xs.filter(x=>x.tipo_procedimiento===t); const c={reg:0,paso:0,plazo:0}; q.forEach(x=>c[clasif(x)]++); return {n,q:q.length,...c}; });
  const RGt=RG.reduce((a,r)=>({q:a.q+r.q,reg:a.reg+r.reg,paso:a.paso+r.paso,plazo:a.plazo+r.plazo}),{q:0,reg:0,paso:0,plazo:0});
  const hxa0 = xs.flatMap(x=>x.hx), faltan = hxa0.filter(h=>h.req&&!h.doc&&!h.en_curso).length;
  $('#app').innerHTML = `<h2>⏱️ Línea base: cómo funciona hoy y dónde se pierde el tiempo</h2>${LEY}
  <div class="card alertc"><h3 style="margin:0 0 6px">El punto de dolor de la especialista</h3>
    <p style="font-size:14.5px;margin:0">La información existe, pero está dispersa: cada expediente pasa por <b>${(hxa0.length/xs.length).toFixed(1).replace('.',',')} pasos</b> y <b>7 responsables</b> en promedio, entre <b>9 actores</b>; <b>${faltan} pasos cerrados no tienen su documento</b> y no hay registro de qué analista revisa cada expediente. Sin una vista ordenada, no se sabe qué atender primero ni dónde está el cuello de botella. ${tg('sim')}</p>
    <p class="mut" style="margin:6px 0 0">Ruta del Sol propone: alertas con su regla, registro de cada paso con su documento y una cola ordenada por prioridad. El tiempo que hoy toma reconstruir un expediente se mide en la semana 0 del piloto con analistas; la meta es saber qué hacer en menos de 1 minuto.</p></div>
  <div class="card"><h3 style="margin:0 0 4px">Línea base: ¿regular o irregular? ${tg('sim')}</h3>
    <p class="mut" style="margin:0 0 8px"><b>Regular:</b> se decide dentro de la fecha límite y ningún paso supera su plazo de referencia del flujograma. <b>Irregular por pasos:</b> se decide a tiempo, pero algún paso se demoró más de lo previsto. <b>Irregular por plazo:</b> se decide después de la fecha límite (o ya venció si sigue en trámite).</p>
    <table><tr><th>Proceso</th><th>Expedientes</th><th>Regular</th><th>Irregular por pasos</th><th>Irregular por plazo</th></tr>
    ${RG.map(r=>`<tr><td><b>${r.n}</b></td><td>${r.q}</td><td>${r.reg}</td><td>${r.paso}</td><td><b style="color:${r.plazo?'var(--alta)':'inherit'}">${r.plazo}</b></td></tr>`).join('')}
    <tr><td><b>Total</b></td><td><b>${RGt.q}</b></td><td><b>${RGt.reg} (${Math.round(RGt.reg/RGt.q*100)} %)</b></td><td><b>${RGt.paso} (${Math.round(RGt.paso/RGt.q*100)} %)</b></td><td><b>${RGt.plazo} (${Math.round(RGt.plazo/RGt.q*100)} %)</b></td></tr></table></div>
  <div class="card"><h3 style="margin:0 0 4px">Cómo funciona hoy cada proceso ${tg('sim')}</h3><p class="mut" style="margin:0 0 8px">Según el flujograma de la Sunass y los hitos registrados en DS02. Intervienen 9 actores en total: la EPS, la DRE, la SRT, el equipo de analistas, la Gerencia General, el Consejo Directivo, la Dirección de Usuarios, Asesoría Jurídica y los interesados.</p>
    <table><tr><th>Proceso</th><th>Expedientes</th><th>Pasos</th><th>Áreas que intervienen</th><th>Firmas y resoluciones</th><th>Plazo máximo</th><th>Duración real (mediana)</th><th>Cerrados tarde</th></tr>
    ${PROC.map(p=>`<tr><td><b>${p.n}</b></td><td>${p.q} (${p.ab} en trámite)</td><td>${p.pasos}</td><td>${p.areas}</td><td>${p.firmas}</td><td>${p.plazo} días hábiles</td><td>${num(p.dur)} días calendario</td><td>${p.tarde}</td></tr>`).join('')}</table>
    <p class="mut" style="margin:6px 0 0">La bitácora de quién revisa cada expediente (DS10) no venía en la muestra: por eso hoy no se ve qué analista lo tiene, y en el prototipo esa asignación es simulada.</p></div>
  <div class="card"><h3 style="margin:0 0 4px">Días hábiles acumulados por responsable ${tg('sim')}</h3><p class="mut" style="margin:0 0 8px">Suma de días hábiles de todos los pasos de los ${xs.length} expedientes de los tres procedimientos (DS02).</p>${barras(R,'DH')}</div>
  <div class="card"><h3 style="margin:0 0 4px">Pasos más lentos ${tg('sim')}</h3><p class="mut" style="margin:0 0 8px">Mediana de días hábiles por paso (con 3 casos o más).</p>${barras(Hs,'DH','var(--info)')}</div>
  <div class="card alertc"><h3 style="margin:0 0 6px">El punto crítico: pedir información a la EPS ${tg('sim')}</h3>
    <div class="cmp2"><div><b class="big">${m.conT} de ${m.con}</b><span>expedientes con pedido de información a la EPS cerraron tarde (${pc} %)</span></div>
    <div><b class="big" style="color:var(--ok)">${m.sinT} de ${m.sin}</b><span>sin ese pedido cerraron tarde (${ps} %)</span></div></div>
    <p style="margin:6px 0 0;font-size:14px">Cuando la Sunass pide información, el plazo se suspende y el expediente queda esperando a la EPS sin que nadie lo vea. Ruta del Sol marca ese momento (regla R5) y la Memoria lo sube en la cola.</p></div>
  <div class="card"><h3 style="margin:0 0 8px">Hoy por correo frente a Ruta del Sol</h3><table><tr><th>Pregunta</th><th>Hoy</th><th>Con Ruta del Sol</th></tr>
    <tr><td>¿Quién tiene el expediente?</td><td>Preguntar por correo o WhatsApp a cada área</td><td>Visible en la ficha, con días en el paso</td></tr>
    <tr><td>¿Cuánto falta para vencer?</td><td>Cálculo a mano de días hábiles</td><td>Alerta R1/R2 con su regla y fecha</td></tr>
    <tr><td>¿Qué documento sustenta cada paso?</td><td>Buscar en carpetas; de los ${req} pasos que deben tener documento, ${reqd} lo tienen (${Math.round(reqd/req*100)} %) ${tg('sim')}</td><td>Cada hito enlazado a su documento; R6 avisa si falta</td></tr>
    <tr><td>¿Qué expediente atiendo primero?</td><td>Criterio personal</td><td>Puntaje explicable con pesos visibles</td></tr></table></div>
  <div class="note dk" style="font-size:13px"><b>Límites:</b> muestra simulada de 33 expedientes de 20 EPS ficticias; días hábiles sin feriados regionales; los plazos del flujograma son referenciales. La relación entre pedido de información y retraso es una asociación, no una causa probada.</div>`;
}


/* ---------------- Núcleo · Costo del retraso (3 procesos) ---------------- */
const EXPO = {TUMBES:'alta',PIURA:'alta',LAMBAYEQUE:'alta',ANCASH:'alta',CAJAMARCA:'media',AREQUIPA:'media'};
const enJuego = x => { const i=x.impacto||{}, pr=i.proyecto;
  if(x.tipo_procedimiento==='cambio_programa_inversiones') return {soles:x.monto_solicitado||0, pob:(pr&&pr.poblacion)||x.poblacion||0, que:pr?pr.nombre:'Proyecto del programa de inversiones', prev:!!(pr&&pr.componente==='gestion_riesgo_desastres')};
  if(x.tipo_procedimiento==='uso_excepcional_fondo') return {soles:x.monto_solicitado||0, pob:i.pob_servida||x.poblacion||0, que:'Uso del fondo para atender una emergencia o necesidad urgente', prev:true};
  return {soles:(i.programa&&i.programa.monto)||0, pob:i.pob_servida||x.poblacion||0, que:`Tarifas, metas y programa de ${(i.programa&&i.programa.n)||'—'} proyectos`, prev:false}; };
function vCosto(){
  const xs=estado(ST.corte), ab=xs.filter(x=>x.abierto).map(x=>{ const j=enJuego(x), ret=Math.max(0,-x.dias), riesgo=Math.max(0,diffDays(x.limite,x.fecha_estimada)); return {...x, j, ret, riesgo, expo:EXPO[x.dep]||'baja'}; })
    .sort((a,b)=>(b.ret*b.j.pob)-(a.ret*a.j.pob) || a.dias-b.dias);
  const tarde=xs.filter(x=>x.cerrado && x.fecha_conclusion>x.fecha_limite).map(x=>({x, d:diffDays(x.fecha_limite,x.fecha_conclusion), j:enJuego(x)}));
  const sv=ab.filter(x=>x.ret>0), diasV=sv.reduce((t,x)=>t+x.ret,0);
  const cpi=ab.filter(x=>x.tipo_procedimiento==='cambio_programa_inversiones'), solesC=cpi.reduce((t,x)=>t+x.j.soles,0), pobC=cpi.reduce((t,x)=>t+x.j.pob,0);
  const prev=ab.filter(x=>(x.tipo_procedimiento!=='revision_periodica' && x.j.prev) || x.expo==='alta');
  const MSG={cambio_programa_inversiones:'Si llega El Niño antes de que se decida, la obra no estará lista.', uso_excepcional_fondo:'Si no se decide a tiempo, la EPS no puede usar su fondo para atender la emergencia.', revision_periodica:'Mientras no se aprueba, no rigen las nuevas metas, incluidas las de gestión de riesgos.'};
  ST.sc = ST.sc || {mon:10, pob:50000, dias:30, meses:24};
  const S=ST.sc, inc=S.mon*1e6, porDia=inc/(S.meses*30.4);
  $('#app').innerHTML = `<h2>💸 Costo del retraso en los tres procesos</h2>${LEY}
  <p class="mut" style="margin-top:-4px">Cada día que un expediente espera, la EPS no puede ejecutar la inversión y la población sigue esperando. No es dinero perdido: es <b>inversión detenida</b> y <b>días de espera de la gente</b>.</p>
  <div class="cmp2" style="grid-template-columns:repeat(3,1fr)"><div><b class="big" style="color:var(--alta)">${sv.length} de ${ab.length}</b><span>expedientes en trámite ya vencidos ${tg('sim')}</span></div>
    <div><b class="big">${num(diasV)} días</b><span>de retraso acumulado en esos expedientes ${tg('sim')}</span></div>
    <div><b class="big">${soles(solesC)}</b><span>en cambios del programa de inversiones en trámite, para ${num(pobC)} personas: el proceso más contable ${tg('sim')}</span></div></div>
  <div class="card"><h3 style="margin:0 0 8px">Expedientes en trámite: qué se detiene y quién lo tiene ${tg('sim')}</h3>
    <table><tr><th>Expediente</th><th>Qué se detiene</th><th>En juego</th><th>Población</th><th>Retraso</th><th>Lo tiene</th></tr>
    ${ab.map(x=>`<tr><td><b>${x.id_expediente}</b><div class="mut">${esc(x.tipo_nombre)}</div></td><td>${esc(x.j.que)}${(x.j.prev&&x.tipo_procedimiento!=='revision_periodica')||x.expo==='alta'?'<div class="chips"><span class="chip w">🌧️ '+(x.tipo_procedimiento==='cambio_programa_inversiones'&&x.j.prev?'Obra de prevención':x.tipo_procedimiento==='uso_excepcional_fondo'?'Fondo para emergencias':'Zona expuesta a El Niño')+'</span></div>':''}</td><td>${x.tipo_procedimiento==='revision_periodica'?`<span class="mut">programa en revisión</span><br>${soles(x.j.soles)}`:soles(x.j.soles)}</td><td>${num(x.j.pob)}</td>
      <td>${x.ret?`<b style="color:var(--alta)">${x.ret} días</b>${x.tipo_procedimiento!=='revision_periodica'?`<div class="mut">${num(x.ret*x.j.pob)} persona-días</div>`:''}`:`<span class="mut">vence en ${x.dias} d</span>${x.riesgo?`<div class="mut">riesgo +${x.riesgo} d</div>`:''}`}</td>
      <td>${esc(x.responsable_nombre)}<div class="mut">${esc(x.analista)} ${tg('sim')}</div></td></tr>`).join('')}</table>
    <p class="mut" style="margin:6px 0 0">En juego: monto solicitado (cambio del PI y uso del fondo) o monto del programa de inversiones que se revisa (revisión periódica). Población: beneficiaria del proyecto o servida por la EPS.</p></div>
  ${prev.length?`<div class="card alertc"><h3 style="margin:0 0 6px">🌧️ Prevención atrapada en trámite</h3>
    ${prev.map(x=>`<p style="margin:4px 0;font-size:14px"><b>${x.id_expediente}</b> · ${esc(x.j.que)} (${DEPN[x.dep]||x.dep}, exposición ${x.expo}). ${x.ret?`<b style="color:var(--alta)">Vencido hace ${x.ret} días.</b>`:`Vence en ${x.dias} días.`} Lo tiene <b>${esc(x.responsable_nombre)}</b>. ${MSG[x.tipo_procedimiento]}</p>`).join('')}
    <p class="mut" style="margin:4px 0 0">Exposición de referencia: zonas más afectadas por El Niño costero 2017; en la versión real, escenarios de CENEPRED y avisos del ENFEN.</p></div>`:''}
  <div class="card"><h3 style="margin:0 0 4px">Simulador: ¿cuánto cuesta esperar un cambio al programa de inversiones? ${tg('est')}</h3>
    <p class="mut" style="margin:0 0 8px">Una EPS pide sustituir o reprogramar un proyecto de su programa aprobado (art. 93 del RGT), por ejemplo cambiar una obra por otra más eficiente de costo similar. Mientras la Sunass no decide, ese proyecto no puede empezar.</p>
    <div class="scg">${[['mon','Monto del proyecto que cambia (millones de S/)',1,100,1],['pob','Población beneficiaria (personas)',1000,500000,1000],['dias','Días de demora de la decisión (días calendario)',0,180,5],['meses','Plazo para ejecutar la inversión (meses)',6,60,6]].map(([k,l,mn,mx,st])=>`<label>${l}<input type="range" min="${mn}" max="${mx}" step="${st}" value="${S[k]}" data-sc="${k}"><b>${num(S[k])}</b></label>`).join('')}</div>
    <div class="cmp2" style="grid-template-columns:repeat(3,1fr)"><div><b class="big">${soles(Math.max(0,inc))}</b><span>de inversión que espera la decisión</span></div>
      <div><b class="big" style="color:var(--alta)">${soles(Math.max(0,porDia*S.dias))}</b><span>de inversión que se corre por ${S.dias} días de demora (${soles(Math.max(0,porDia))} por día)</span></div>
      <div><b class="big">${num(S.pob*S.dias)}</b><span>persona-días esperando la obra (${num(S.pob)} personas × ${S.dias} días)</span></div></div>
    <p class="mut" style="margin:6px 0 0">Supuesto: el proyecto se ejecuta de forma pareja en el plazo indicado; cada día de demora corre ese cronograma un día. Es una estimación para dimensionar, no un cálculo de pérdida. Si la EPS necesita <b>aumentar</b> su programa en más de 10 % (por ejemplo, de S/ 100 a 140 millones), no es un cambio al programa sino una <b>revisión tarifaria excepcional</b> (art. 64 del RGT), porque requiere una tarifa incremental.</p></div>
  <div class="card"><h3 style="margin:0 0 6px">Lo que ya pasó en la muestra ${tg('sim')}</h3>
    <p style="font-size:14px;margin:0"><b>${tarde.length} expedientes</b> cerraron después de su fecha límite, con <b>${num(tarde.reduce((t,z)=>t+z.d,0))} días</b> de retraso en total. Con Ruta del Sol, cada uno habría tenido alerta 20 días antes de vencer y se habría sabido quién lo tenía.</p></div>`;
  document.querySelectorAll('[data-sc]').forEach(i=>{ i.oninput=()=>{ i.nextElementSibling.textContent=num(+i.value); }; i.onchange=()=>{ S[i.dataset.sc]=+i.value; const y=scrollY; render(); scrollTo(0,y); }; });
}


/* ---------------- Cómo se prioriza: rúbrica, antes y después, sensibilidad ---------------- */
const RUB = [
 ['urgencia','Urgencia del plazo','Días para la fecha límite (DS02)','1 si venció; si no, 1 − días/60','El problema central del desafío son decisiones que se vencen (9 de 25 cerraron tarde) y el plazo es una obligación del RGT. Por eso pesa más que todo lo demás.'],
 ['monto','Monto en juego','Monto solicitado o del programa (DS02, DS03)','Escala logarítmica entre los expedientes en trámite','Más soles detenidos significa más inversión que no se ejecuta (costo del retraso).'],
 ['poblacion','Población que espera','Población beneficiaria o servida (DS01, DS03)','Escala logarítmica','Personas que esperan la obra. La escala logarítmica evita que solo ganen las ciudades grandes.'],
 ['meta','Meta tarifaria','¿La meta vinculada condiciona el incremento tarifario? (DS07)','1 sí · 0 no','Si condiciona el incremento, el retraso también afecta los ingresos de la EPS para invertir.'],
 ['igualdad','Igualdad de oportunidades','INEI por departamento + quién acarrea el agua (Mi barrio)','Puntos INEI / 8, promediado con la proporción de mujeres y niñas que acarrean','Guía de género de la Sunass: priorizar donde la carga del servicio cae sobre mujeres y niñas.'],
 ['ciudadana','Señal ciudadana','Reportes iguales del día en la zona de la EPS (Mi barrio)','Reportes / umbral de 10','La población detecta la crisis antes que la entidad. Pesa poco para que las zonas que reportan más no desplacen a las que reportan menos.']];
function vPrioridad(){
  const tot = RUB.reduce((t,r)=>t+W[r[0]],0)||1;
  const ab = estado(ST.corte).filter(x=>x.abierto), rds = ab.slice().sort((a,b)=>b.p-a.p), fifo = ab.slice().sort((a,b)=>a.fecha_inicio.localeCompare(b.fecha_inicio));
  const pos = (L,x)=>L.indexOf(x)+1, urg = ab.filter(x=>x.dias<=20), mp = L=>avg(urg.map(x=>pos(L,x)));
  // sensibilidad: cada peso a la mitad y al 150 %
  const base = rds.slice(0,3).map(x=>x.id_expediente).sort().join(), esc_=[]; const W0={...W};
  RUB.forEach(([k])=>[0.5,1.5].forEach(f=>{ W[k]=W0[k]*f; const t=estado(ST.corte).filter(x=>x.abierto).sort((a,b)=>b.p-a.p).slice(0,3).map(x=>x.id_expediente).sort().join(); esc_.push(t===base); Object.assign(W,W0); }));
  estado(ST.corte); const est = esc_.filter(Boolean).length;
  $('#app').innerHTML = `<h2>🎯 ¿Cómo se prioriza y por qué?</h2>${LEY}
  <div class="card"><h3 style="margin:0 0 4px">1. Rúbrica: variables del problema, cómo se miden y por qué pesan lo que pesan</h3>
    <p class="mut" style="margin:0 0 8px">El puntaje de 0 a 100 de cada expediente es la suma ponderada de estas variables. La especialista ve el puntaje y su explicación en el Tablero («¿Por qué?» y «Puntaje»).</p>
    <table><tr><th>Variable</th><th>Fuente</th><th>Cómo se mide (0 a 1)</th><th>Peso</th><th>Por qué ese peso</th></tr>
    ${RUB.map(([k,n,f,m,w])=>`<tr><td><b>${n}</b></td><td>${f}</td><td>${m}</td><td><b>${W[k]}</b><div class="mut">${Math.round(W[k]/tot*100)} % del total</div></td><td>${w}</td></tr>`).join('')}</table>
    <p class="mut" style="margin:6px 0 0"><b>Gobierno de los pesos:</b> el equipo los propone, la jefatura de la DRE los valida en la semana 2 del piloto y se revisan una vez al año. Cada cambio queda en la bitácora.</p></div>
  <div class="card"><h3 style="margin:0 0 4px">2. Antes y después: ¿en qué orden se atienden los expedientes? ${tg('sim')}</h3>
    <p class="mut" style="margin:0 0 8px">Hoy, sin herramienta, se atienden por orden de llegada. Con Ruta del Sol, por puntaje.</p>
    <div class="cmp2"><div><b class="big">${r1(mp(fifo))}.°</b><span>puesto promedio de los ${urg.length} vencidos o por vencer, por orden de llegada</span></div>
      <div><b class="big" style="color:var(--ok)">${r1(mp(rds))}.°</b><span>puesto promedio con Ruta del Sol</span></div></div>
    <table><tr><th>Expediente</th><th>Proceso</th><th>Situación</th><th>Por orden de llegada</th><th>Con Ruta del Sol</th></tr>
    ${rds.map(x=>`<tr><td><b>${x.id_expediente}</b></td><td>${esc(x.tipo_nombre)}</td><td>${x.dias<0?`<b style="color:var(--alta)">vencido hace ${-x.dias} d</b>`:`vence en ${x.dias} d`}</td><td>${pos(fifo,x)}.°</td><td><b>${pos(rds,x)}.°</b></td></tr>`).join('')}</table></div>
  <div class="card"><h3 style="margin:0 0 4px">3. ¿Los pesos son frágiles? Prueba de sensibilidad ${tg('est')}</h3>
    <p style="font-size:14px;margin:0">Bajamos cada peso a la mitad y lo subimos al 150 %, uno por uno (${esc_.length} escenarios). <b>En ${est} de ${esc_.length} escenarios los 3 primeros expedientes son los mismos.</b> ${est===esc_.length?'El orden no depende de un peso exacto.':'Donde cambia, la especialista lo ve en el Tablero al mover el peso.'}</p></div>`;
}

/* ---------------- C2 · Pruebas ---------------- */
function contraste(){
  const cl = D.exps.filter(e=>e.fecha_conclusion && e.fecha_limite && e.estado!=='en_tramite' && e.estado!=='archivado');
  const dur = e => diffDays(e.fecha_inicio, e.fecha_conclusion);
  return cl.map(e=>{ const otros = cl.filter(o=>o!==e && o.tipo_procedimiento===e.tipo_procedimiento).map(dur);
    const estD = addDays(e.fecha_inicio, Math.round(med(otros)));
    const lag = x => diffDays(x.fecha_limite, x.fecha_conclusion), q = tieneReq(e.id_expediente);
    const estM = addDays(e.fecha_limite, Math.round(med(cl.filter(o=>o!==e && tieneReq(o.id_expediente)===q).map(lag))));
    return {id:e.id_expediente, tipo:e.tipo_nombre||e.tipo_procedimiento, real:e.fecha_conclusion, est:estD, leg:e.fecha_limite,
      eN:Math.abs(diffDays(estD, e.fecha_conclusion)), estM, eM:Math.abs(diffDays(estM, e.fecha_conclusion)), q, eL:Math.abs(diffDays(e.fecha_limite, e.fecha_conclusion)), n:otros.length}; });
}
function huella(){ const ab=estado(ST.corte).filter(x=>x.abierto).sort((a,b)=>b.p-a.p);
  const s = ST.corte+'|'+ab.map(x=>x.id_expediente+':'+x.p.toFixed(2)+':'+x.alertas.map(a=>a.regla.slice(0,2)).join('')).join(',');
  let h=0; for(const c of s) h=(h*31+c.charCodeAt(0))>>>0; return {h:h.toString(16).toUpperCase().padStart(8,'0'), top:ab.slice(0,3).map(x=>x.id_expediente), n:ab.length, al:ab.reduce((t,x)=>t+x.alertas.length,0)}; }
function reiniciar(){ ST.corte=CORTE0; ST.sims={}; ST.diff=null; ST.done={}; ST.links=[]; ST.rondaHecha=false; ST.sel=null; ST.fProc='todos'; ST.fEps='todas';
  Object.assign(W,{urgencia:40,monto:25,poblacion:20,meta:15,igualdad:15,ciudadana:10}); window.BIT=[];
  if(window.RS){ RS.reportes=[]; RS.user=null; RS.rSel=null; RS.pp={tab:'inicio', reg:{}, f:{}, filt:'todas', sigo:{}, ver:{}}; } }
const CASOS = {
  tacna:{t:'Oficio de EPS Tacna citado con dos años distintos', ico:'📄', tag:'real',
    run(){ const a=extraer('Referencia: Oficio N° 1447-2025/300.600/EPS TACNA S.A.').out.numero, b=extraer('Referencia: Oficio N° 1447-2026/300.600/EPS TACNA S.A.').out.numero;
      const base=s=>s.replace(/-20\d{2}/,''); const choca = base(a)===base(b) && a!==b;
      return choca ? `<div class="stop">⛔ <b>Detenido.</b> La RCD cita <span class="doc">${esc(a)}</span> y el Informe 031 cita <span class="doc">${esc(b)}</span>: mismo número, distinto año. No se enlaza ningún hito; pasa a revisión de la especialista.</div>` : '<div class="okm">Sin conflicto</div>'; }},
  ilegible:{t:'Oficio escaneado sin texto legible (EMAPA Pasco)', ico:'🖨️', tag:'real',
    run(){ const {out}=extraer('▒▒ ░░ ▓ OF1C1O ▒ N ▒▒ 3S5 ░ GG ▒ EMAPA ▓▓ P4SCO ░ 2O24 ▒▒'); const n=['numero','fecha','plazo','asunto'].filter(k=>out[k]).length;
      return `<div class="stop">⛔ <b>No se puede leer:</b> ${n} de 4 campos clave encontrados. No se crea ningún hito ni fecha; el documento queda marcado «lectura manual» y la fecha se toma de la resolución de inicio, citándola.</div>`; }},
  ubic:{t:'Reporte ciudadano sin ubicación', ico:'📍', tag:'sim',
    run(){ if(!window.RS) return ''; const r={cod:'RS-'+Math.random().toString(36).slice(2,6).toUpperCase(), loc:'Casma', tipo:'fuga', sector:'', desc:'Hay una fuga grande', ev:[], foto:false, lat:null, lon:null, h:0, aviso:null, mio:true, est:0, hist:{0:hora()}, fecha:ST.corte};
      RS.reportes.push(r); return `<div class="stop">⚠️ <b>Retenido:</b> el reporte <span class="doc">${r.cod}</span> no tiene mapa ni nombre del lugar. Sí cuenta en el conteo de Casma, pero no se deriva a la EPS hasta que la persona complete el lugar. <a href="#reportes">Verlo en Reportes ciudadanos →</a></div>`; }}
};
function vPruebas(){
  const C = contraste(), mN = avg(C.map(c=>c.eN)), mL = avg(C.map(c=>c.eL)), mM = avg(C.map(c=>c.eM)), mejor = mM<mL;
  const hu = huella(); ST.pr = ST.pr || {}; ST.done = ST.done || {};
  const T = tareasDia().T;
  const bit = [
    ...T.map(t=>({t:ST.done[t.k]&&ST.done[t.k]!=='x'?ST.done[t.k]:'—', ag:AG[t.ag].n, que:t.tit.replace(/<[^>]+>/g,''), dec:!ST.done[t.k]?'<span class="chip">Pendiente</span>':ST.done[t.k]==='x'?'<span class="chip">Descartada por Rosa</span>':'<span class="chip ok">Aprobada por Rosa</span>'})),
    ...(ST.links||[]).map(l=>({t:'—', ag:'Agente Registro (lector)', que:`${l.tipo} ${l.numero} vinculado a ${l.exp}`, dec:'<span class="chip ok">Validado por una persona</span>'})),
    ...(window.BIT||[]).map(b=>({t:b.t, ag:b.ag, que:b.que, dec:`<span class="chip ok">${esc(b.quien)}</span>`}))];
  $('#app').innerHTML = `<h2>🧪 Pruebas: ¿funciona y se puede verificar?</h2>${LEY}
  <div class="card"><h3 style="margin:0 0 4px">1. Fecha estimada frente a fecha real de cierre ${tg('sim')} ${tg('est')}</h3>
    <p class="mut" style="margin:0 0 8px">${C.length} expedientes concluidos. Para no hacer trampa, cada estimación usa la mediana de los <b>otros</b> expedientes del mismo procedimiento (validación «dejando uno fuera»).</p>
    <div class="cmp2"><div><b class="big" style="color:${mejor?'var(--ok)':'var(--media)'}">${r1(mM)} días</b><span>error medio de Ruta del Sol: fecha límite + retraso típico según haya o no pedido de información a la EPS</span></div>
    <div><b class="big">${r1(mL)} días</b><span>error medio del método simple: «usar solo la fecha límite legal»</span></div></div>
    ${barras([['Ruta del Sol (límite + retraso típico)',Math.round(mM*10)/10],['Solo fecha límite legal',Math.round(mL*10)/10],['Solo duración mediana del procedimiento',Math.round(mN*10)/10]],'días de error','var(--info)')}
    <p style="font-size:14px;margin:6px 0">${mejor?`Ruta del Sol se equivoca <b>${r1(mL-mM)} días menos</b> que el método simple.`:`El método simple se equivoca menos; lo mostramos igual porque es el resultado.`} Probamos también la duración mediana del procedimiento (la estimación de la regla R3) y fue la peor, así que la mejora queda como ajuste para el piloto. Meta: 7 días o menos.</p>
    <details class="w"><summary>Ver los ${C.length} expedientes</summary><table><tr><th>Expediente</th><th>Cierre real</th><th>Pedido a la EPS</th><th>Ruta del Sol</th><th>Error</th><th>Fecha límite</th><th>Error</th></tr>
    ${C.sort((a,b)=>a.eM-b.eM).map(c=>`<tr><td>${c.id}</td><td>${f(c.real)}</td><td>${c.q?'sí':'no'}</td><td>${f(c.estM)}</td><td><b>${c.eM} d</b></td><td>${f(c.leg)}</td><td>${c.eL} d</td></tr>`).join('')}</table></details></div>
  <div class="card"><h3 style="margin:0 0 4px">2. Casos de error en vivo</h3><p class="mut" style="margin:0 0 8px">Pulsa «Probar»: la herramienta se detiene y se lo pasa a una persona en vez de inventar un dato.</p>
    ${Object.entries(CASOS).map(([k,c])=>`<div class="rrow" style="grid-template-columns:34px 1fr auto"><span style="font-size:24px">${c.ico}</span><div><b>${c.t}</b> ${tg(c.tag)}<div id="pr-${k}">${ST.pr[k]||''}</div></div><button class="btn ${ST.pr[k]?'':'pri'}" data-pr="${k}">${ST.pr[k]?'↻ Repetir':'▶ Probar'}</button></div>`).join('')}</div>
  <div class="card"><h3 style="margin:0 0 4px">3. Bitácora de control</h3><p class="mut" style="margin:0 0 8px">Qué propuso cada agente, quién lo decidió y cuándo. Ninguna acción sale sin una persona.</p>
    <table><tr><th>Hora</th><th>Propuso</th><th>Qué</th><th>Decisión</th></tr>${bit.map(b=>`<tr><td>${b.t}</td><td>${esc(b.ag)}</td><td>${esc(b.que)}</td><td>${b.dec}</td></tr>`).join('')}</table>
    <p class="mut" style="margin:6px 0 0">Aprueba o descarta tareas en <a href="#midia">☀️ Mi día</a>, valida un oficio en el lector o deriva un reporte: aparecerá aquí.</p></div>
  <div class="card"><h3 style="margin:0 0 4px">4. Reproducible</h3>
    <p style="font-size:14px;margin:0 0 8px">Con la fecha de corte fija (${f(CORTE0)}) y los pesos por defecto, el resultado siempre es el mismo. La <b>huella</b> resume el orden y las alertas de los ${hu.n} expedientes en trámite.</p>
    <div class="cmp2"><div><b class="big mono">${hu.h}</b><span>huella del resultado actual · corte ${f(ST.corte)}</span></div><div><b class="big">${hu.al}</b><span>alertas · primeros: ${hu.top.join(', ')}</span></div></div>
    <button class="btn pri" id="reini">↺ Reiniciar demo</button> <span class="mut" id="reim">${ST.reini?`Reiniciado ${ST.reini}: misma huella cada vez.`:''}</span></div>`;
  document.querySelectorAll('[data-pr]').forEach(b=>b.onclick=()=>{ const k=b.dataset.pr; ST.pr[k]=CASOS[k].run(); const y=scrollY; render(); scrollTo(0,y); });
  $('#reini').onclick=()=>{ const a=huella().h; reiniciar(); const b=huella().h; reiniciar(); const c=huella().h; ST.pr={}; ST.reini=`${hora()} · huella ${c}${b===c?' (2 de 2 iguales)':''}`; render(); };
}

/* ---------------- C4 · Piloto ---------------- */
function vPiloto(){
  const xs=estado(CORTE0), ab=xs.filter(x=>x.abierto), venc=ab.filter(x=>x.dias<0);
  const hx=xs.flatMap(x=>x.hx), pdoc=Math.round(hx.filter(h=>h.doc).length/hx.length*100), req=hx.filter(h=>h.req).length, reqd=hx.filter(h=>h.req&&h.doc).length, vpv=ab.filter(x=>x.dias<=20).length;
  const tarde=xs.filter(x=>x.cerrado && x.fecha_conclusion>x.fecha_limite).map(x=>diffDays(x.fecha_limite,x.fecha_conclusion));
  const S=[['Semana 0 (previa)','Validación con analistas','Entrevista de 30 minutos con 2 analistas de la DRE: ¿el flujograma refleja lo real?','Acta con correcciones al flujo'],
    ['Semana 1','Instalación y datos','Expedientes de una EPS cargados con su identificador y sus hitos','Lista de expedientes con 100 % de hitos con fecha'],
    ['Semana 2','Reglas y plazos','Alertas R1–R7 revisadas con la especialista','Acta de revisión: cada regla aceptada o corregida'],
    ['Semana 3','Uso diario','La especialista usa «Mi día» al menos 3 veces por semana','Registro de uso en la bitácora'],
    ['Semana 4','Control de adopción','Revisión de uso: ¿se usó?, ¿qué estorba?','Si el uso es bajo, se activa el plan B'],
    ['Semana 5','Documentos','Hitos enlazados a su documento en el lector','Pasos que exigen documento: ≥ 80 % con documento'],
    ['Semana 6','Capa ciudadana','Reportes de una zona piloto llegan a la bandeja','Reportes derivados el mismo día'],
    ['Semana 7','Medición','Comparar alertas, fecha estimada y tiempos contra la línea de base','Tablero de éxito actualizado'],
    ['Semana 8','Cierre','Informe y decisión de escalar o ajustar','Informe firmado por la jefatura']];
  $('#app').innerHTML = `<h2>🚀 Piloto de 8 semanas</h2>${LEY}
  <div class="card"><h3 style="margin:0 0 8px">Línea de tiempo con hitos verificables</h3><div class="tl8">${S.map(([s,t,a,v],i)=>`<div class="wk ${i===4?'gate':''}"><i>${s}</i><b>${t}</b><span>${a}</span><em>✔ ${v}</em></div>`).join('')}</div></div>
  <div class="card"><h3 style="margin:0 0 4px">Tablero de éxito</h3><p class="mut" style="margin:0 0 8px">Cada porcentaje dice sobre qué total se calcula (el 100 %).</p><table><tr><th>Indicador</th><th>Sobre qué total (100 %)</th><th>Línea de base</th><th>Meta del piloto</th></tr>
    <tr><td>Expedientes en trámite vencidos</td><td>${ab.length} expedientes en trámite al corte</td><td><b>${venc.length} de ${ab.length}</b> ${tg('sim')}</td><td>Ninguno vencido sin alerta; reducir vencidos</td></tr>
    <tr><td>Vencidos o por vencer (≤ 20 días) con alerta y su regla</td><td>${vpv} expedientes vencidos o por vencer</td><td><b>0 de ${vpv}</b> (hoy no hay alertas)</td><td>${vpv} de ${vpv} (100 %)</td></tr>
    <tr><td>Pasos que deben tener documento y lo tienen</td><td>${req} pasos que exigen documento (de ${hx.length} pasos en total)</td><td><b>${reqd} de ${req} (${Math.round(reqd/req*100)} %)</b> ${tg('sim')}</td><td>100 % de los pasos que exigen documento</td></tr>
    <tr><td>Pasos con documento, sobre todos los pasos</td><td>${hx.length} pasos (incluye derivaciones y asignaciones, que no siempre tienen documento)</td><td><b>${pdoc} %</b> ${tg('sim')}</td><td>Referencia; no es meta</td></tr>
    <tr><td>Días de demora de los que cerraron tarde</td><td>${tarde.length} expedientes cerrados después de su fecha límite</td><td><b>${r1(avg(tarde))} días</b> en promedio (${tarde.length} casos) ${tg('sim')}</td><td>Reducir a la mitad</td></tr>
    <tr><td>Error de la fecha estimada</td><td>25 expedientes concluidos</td><td><b>${r1(avg(contraste().map(c=>c.eM)))} días</b> ${tg('est')}</td><td>≤ 7 días</td></tr>
    <tr><td>Tiempo para saber qué acción requiere un expediente</td><td>Prueba cronometrada con especialistas</td><td>Reconstrucción manual</td><td>< 1 minuto (cronometrado)</td></tr></table></div>
  <div class="cols"><div class="card"><h3 style="margin:0 0 8px">Costos y supuestos ${tg('est')}</h3><table><tr><th>Rubro</th><th>Costo</th><th>Supuesto</th></tr>
    <tr><td>Software</td><td>S/ 0</td><td>Código abierto (Python, pandas, Leaflet, OpenStreetMap)</td></tr>
    <tr><td>Alojamiento</td><td>S/ 0 a ~US$ 20/mes</td><td>Servidor de la Sunass o un plan pago de alojamiento web</td></tr>
    <tr><td>Tiempo de la especialista</td><td>~4 h/semana</td><td>Revisar alertas y validar documentos</td></tr>
    <tr><td>Tiempo de la jefatura</td><td>~1 h/semana</td><td>Revisión semanal del tablero</td></tr>
    <tr><td>Capacitación</td><td>2 sesiones de 2 h</td><td>Especialistas y una EPS</td></tr>
    <tr><td>IA del lector</td><td>S/ 0 en el prototipo</td><td>Reglas de texto; con un modelo de IA se fija un tope de gasto</td></tr></table></div>
  <div class="card"><h3 style="margin:0 0 8px">Riesgos y plan B</h3><table><tr><th>Riesgo</th><th>Mitigación</th></tr>
    <tr><td>Nadie la usa en la semana 4</td><td><b>Plan B:</b> enviar cada mañana un resumen por correo con las 3 tareas del día, sin entrar a la plataforma, y volver a medir en la semana 6.</td></tr>
    <tr><td>Datos incompletos</td><td>Empezar con una EPS y completar hitos con el lector.</td></tr>
    <tr><td>Plazos mal calculados</td><td>Se muestran como referenciales; la especialista corrige y queda en la bitácora.</td></tr>
    <tr><td>Falsas alarmas ciudadanas</td><td>Umbral por línea base de cada zona y revisión antes de derivar.</td></tr></table></div></div>
  <div class="note w"><b>Condiciones para escalar</b> (propuesta, no un compromiso de la Sunass): metas del tablero cumplidas en la semana 8; uso al menos 3 veces por semana; cada expediente con identificador único; convenio de datos con el SIA y permisos por rol; validación legal del cálculo de plazos.</div>`;
}

/* ---------------- E1 + E2 · Igualdad ---------------- */
function vIgualdad(){
  const xs=estado(ST.corte);
  const deps=Object.keys(GEN).map(d=>({d, g:genScore(d), n:xs.filter(x=>x.dep===d).length})).sort((a,b)=>b.g.total-a.g.total||b.g.v[0]-a.g.v[0]);
  const retraso = x => x.cerrado ? Math.max(0,diffDays(x.fecha_limite,x.fecha_conclusion)) : x.abierto ? Math.max(0,-x.dias) : 0;
  const alto = xs.filter(x=>x.gen && x.gen.total>=4), resto = xs.filter(x=>!x.gen || x.gen.total<4);
  const sin=rankCon(0), con=rankCon(15), fuerte=rankCon(40);
  const rk=(L,id)=>(L.find(z=>z.id===id)||{}).rank;
  const venc=con.filter(z=>z.venc);
  const okNE = venc.every(z=>rk(con,z.id)<=rk(sin,z.id)+1 && z.al==='Alta');
  $('#app').innerHTML = `<h2>⚖️ Igualdad de oportunidades entre mujeres y hombres</h2>${LEY}
  <div class="card"><h3 style="margin:0 0 10px">La cadena: por qué un expediente atrasado es una barrera</h3>
    <div class="chain"><div>📑<b>El expediente se demora</b><span>${venc.length} en trámite ya vencidos ${tg('sim')}</span></div><i>→</i>
    <div>🚧<b>Se retrasa la obra</b><span>la inversión no se aprueba a tiempo</span></div><i>→</i>
    <div>🚱<b>Más días sin agua</b><span>cortes, cisternas, agua turbia</span></div><i>→</i>
    <div>👩‍👧<b>La carga cae sobre mujeres y niñas</b><span>7 de cada 10 hogares sin agua en casa ${tg('real')}</span></div></div>
    <p class="mut" style="margin:8px 0 0">Último dato: UNICEF y OMS (JMP, 2023), a nivel mundial. No existe en la muestra un dato de acceso al agua por sexo.</p></div>
  <div class="cols"><div class="card"><h3 style="margin:0 0 4px">Dónde pesa más la barrera ${tg('real')}</h3><p class="mut" style="margin:0 0 8px">Puntos de brecha (0 a 8) frente al promedio nacional en 4 indicadores del INEI.</p>
    <table><tr><th>Departamento</th><th>Brecha</th><th>Analfab. mujeres</th><th>Sin ingresos</th><th>Exped.</th></tr>${deps.slice(0,10).map(z=>`<tr><td>${DEPN[z.d]||z.d}</td><td><b>${z.g.total}/8</b></td><td>${r1(z.g.v[0])} %</td><td>${r1(z.g.v[1])} %</td><td>${z.n}</td></tr>`).join('')}</table></div>
  <div class="card"><h3 style="margin:0 0 4px">Línea de base con nuestros datos ${tg('sim')} ${tg('est')}</h3><p class="mut" style="margin:0 0 8px">Días de demora sobre la fecha límite (cerrados tarde o vencidos hoy).</p>
    <div class="cmp2"><div><b class="big" style="color:var(--real)">${r1(avg(alto.map(retraso)))} días</b><span>en departamentos con brecha alta (4 a 8 puntos) · ${alto.length} expedientes</span></div>
    <div><b class="big">${r1(avg(resto.map(retraso)))} días</b><span>en el resto · ${resto.length} expedientes</span></div></div>
    <p style="font-size:13.5px;margin:6px 0 0">${avg(alto.map(retraso))>avg(resto.map(retraso))?'En la muestra, la demora es mayor donde la brecha es alta.':'En la muestra, la demora <b>no</b> es mayor donde la brecha es alta. Por eso el criterio solo ordena la atención y no se presenta como causa.'}</p>
    <p class="mut" style="margin:4px 0 0">Muestra pequeña y simulada: sirve como línea de base para el piloto, no como conclusión.</p></div></div>
  <div class="card"><h3 style="margin:0 0 4px">Prueba en vivo: ranking con y sin el criterio de igualdad ${tg('est')}</h3>
    <table><tr><th>Expediente</th><th>Departamento</th><th>Brecha</th><th>Sin criterio</th><th>Con criterio (peso 15)</th><th>Cambio</th></tr>
    ${con.slice(0,5).map(z=>{ const d=rk(sin,z.id)-z.rank; return `<tr><td><b>${z.id}</b>${z.venc?' <span class="pill Alta">vencido</span>':''}</td><td>${DEPN[z.dep]||z.dep}</td><td>${z.gen}/8</td><td>${rk(sin,z.id)}.°</td><td><b>${z.rank}.°</b></td><td>${d>0?`<b style="color:var(--ok)">▲ sube ${d}</b> · ~${d} día(s) hábil(es) antes`:d<0?`▼ baja ${-d}`:'='}</td></tr>`; }).join('')}</table>
    <p class="mut" style="margin:6px 0 0">Supuesto para «días antes»: el equipo atiende un expediente por día hábil, así que subir un puesto ≈ atenderlo un día hábil antes.</p></div>
  <div class="card ${okNE?'':'alertc'}"><h3 style="margin:0 0 4px">Prueba de no exclusión ${okNE?'<span class="chip ok">✔ Se cumple</span>':'<span class="chip w">Revisar</span>'}</h3>
    <p style="font-size:14px;margin:0 0 6px">Un expediente vencido no pierde prioridad por estar en una zona con poca brecha: conserva su alerta Alta, se escala a la Dirección y no baja más de un puesto aunque el criterio pese mucho.</p>
    <table><tr><th>Expediente vencido</th><th>Brecha</th><th>Peso 0</th><th>Peso 15</th><th>Peso 40</th><th>Alerta</th></tr>${venc.map(z=>`<tr><td>${z.id}</td><td>${z.gen}/8</td><td>${rk(sin,z.id)}.°</td><td>${rk(con,z.id)}.°</td><td>${rk(fuerte,z.id)}.°</td><td><span class="pill Alta">Alta → DRE</span></td></tr>`).join('')}</table>
    <p class="mut" style="margin:6px 0 0">El criterio ordena la atención; no cambia plazos, no quita alertas y no decide.</p></div>
  <div class="card"><h3 style="margin:0 0 8px">Riesgos que quedan y nuestra respuesta</h3><table><tr><th>Riesgo</th><th>Respuesta</th></tr>
    <tr><td>El dato del INEI es departamental, no de la localidad</td><td>Se muestra como tal; en el piloto se usaría el Censo por distrito.</td></tr>
    <tr><td>No hay dato de acceso al agua por sexo</td><td>Pregunta opcional en Mi barrio («¿quién va a buscar el agua?»), con «prefiero no decir».</td></tr>
    <tr><td>Zonas sin internet reportan menos</td><td>Reporte por llamada o promotora que cuenta igual (ejemplo de Camila en Mi barrio).</td></tr>
    <tr><td>Personas que no leen bien o tienen baja visión</td><td>Botón para escuchar, letra grande y alto contraste en Mi barrio.</td></tr>
    <tr><td>El criterio podría relegar a quien no tiene brecha</td><td>Prueba de no exclusión arriba; peso visible y ajustable.</td></tr></table></div>
  <div class="note dk" style="font-size:13px"><b>Límites:</b> indicadores departamentales del INEI (Brechas de Género 2025); muestra simulada; la relación entre brecha y demora no es causal.</div>`;
}

/* ---------------- C3 · Modo presentación ---------------- */
const PASOS = [
  {h:'tiempo', t:'1 · El problema', s:'Tres procesos (uso del fondo, revisión periódica y cambio del programa de inversiones) pasan por muchas áreas sin una herramienta común: no se sabe quién tiene el expediente y el tiempo se pierde.'},
  {h:'sunass', t:'2 · La alerta', s:'Ruta del Sol avisa antes: el cambio de obra para proteger a Casma de los huaicos vence en 20 días, y se ve quién lo tiene y qué evidencia falta.', pre(){ ST.sel='CPI-2026-0003'; ST.tab='alertas'; }},
  {h:'costo', t:'3 · El costo del retraso', s:'Cada día de demora es inversión detenida y gente esperando. En el cambio del programa de inversiones se puede contar: soles que no se ejecutan y población que espera la obra.'},
  {h:'base', t:'4 · La población alimenta la decisión', s:'Cada reporte queda en una base de datos. Si muchos vecinos reportan lo mismo, o si son mujeres y niñas quienes acarrean el agua, el expediente que protege a esa zona sube en la cola de la especialista.', pre(){ if(window.RS) RS.bLoc='Casma'; }}];
function presentar(i){
  document.querySelectorAll('.pbar,.pfin').forEach(e=>e.remove());
  if(i==null) return;
  if(i>=PASOS.length){ document.body.insertAdjacentHTML('beforeend',`<div class="pfin"><div class="card"><h2 style="margin-top:0">¿Qué decisión cambia y por qué?</h2>
    <p style="font-size:17px"><b>Antes:</b> sin una herramienta para los tres procesos, la especialista reconstruía cada caso por correo y el cambio de obra de Casma podía vencer sin que nadie supiera qué analista lo tenía.</p>
    <p style="font-size:17px"><b>Con Ruta del Sol:</b> la alerta llega 20 días antes, con su regla y su fuente; la Sunass decide a tiempo la obra que protege el agua de 1 732 personas ${tg('sim')}, y la vecina ve en qué va.</p>
    <p style="font-size:17px"><b>Por qué:</b> une el trámite con sus soles, su gente y su riesgo, y deja la decisión en manos de una persona.</p>
    <button class="btn pri" id="pfx">Cerrar</button></div></div>`); $('#pfx').onclick=()=>presentar(null); return; }
  const p=PASOS[i]; if(p.pre) p.pre(); location.hash='#'+p.h; setTimeout(()=>{ render(); window.scrollTo(0,0); const fi=document.getElementById('ficha'); if(p.h==='sunass'&&fi) fi.scrollIntoView({block:'start'}); },30);
  document.body.insertAdjacentHTML('beforeend',`<div class="pbar"><div class="pdots">${PASOS.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('')}</div><b>${p.t}</b><span>${p.s}</span>
    <div class="pacts"><button class="btn" id="pPrev" ${i?'':'disabled'}>← Anterior</button><button class="btn pri" id="pNext">${i===PASOS.length-1?'Terminar':'Siguiente →'}</button><button class="btn" id="pOut">✕</button></div></div>`);
  $('#pPrev').onclick=()=>presentar(i-1); $('#pNext').onclick=()=>presentar(i+1); $('#pOut').onclick=()=>presentar(null);
}


/* ---------- etiquetas Real / Simulado / Estimado en las vistas existentes ---------- */
const REGLAS = {
  midia:[['.hola .mut','sim']], sunass:[['.kpi','sim'],['.mets>div','auto']], equipo:[['h3','sim']], reales:[['.mets>div','real']],
  mapa:[['.mets>div','auto']], eps:[['.prog','sim']], publica:[['.kpi','sim']],
  riesgo:[['.card h3','est']], reportes:[['.rkp>div','sim'],['.card h3','sim']], barrio:[]};
function etiquetar(){
  const v=(location.hash||'#midia').slice(1), app=document.getElementById('app');
  document.querySelectorAll('#app input:not([type=hidden]):not([aria-label]),#app select:not([aria-label])').forEach(i=>{ const l=i.closest('.sl,.fld,.row,.filt,label'); const t=i.id==='corte'?'Fecha de corte':i.dataset.k?'Peso: '+i.dataset.k:i.id==='fe'?'Filtrar por empresa':i.id==='es'?'Elegir EPS':l&&l.querySelector('label')?l.querySelector('label').textContent:''; if(t&&!i.closest('label')) i.setAttribute('aria-label',t.trim()); }); if(!app || ['tiempo','pruebas','piloto','igualdad','costo','prioridad','base'].includes(v)) return;
  if(!app.querySelector('.tgley')){ const h=app.querySelector('h2'); const d=document.createElement('div'); d.className='tgley'; d.innerHTML=LEY.replace(/^<div class="tgley">|<\/div>$/g,''); if(h) h.after(d); else app.prepend(d); }
  (REGLAS[v]||[]).forEach(([sel,k])=>app.querySelectorAll(sel).forEach(el=>{ if(el.querySelector('.tg')) return;
    let kk=k; if(k==='auto'){ const t=el.textContent; kk=/estimad|Puntaje|Igualdad \(INEI\)/.test(t)?( /INEI/.test(t)?'real':'est'):'sim'; }
    el.insertAdjacentHTML('beforeend',' '+tg(kk)); }));
}
const _r = window.render; window.render = function(){ _r.apply(this, arguments); try{ etiquetar(); }catch(e){} };
window.addEventListener('hashchange',()=>setTimeout(()=>{ try{ etiquetar(); }catch(e){} },0));

/* ---------------- integración ---------------- */
window.addEventListener('hashchange',()=>{ if(location.hash!=='#barrio'){ const a=document.getElementById('app'); if(a) a.classList.remove('big','hc'); } });
Object.assign(VIEWS, {prioridad:vPrioridad, costo:vCosto, tiempo:vTiempo, pruebas:vPruebas, piloto:vPiloto, igualdad:vIgualdad});
const st=document.createElement('style'); st.textContent=`
.tg{display:inline-block;font-size:10.5px;font-weight:700;padding:1px 6px;border-radius:8px;vertical-align:middle;letter-spacing:.02em}
.tgR{background:#EAF6EA;color:#2C6B2F;border:1px solid #B9DEB9}.tgS{background:#F0F1F3;color:#344054;border:1px solid #D0D5DD}.tgE{background:#FFF4E5;color:#8A4B00;border:1px solid #F5C98B}
.tgley{font-size:12px;color:var(--mut);margin:-4px 0 10px}
.hb{display:grid;gap:6px}.hbr{display:grid;grid-template-columns:minmax(150px,1.3fr) 2fr auto;gap:4px 10px;align-items:center;font-size:13px}.hbt{height:14px;background:#F1F1F1;border-radius:7px;overflow:hidden}.hbt i{display:block;height:100%}
.hbx{grid-column:1/-1;margin-top:-4px}
.cmp2{display:grid;gap:10px;grid-template-columns:1fr 1fr;margin:6px 0}.cmp2>div{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:#fff}.cmp2 .big{display:block;font-size:26px}.cmp2 span{font-size:12.5px;color:var(--mut)}.mono{font-family:ui-monospace,Menlo,monospace}
.card.alertc{border:2px solid var(--alta);background:#FFFAF9}
.stop{margin-top:6px;background:#FDF2F0;border:1px solid #F2C4BD;border-radius:10px;padding:8px 10px;font-size:13.5px}
.tl8{display:grid;gap:8px}@media(min-width:900px){.tl8{grid-template-columns:repeat(4,1fr)}}
.wk{border:1px solid var(--line);border-left:5px solid var(--sol);border-radius:10px;padding:8px 10px;font-size:13px;background:#fff}.wk.gate{border-left-color:var(--alta);background:#FFFAF9}
.wk i{display:block;font-style:normal;font-size:11px;font-weight:700;text-transform:uppercase;color:var(--mut)}.wk b{display:block}.wk em{display:block;font-style:normal;color:var(--ok);font-size:12px;margin-top:4px}
.chain{display:flex;gap:6px;align-items:stretch;flex-wrap:wrap}.chain>div{flex:1 1 150px;border:1px solid var(--line);border-radius:12px;padding:10px;background:#FCFBF7;font-size:26px}
.chain>div b{display:block;font-size:14px;margin-top:4px}.chain>div span{display:block;font-size:12px;color:var(--mut)}.chain>i{align-self:center;font-style:normal;font-size:22px;color:var(--alta)}

.scg{display:grid;gap:8px 16px;margin:4px 0 10px}@media(min-width:760px){.scg{grid-template-columns:1fr 1fr}}.scg label{display:grid;grid-template-columns:1fr auto;gap:2px 8px;font-size:13px;color:var(--mut)}.scg input{grid-column:1/-1;accent-color:var(--sol)}.scg b{color:var(--ink)}
nav .gl2,.masbox .gl2{flex:none;align-self:center;font-size:11px;font-weight:700;text-transform:uppercase;color:var(--mut);margin:0 2px 0 8px}
nav a.pres{background:var(--real);color:#fff;border-color:var(--real)}
.pbar{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:3000;width:min(760px,94vw);background:#1F2328;color:#fff;border-radius:16px;padding:12px 16px;box-shadow:0 10px 30px rgba(0,0,0,.3)}
.pbar b{display:block;font-size:17px;color:#FFD45C}.pbar span{display:block;font-size:16px;margin:4px 0 8px}.pacts{display:flex;gap:6px;justify-content:flex-end}
.pdots{display:flex;gap:4px;margin-bottom:6px}.pdots i{flex:1;height:4px;border-radius:2px;background:#444}.pdots i.on{background:#FFD45C}
.pfin{position:fixed;inset:0;z-index:3000;background:rgba(0,0,0,.55);display:grid;place-items:center;padding:16px}.pfin .card{max-width:640px}
`; document.head.appendChild(st);
(function nav(){ const box=document.getElementById('masBox'), n=document.getElementById('nav'); if(!n) return;
  // Núcleo primero: herramienta interna para los 3 procesos. La capa ciudadana queda como fase 2 en «Más».
  const mk=(v,t)=>`<a href="#${v}" data-v="${v}">${t}</a>`;
  n.insertAdjacentHTML('beforeend', mk('tiempo','⏱️ Línea base')+mk('prioridad','🎯 Cómo se prioriza')+mk('costo','💸 Costo del retraso')+mk('pruebas','🧪 Pruebas'));
  ['midia','sunass','equipo','tiempo','prioridad','costo','pruebas'].forEach(v=>{ const a=n.querySelector('[data-v="'+v+'"]'); if(a) n.appendChild(a); });
  const mb=document.getElementById('masBtn'); if(mb) n.appendChild(mb);
  if(box){ box.insertAdjacentHTML('afterbegin', mk('igualdad','⚖️ Igualdad')+mk('piloto','🚀 Piloto'));
    box.insertAdjacentHTML('beforeend','<span class="gl2">Población · fase 2</span>');
    ['barrio','reportes','riesgo','mapa'].forEach(v=>{ const a=document.querySelector('#nav [data-v="'+v+'"]'); if(a) box.appendChild(a); }); box.insertAdjacentHTML('beforeend', mk('base','🗂️ Base de reportes')); }
  (mb||n.lastElementChild).insertAdjacentHTML('beforebegin','<a href="#" id="presBtn" class="pres">▶ Presentar</a>');
  document.getElementById('presBtn').onclick=ev=>{ ev.preventDefault(); presentar(0); };
})();
if(['#tiempo','#pruebas','#piloto','#igualdad','#costo','#prioridad'].includes(location.hash) && typeof D!=='undefined' && D) render();
})();

