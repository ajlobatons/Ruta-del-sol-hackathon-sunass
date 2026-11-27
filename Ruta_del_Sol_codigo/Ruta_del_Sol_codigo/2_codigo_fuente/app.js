{
/* ================= utilidades ================= */
const S = JSON.parse(document.getElementById('seed').textContent);
const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const soles = n => n == null || isNaN(n) ? '—' : 'S/ ' + Number(n).toLocaleString('es-PE', {maximumFractionDigits: 0});
const nf = n => n == null || isNaN(n) ? '—' : Number(n).toLocaleString('es-PE', {maximumFractionDigits: 1});
const MES = ['ene','feb','mar','abr','may','jun','jul','ago','set','oct','nov','dic'];
const pd = s => { if (!s) return null; const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const fd = s => { const d = pd(s); return d ? d.getDate() + ' ' + MES[d.getMonth()] + ' ' + d.getFullYear() : '—'; };
const TODAY = iso(new Date());
const nowTime = () => new Date().toLocaleTimeString('es-PE', {hour: '2-digit', minute: '2-digit'});

/* feriados nacionales del Perú (referencial) */
const easter = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, da); };
const HOL = new Set();
for (let y = 2022; y <= 2028; y++) {
  ['01-01','05-01','06-07','06-29','07-23','07-28','07-29','08-06','08-30','10-08','11-01','12-08','12-09','12-25'].forEach(md => HOL.add(y + '-' + md));
  const e = easter(y); const th = new Date(e); th.setDate(e.getDate() - 3); const fr = new Date(e); fr.setDate(e.getDate() - 2);
  HOL.add(iso(th)); HOL.add(iso(fr));
}
const isBD = d => d.getDay() % 6 !== 0 && !HOL.has(iso(d));
const bdBetween = (a, b) => { let A = pd(a), B = pd(b); if (!A || !B) return 0; let sign = 1; if (B < A) { [A, B] = [B, A]; sign = -1; } let n = 0; const d = new Date(A); while (d < B) { d.setDate(d.getDate() + 1); if (isBD(d)) n++; } return n * sign; };
const addBD = (a, n) => { const d = pd(a); let k = 0; while (k < n) { d.setDate(d.getDate() + 1); if (isBD(d)) k++; } return iso(d); };

/* ================= catálogos ================= */
const EPS = {}; S.eps.forEach(e => { e.ubigeo_sede = String(e.ubigeo_sede).padStart(6, '0'); EPS[e.cod_eps] = e; });
EPS.TACNA = {cod_eps: 'TACNA', nombre_eps: 'EPS TACNA S.A.', tamano: 'Grande', departamento: 'TACNA', ubigeo_sede: '230101', regimen: 'no_RAT', real: true};
EPS.EPSSMU = {cod_eps: 'EPSSMU', nombre_eps: 'EPSSMU S.A. (Utcubamba)', tamano: 'Pequeña', departamento: 'AMAZONAS', ubigeo_sede: '010701', regimen: 'no_RAT', real: true};
const PROJ = S.proyectos;
PROJ['TACNA-P01'] = {cod_proyecto: 'TACNA-P01', cod_eps: 'TACNA', nombre: 'Adquisición de medidores ultrasónicos', tipo: 'IOARR', componente: 'medicion', localidad: 'Tacna', ubigeo: '230101', fuente: 'recursos liberados (RCD 015-2026)', monto_vigente: 0, monto_original: 0, poblacion: null, anios: [2026, 2027], real: true, nota: '19 935 medidores (12 527 renovación, 7 408 ampliación). Solicitud inicial: 25 000 medidores.'};
PROJ['TACNA-P00'] = {cod_proyecto: 'TACNA-P00', cod_eps: 'TACNA', nombre: 'Instalación de micromedidores en Locumba, Tacna y Pachía', tipo: 'PI', componente: 'medicion', localidad: 'Tacna', ubigeo: '230101', fuente: 'fondo_inversiones', monto_vigente: 12507837, monto_original: 12507837, poblacion: null, anios: [2024, 2028], real: true, nota: 'Proyecto del estudio tarifario: 36 498 micromedidores (12 731 ampliación, 23 767 renovación).'};
const METAS = S.metas, FONDO = S.fondo;
/* distritos de la muestra: ubigeo INEI real + inclusión en el anexo del D.S. 124-2026-PCM (El Niño 2026-2027) */
const DIST = {};
`010101|Chachapoyas|0;010701|Bagua Grande|1;020801|Casma|1;030101|Abancay|1;030201|Andahuaylas|1;030501|Tambobamba|0;030601|Chincheros|0;040101|Arequipa|1;040103|Cayma|1;040104|Cerro Colorado|1;040112|Paucarpata|1;050501|San Miguel|0;050701|Coracora|1;060701|Bambamarca|0;080101|Cusco|0;080104|San Jerónimo|0;080105|San Sebastián|0;080106|Santiago|0;080108|Wanchaq|0;080601|Sicuani|0;080801|Espinar (Yauri)|0;080901|Santa Ana (Quillabamba)|0;080902|Echarate|0;080910|Pichari|0;090101|Huancavelica|1;090201|Acobamba|1;090301|Lircay|1;090701|Pampas|1;100601|Rupa-Rupa (Tingo María)|0;140101|Chiclayo|1;140105|José Leonardo Ortiz|1;160101|Iquitos|0;160108|Punchana|0;160112|Belén|1;160113|San Juan Bautista|0;160201|Yurimaguas|1;160501|Requena|1;160601|Contamana|0;170301|Iñapari|0;180101|Moquegua|1;180301|Ilo|0;190201|Yanahuanca|1;190301|Oxapampa|1;200101|Piura|1;200601|Sullana|1;210101|Puno|0;220601|Juanjuí|1;230101|Tacna|0;240101|Tumbes|1;240301|Zarumilla|1;250101|Callería (Pucallpa)|1`.split(';').forEach(r => { const [u, n, f] = r.split('|'); DIST[u] = {nombre: n, fen: f === '1'}; });
/* indicadores INEI cargados por la especialista (pobreza, agua, niñez, rural) */
/* pobreza monetaria distrital 2018 (INEI, Mapa de Pobreza Provincial y Distrital 2018; punto medio del intervalo de confianza al 95 %) */
const POB = {}; `010101|9.1;010701|24.5;020801|16.6;030101|19.9;030201|25.9;030501|43.2;030601|47.8;040101|0.7;040103|6.4;040104|9.1;040112|6.2;050501|48.5;050701|37.1;060701|51.9;080101|8.2;080104|12.0;080105|7.7;080106|8.3;080108|1.4;080601|23.5;080801|25.9;080901|8.3;080902|23.2;080910|30.6;090101|17.1;090201|23.9;090301|44.1;090701|28.1;100601|13.6;140101|7.5;140105|13.5;160101|8.7;160108|19.5;160112|26.5;160113|21.2;160201|31.8;160501|43.2;160601|33.4;170301|2.1;180101|7.0;180301|6.2;190201|46.2;190301|21.3;200101|9.8;200601|19.4;210101|12.8;220601|19.8;230101|7.7;240101|8.8;240301|9.2;250101|6.2`.split(';').forEach(r => { const [u, v] = r.split('|'); POB[u] = +v; });
/* indicadores departamentales: anemia en niñas y niños de 6 a 35 meses (INEI, ENDES 2025) y viviendas con agua por red pública dentro de la vivienda (INEI, Censos Nacionales 2025) */
const DEP = {}; `01|Amazonas|43.6|54.3;02|Ancash|39.1|71.7;03|Apurimac|40.6|55.4;04|Arequipa|40.4|71.8;05|Ayacucho|44.1|60.4;06|Cajamarca|39.4|55.3;08|Cusco|42.8|60.8;09|Huancavelica|38.6|48.1;10|Huanuco|42.0|;14|Lambayeque|30.7|70.7;16|Loreto|45.6|;17|Madre de Dios|44.5|59.1;18|Moquegua|35.4|;19|Pasco|34.7|;20|Piura|34.7|61.6;21|Puno|56.1|39.0;22|San Martin|41.3|69.2;23|Tacna|26.0|;24|Tumbes|32.3|67.1;25|Ucayali|37.5|53.3`.split(';').forEach(r => { const [c, n, a, w] = r.split('|'); DEP[c] = {dep: n, anemia: a === '' ? null : +a, agua: w === '' ? null : +w}; });
let INEI = {};
try { INEI = JSON.parse(localStorage.getItem('rds-inei') || '{}'); } catch (e) {}
Object.keys(POB).forEach(u => { INEI[u] = {pobreza: POB[u], sin_agua: 0, ninez: 0, rural: 0, ...(INEI[u] || {})}; if (!INEI[u].pobreza) INEI[u].pobreza = POB[u]; });

const TIPO = {cambio_programa_inversiones: 'Cambio al programa de inversiones', uso_excepcional_fondo: 'Uso excepcional del fondo'};
const TIPO_C = {cambio_programa_inversiones: 'Cambio al PI', uso_excepcional_fondo: 'Uso del fondo'};
const COMP = {agua_potable: 'Agua potable', alcantarillado: 'Alcantarillado', tratamiento_aguas_residuales: 'Tratamiento de aguas residuales', medicion: 'Medición', gestion_riesgo_desastres: 'Gestión de riesgo de desastres', fortalecimiento_institucional: 'Fortalecimiento institucional'};
const RESP = {EP: 'EPS', DRE: 'DRE', SRT: 'SRT', 'Equipo SRT': 'Equipo SRT', GG: 'Gerencia General', CD: 'Consejo Directivo', OAJ: 'Asesoría Jurídica'};
const REQ = {
  solicitud: ['Oficio de solicitud', 'Firmado por el representante legal, con el asunto y la base normativa.'],
  causal: ['Sustento de la causal', 'Qué supuesto del art. 93 del RGT se invoca (93.1 o 93.2) y por qué aplica.'],
  proyectos: ['Detalle de proyectos afectados', 'Código o CUI, nombre, monto vigente y monto propuesto de cada proyecto.'],
  ficha: ['Ficha técnica de la inversión', 'Ficha de la inversión nueva o modificada, con metas físicas.'],
  informe_tecnico: ['Informe técnico de necesidad', 'Análisis que justifica la necesidad y la cantidad propuesta.'],
  costos: ['Estructura de costos y cotizaciones', 'Costos unitarios desagregados y cotizaciones de mercado.'],
  metas: ['Efecto en metas de gestión', 'Pronunciamiento sobre si el cambio afecta las metas aprobadas.'],
  financiamiento: ['Financiamiento y cronograma', 'Fuente de financiamiento y programación anual de la inversión.'],
  fuerza_mayor: ['Informe de caso fortuito o fuerza mayor', 'Explica el evento, su fecha y su efecto en el servicio (art. 89 RGT).'],
  sustento: ['Documentos de sustento del uso', 'Plan de contingencia, presupuesto detallado y acciones a financiar.'],
  monto_fondo: ['Monto y fondo de origen', 'Monto solicitado y si sale del fondo de inversiones o de una reserva.'],
  devolucion: ['Propuesta de devolución o exoneración', 'Cómo y cuándo se repone el fondo, o por qué se pide exonerar.'],
  situacion_financiera: ['Situación financiera y de caja', 'Sustento de que no hay recursos operativos suficientes.'],
};
const CHK = S.checklist;
const HITO_LBL = {solicitud: 'Solicitud por mesa de partes', derivacion: 'DRE deriva a la SRT', asignacion: 'SRT asigna al equipo', verificacion_tupa: 'Revisión de requisitos', oficio_subsanacion: 'Oficio de subsanación', subsanacion_ep: 'EPS subsana', evaluacion: 'Evaluación técnica', oficio_informacion: 'Oficio de información adicional', informacion_ep: 'EPS remite información', informe: 'Informe y proyecto de resolución', firma_informe: 'SRT firma el informe', visado_informe: 'SRT visa el informe', firma_informe_dre: 'DRE firma el informe', firma_informe_oaj: 'OAJ firma el informe', memo_gg: 'Memorándum a la GG', elevacion_cd: 'GG eleva al Consejo', resolucion_cd: 'Resolución del Consejo Directivo', cierre: 'Cierre y archivo', ampliacion: 'Ampliación de plazo', correo: 'Información complementaria', notificacion: 'Notificación a la EPS'};
const STATIONS = [
  {n: 'Mesa de partes', h: ['solicitud']},
  {n: 'Derivación', h: ['derivacion']},
  {n: 'Requisitos', h: ['asignacion', 'verificacion_tupa', 'oficio_subsanacion', 'subsanacion_ep']},
  {n: 'Evaluación', h: ['evaluacion', 'oficio_informacion', 'informacion_ep', 'ampliacion', 'correo']},
  {n: 'Informe', h: ['informe', 'firma_informe', 'visado_informe']},
  {n: 'Firmas y elevación', h: ['firma_informe_dre', 'firma_informe_oaj', 'memo_gg', 'elevacion_cd']},
  {n: 'Decisión del CD', h: ['resolucion_cd', 'cierre', 'notificacion']},
];
const ICON = {
  inbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13h4l2 3h4l2-3h4"/><path d="M5 5h14l1 8v6H4v-6z"/></svg>',
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  coin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.4 0-2.5.8-2.5 2s1.1 1.6 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6.5V8M12 16v1.5"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
  file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg>',
  out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></svg>',
  eps: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z"/></svg>',
  gov: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/></svg>',
};

/* ================= casos reales (documentos públicos) ================= */
const VER = id => 'https://apps.sunass.gob.pe/mpv/#/tramite/verificar/' + id;
const REAL = [
 {id: 'EXP-013-2026-PI', cod_eps: 'TACNA', tipo: 'cambio_programa_inversiones', base: 'RGT art. 93.2', periodo: '2024-2028', fecha_inicio: '2026-07-17', plazo_dh: 30, estado: 'concluido', resultado: 'aprobado', fecha_conclusion: '2026-08-28', doc_final: 'RCD N.° 032-2026-SUNASS-CD', proyectos: ['TACNA-P01'], propuestas: {'TACNA-P01': 3817752}, monto_solicitado: null, monto_aprobado: 3817752, origen_datos: 'real', nota_real: 'Expediente N.° 013-2026-SUNASS-DRE-PI. Uso de recursos liberados por la RCD 015-2026 para financiar medidores ultrasónicos.',
  hitos: [
   {hito: 'solicitud', desc: 'EPS Tacna presenta el Oficio N.° 1447 con el informe técnico', resp: 'EP', ini: '2026-07-17', fin: '2026-07-17', cuenta: true, doc: 'Oficio N.° 1447-2025/300.600/EPS TACNA S.A.'},
   {hito: 'evaluacion', desc: 'Equipo SRT evalúa la solicitud', resp: 'Equipo SRT', ini: '2026-07-17', fin: '2026-08-07', cuenta: true, doc: null},
   {hito: 'oficio_informacion', desc: 'SRT pide información adicional (7 puntos, plazo de 3 días hábiles)', resp: 'SRT', ini: '2026-08-07', fin: '2026-08-07', cuenta: true, doc: 'Oficio N.° 00156-2026-SUNASS-DRE-SRT', url: VER(3832292)},
   {hito: 'informacion_ep', desc: 'EPS remite la información adicional', resp: 'EP', ini: '2026-08-07', fin: '2026-08-14', cuenta: false, doc: 'Oficio N.° 1628-2026/300.600/EPS TACNA S.A.'},
   {hito: 'ampliacion', desc: 'EPS pide ampliación (Oficio 1590, 12 ago) y la SRT otorga 2 días hábiles más por única vez', resp: 'SRT', ini: '2026-08-13', fin: '2026-08-13', cuenta: false, doc: 'Oficio N.° 162-2026-SUNASS-DRE-SRT', url: VER(3839603)},
   {hito: 'correo', desc: 'EPS envía la ficha actualizada: 19 935 medidores por S/ 3 817 752', resp: 'EP', ini: '2026-08-20', fin: '2026-08-20', cuenta: true, doc: 'Correo electrónico del 20.08.2026'},
   {hito: 'informe', desc: 'SRT elabora el informe y el proyecto de resolución', resp: 'Equipo SRT', ini: '2026-08-20', fin: '2026-08-26', cuenta: true, doc: 'Informe N.° 00031-2026-SUNASS-DRE-SRT', url: VER(3851882)},
   {hito: 'memo_gg', desc: 'DRE hace suyo el informe y lo eleva con el proyecto de resolución', resp: 'DRE', ini: '2026-08-26', fin: '2026-08-27', cuenta: true, doc: 'Memorando N.° 00327-2026-SUNASS-DRE'},
   {hito: 'resolucion_cd', desc: 'Consejo Directivo (sesión 27 ago) autoriza S/ 3 817 752 e incluye el proyecto en el PI', resp: 'CD', ini: '2026-08-27', fin: '2026-08-28', cuenta: true, doc: 'RCD N.° 032-2026-SUNASS-CD', url: VER(3859717)},
  ],
  docs: [
   {req: 'solicitud', nombre: 'Oficio N.° 1447-2025/300.600/EPS TACNA S.A.', resumen: 'Solicita el cambio al PI (párrafo 93.2 del RGT) para usar parte de los recursos liberados por la RCD 015-2026 en la compra de 25 000 medidores ultrasónicos. Recibido el 17 de julio de 2026.'},
   {req: 'causal', nombre: 'Informe técnico para el cambio del PI', resumen: 'Invoca el párrafo 93.2: recursos propios liberados al sustituirse la fuente por recursos de la Municipalidad Provincial de Tacna (S/ 9 538 773 liberados; S/ 5 320 758 sin destino autorizado).'},
   {req: 'ficha', nombre: 'Ficha técnica "Adquisición de micromedidores ultrasónicos" (actualizada)', resumen: '19 935 medidores: 12 527 de renovación y 7 408 de ampliación, por S/ 3 817 752, con programación anual.'},
   {req: 'informe_tecnico', nombre: 'Informes de la EPS sobre antigüedad del parque y micromedición', resumen: '43,2 % del parque (34 861 de 80 692 medidores) supera 5 años. Informes 0029-2026, 052-2026, 105-2026 y 126-2026.'},
   {req: 'costos', nombre: 'Cuadro comparativo y cotizaciones de medidores ultrasónicos', resumen: 'Cotizaciones de tres proveedores y ficha comparativa medidor mecánico vs. ultrasónico. Costo unitario propuesto S/ 212,83, cuya estructura pidió desagregar la SRT.'},
   {req: 'metas', nombre: 'Pronunciamiento sobre metas de gestión', resumen: 'La EPS declara que el cambio no afecta la meta "Porcentaje de avance financiero del programa de inversiones" aprobada por la Resolución 072-2023.'},
   {req: 'financiamiento', nombre: 'Programación de la inversión', resumen: 'Financiamiento con recursos liberados por la RCD 015-2026; cronograma anual incluido en la ficha actualizada.'},
   {req: 'proyectos', nombre: 'Detalle de proyectos', resumen: 'Proyecto nuevo "Adquisición de medidores ultrasónicos" y relación con el proyecto vigente de micromedición (23 767 medidores de renovación).'},
  ]},
 {id: 'EXP-UFI-2025-EPSSMU', cod_eps: 'EPSSMU', tipo: 'uso_excepcional_fondo', base: 'RGT art. 89', fecha_inicio: '2025-09-12', plazo_dh: 30, estado: 'concluido', resultado: 'aprobado', fecha_conclusion: '2025-10-27', doc_final: 'RCD N.° 00126-2025-SUNASS-CD', proyectos: [], motivo: 'Déficit hídrico en Bagua Grande: caída del caudal de ingreso a la planta de tratamiento', fondo_origen: 'Reserva del PCC y PAS', monto_solicitado: 217313.2, monto_aprobado: 217313.2, devolucion: 'Exoneración total de la devolución (aprobada)', origen_datos: 'real', nota_real: 'En 2025 el área se llamaba Dirección de Regulación Tarifaria (DRT).',
  hitos: [
   {hito: 'solicitud', desc: 'EPSSMU solicita usar el fondo para el Plan de Contingencia ante Déficit Hídrico 2025', resp: 'EP', ini: '2025-09-12', fin: '2025-09-12', cuenta: true, doc: 'Oficio N.° 421-2025-EPSSMU S.A.-GG'},
   {hito: 'evaluacion', desc: 'DRT evalúa la solicitud', resp: 'Equipo SRT', ini: '2025-09-12', fin: '2025-10-02', cuenta: true, doc: null},
   {hito: 'oficio_informacion', desc: 'DRT pide informe de caso fortuito, sustento y propuesta de devolución (3 días hábiles)', resp: 'SRT', ini: '2025-10-02', fin: '2025-10-02', cuenta: true, doc: 'Oficio N.° 00556-2025-SUNASS-DRT', url: VER(3442523)},
   {hito: 'informacion_ep', desc: 'EPSSMU remite el Informe N.° 732-2025 con el sustento', resp: 'EP', ini: '2025-10-03', fin: '2025-10-14', cuenta: false, doc: 'Oficio N.° 482-2025-EPSSMU S.A.-GG'},
   {hito: 'informe', desc: 'Informe de especialista con análisis financiero y de caja', resp: 'Equipo SRT', ini: '2025-10-14', fin: '2025-10-20', cuenta: true, doc: 'Informe N.° 00284-2025-SUNASS-DRT', url: VER(3463367)},
   {hito: 'memo_gg', desc: 'DRT eleva el proyecto de resolución', resp: 'DRE', ini: '2025-10-20', fin: '2025-10-21', cuenta: true, doc: 'Memorando N.° 00819-2025-SUNASS-DRT'},
   {hito: 'resolucion_cd', desc: 'Consejo Directivo (sesión 22 oct) autoriza hasta S/ 217 313,20 y exonera la devolución', resp: 'CD', ini: '2025-10-22', fin: '2025-10-27', cuenta: true, doc: 'RCD N.° 00126-2025-SUNASS-CD', url: VER(3473898)},
   {hito: 'notificacion', desc: 'Se notifica la resolución y el informe a la EPS', resp: 'SRT', ini: '2025-10-27', fin: '2025-10-28', cuenta: true, doc: 'Oficio N.° 00629-2025-SUNASS-DRT', url: VER(3476484)},
  ],
  docs: [
   {req: 'solicitud', nombre: 'Oficio N.° 421-2025-EPSSMU S.A.-GG', resumen: 'Pide autorización para usar el fondo de inversiones y reservas y financiar gastos del Plan de Contingencia ante Déficit Hídrico 2025 en Bagua Grande.'},
   {req: 'fuerza_mayor', nombre: 'Informe N.° 644-2025-EPSSMU S.A.-GO', resumen: 'Describe la caída del caudal de ingreso a la planta por déficit hídrico y el uso de cisternas del MVCS y OTASS.'},
   {req: 'sustento', nombre: 'Informe N.° 732-2025-EPSSMU S.A.-GO (5 folios)', resumen: 'Sustento del plan: acciones de producción, mantenimiento y distribución de agua por S/ 217 313,20.'},
   {req: 'monto_fondo', nombre: 'Monto solicitado', resumen: 'S/ 217 313,20 con cargo a la reserva para el plan de control de calidad (PCC) y el programa de adecuación sanitaria (PAS).'},
   {req: 'devolucion', nombre: 'Propuesta de devolución o exoneración', resumen: 'La EPS pidió exoneración; la RCD 126-2025 la exoneró de la devolución total.'},
   {req: 'situacion_financiera', nombre: 'Información financiera a agosto de 2025', resumen: 'Caja operativa limitada y pasivo corriente de S/ 717 008, analizados en el Informe 284-2025.'},
  ]},
];
REAL.forEach(e => e.docs = e.docs.map((d, i) => ({...d, id: e.id + '-D' + (i + 1), origen: 'EP', fecha: e.fecha_inicio})));

/* ================= base de expedientes ================= */
const BASE = {};
S.expedientes.forEach(e => {
  e.propuestas = {}; e.proyectos.forEach(c => { e.propuestas[c] = e.monto_solicitado; });
  e.docs.forEach(d => { if (d.req) d.resumen = simResumen(e, d.req); });
  e.obs = []; BASE[e.id] = e;
});
REAL.forEach(e => { e.obs = []; BASE[e.id] = e; });
function simResumen(e, k) {
  const p = e.proyectos[0] && PROJ[e.proyectos[0]];
  const m = soles(e.monto_solicitado);
  const t = {
    solicitud: 'Solicitud de ' + (TIPO[e.tipo] || '').toLowerCase() + ' por ' + m + (p ? ' para el proyecto ' + p.nombre : '') + '.',
    causal: 'Invoca el art. 93 del RGT para modificar el monto o alcance del proyecto.',
    proyectos: p ? p.cod_proyecto + ' (CUI ' + (p.cui || 'sin CUI') + '): monto vigente ' + soles(p.monto_vigente) + ', propuesto ' + m + '.' : 'Sin proyecto.',
    ficha: 'Ficha técnica con metas físicas y localidad ' + (p ? p.localidad : '') + '.',
    informe_tecnico: 'Justificación técnica de la necesidad.',
    costos: 'Presupuesto referencial y cotizaciones.',
    metas: 'Declara el efecto en la meta ' + (p && p.meta ? p.meta : 'asociada') + '.',
    financiamiento: 'Fuente: ' + (p ? p.fuente : '') + '; cronograma anual.',
    fuerza_mayor: 'Motivo: ' + (e.motivo || '') + '.',
    sustento: 'Presupuesto de acciones de emergencia por ' + m + '.',
    monto_fondo: m + ' con cargo al fondo de inversiones.',
    devolucion: 'Propuesta de reposición del fondo en el periodo regulatorio.',
    situacion_financiera: 'Flujo de caja de los últimos 6 meses.',
  };
  return t[k] || '';
}
/* ejemplo abierto para la demo: llegó hace 2 días hábiles, le faltan documentos */
(function demo() {
  const ini = (() => { const d = new Date(); let k = 0; while (k < 2) { d.setDate(d.getDate() - 1); if (isBD(d)) k++; } return iso(d); })();
  const p = PROJ['EPS07-P003'] ? 'EPS07-P003' : Object.keys(PROJ).find(c => c.startsWith('EPS07'));
  const pr = PROJ[p];
  const e = {id: 'CPI-2026-0101', cod_eps: 'EPS07', tipo: 'cambio_programa_inversiones', base: 'RGT art. 93', periodo: pr.periodo, fecha_inicio: ini, plazo_dh: 30, estado: 'en_tramite', proyectos: [p], propuestas: {[p]: Math.round(pr.monto_vigente * 1.32)}, monto_solicitado: Math.round(pr.monto_vigente * 1.32), origen_datos: 'demo', causal: '93.1 — mayor costo por actualización del expediente técnico', oficio_eps: 'Oficio N.° 214-2026-GG/EPS', asunto: 'Solicitud de cambio al programa de inversiones',
    analista: {nombre: 'Ing. Rosa Quispe Huamán', cargo: 'Jefa de la Oficina de Planeamiento', correo: 'rquispe@epsrioandino.pe', telefono: '064 555 0142'},
    hitos: [
      {hito: 'solicitud', desc: 'EPS presenta la solicitud por la mesa de partes digital', resp: 'EP', ini, fin: ini, cuenta: true, doc: 'MPD-2026-00981'},
      {hito: 'derivacion', desc: 'Derivación automática de la DRE a la SRT', resp: 'DRE', ini, fin: ini, cuenta: true, doc: null},
      {hito: 'asignacion', desc: 'SRT asigna el expediente al equipo', resp: 'SRT', ini, fin: null, cuenta: true, doc: null}],
    docs: ['solicitud', 'causal', 'proyectos', 'ficha', 'informe_tecnico', 'financiamiento'].map((k, i) => ({id: 'CPI-2026-0101-D' + (i + 1), req: k, nombre: REQ[k][0], origen: 'EP', fecha: ini, resumen: ''})),
    obs: []};
  e.docs.forEach(d => d.resumen = ({solicitud: 'Solicita aumentar el monto del proyecto ' + pr.nombre + ' de ' + soles(pr.monto_vigente) + ' a ' + soles(e.monto_solicitado) + ' por actualización del expediente técnico.', causal: 'Invoca el párrafo 93.1 por mayores costos. No adjunta el informe que lo acredite.', proyectos: 'Proyecto ' + p + ', CUI ' + (pr.cui || '—') + ', ' + pr.localidad + '.', ficha: 'Ficha técnica sin metas físicas actualizadas.', informe_tecnico: 'Informe de dos páginas, describe el problema pero no cuantifica la población afectada.', financiamiento: 'Fuente: ' + pr.fuente + '. Sin cronograma anual.'})[d.req]);
  BASE[e.id] = e;
})();

/* ================= almacenamiento: compartido (db) o local ================= */
let OVR = {};
try { OVR = JSON.parse(localStorage.getItem('rds-exp') || '{}'); } catch (e) {}
let DB = null;
const saveLocal = () => { try { localStorage.setItem('rds-exp', JSON.stringify(OVR)); } catch (e) {} };
const all = () => { const m = {...BASE}; Object.values(OVR).forEach(e => { m[e.id] = e; }); return Object.values(m); };
const getExp = id => OVR[id] || BASE[id];
const clone = o => JSON.parse(JSON.stringify(o));
async function saveExp(e) {
  e.updated = new Date().toISOString(); OVR[e.id] = e; saveLocal();
  if (DB) { try { await DB.collection('expedientes').doc(e.id).set({json: JSON.stringify(e)}); } catch (err) { toast('No se pudo sincronizar: se guardó en este navegador'); } }
}

/* ================= métricas ================= */
function metrics(e) {
  const end = e.estado === 'en_tramite' ? TODAY : (e.fecha_conclusion || (e.hitos.at(-1) || {}).fin || TODAY);
  let pausa = 0; const porHito = [];
  e.hitos.forEach(h => { const d = Math.max(0, bdBetween(h.ini, h.fin || (e.estado === 'en_tramite' ? TODAY : h.ini))); porHito.push({...h, dias: d}); if (!h.cuenta) pausa += d; });
  const total = Math.max(0, bdBetween(e.fecha_inicio, end));
  let sunass = Math.max(0, total - pausa);
  if (e.origen_datos === 'simulado' && e.estado !== 'en_tramite' && e.dh_sunass != null && !e.obs.length) { sunass = e.dh_sunass; pausa = e.susp_dh || 0; }
  const limite = (e.origen_datos === 'simulado' && e.fecha_limite && !e.obs.length) ? e.fecha_limite : addBD(e.fecha_inicio, (e.plazo_dh || 30) + pausa);
  const enPausa = e.estado === 'en_tramite' && e.hitos.some(h => !h.cuenta && !h.fin);
  const rest = e.estado === 'en_tramite' ? bdBetween(TODAY, limite) : null;
  const tarde = e.estado !== 'en_tramite' && e.fecha_conclusion ? e.fecha_conclusion > limite : false;
  return {total, pausa, sunass, limite, enPausa, rest, tarde, pct: Math.min(1, sunass / (e.plazo_dh || 30)), porHito, end};
}
const curHito = e => [...e.hitos].reverse().find(h => !h.fin) || null;
function nextAction(e) {
  if (e.estado === 'concluido') return {t: 'Concluido: ' + (e.resultado || '').replace(/_/g, ' '), who: e.doc_final || ''};
  if (e.estado === 'archivado') return {t: 'Archivado', who: e.doc_final || ''};
  const h = curHito(e);
  if (!h) return {t: 'Registrar el siguiente hito', who: 'Equipo SRT'};
  if (!h.cuenta) { const o = e.obs.find(o => o.estado === 'pendiente'); return {t: 'Esperando respuesta de la EPS' + (o ? ' hasta el ' + fd(o.vence) : ''), who: 'EPS', pausa: true}; }
  if (h.hito === 'asignacion') return {t: 'Asignar el expediente y revisar requisitos con IA', who: 'SRT'};
  return {t: h.desc, who: RESP[h.resp] || h.resp};
}
function stationOf(h) { return STATIONS.findIndex(s => s.h.includes(h)); }
function projectsOf(e) { return (e.proyectos || []).map(c => PROJ[c]).filter(Boolean); }
function districtsOf(e) {
  const u = new Set(projectsOf(e).map(p => p.ubigeo));
  if (!u.size) u.add(EPS[e.cod_eps]?.ubigeo_sede);
  return [...u].filter(Boolean).map(x => ({ubigeo: x, ...(DIST[x] || {nombre: x, fen: false}), inei: INEI[x]}));
}

/* ================= prioridad con enfoque de igualdad ================= */
function priority(e) {
  if (e.estado !== 'en_tramite') return null;
  const m = metrics(e), why = [], b = {urg: 0, clima: 0, eq: 0, imp: 0};
  if (m.rest < 0) { b.urg = 30; why.push({k: 'urg', t: 'Vencido hace ' + (-m.rest) + ' días hábiles'}); }
  else if (m.rest <= 5) { b.urg = 24; why.push({k: 'urg', t: 'Vence en ' + m.rest + ' días hábiles'}); }
  else if (m.rest <= 10) { b.urg = 16; why.push({k: 'urg', t: 'Vence en ' + m.rest + ' días hábiles'}); }
  else b.urg = Math.round(10 * (1 - Math.min(m.rest, 30) / 30));
  if (e.tipo === 'uso_excepcional_fondo') { b.urg = Math.min(30, b.urg + 8); why.push({k: 'urg', t: 'Emergencia: ' + (e.motivo || 'caso fortuito')}); }
  const ds = districtsOf(e), ps = projectsOf(e);
  const fen = ds.filter(d => d.fen);
  if (fen.length) {
    b.clima = 15; why.push({k: 'clima', t: fen.map(d => d.nombre).join(', ') + ': en emergencia por El Niño (D.S. 124-2026-PCM)'});
    if (e.tipo === 'uso_excepcional_fondo' || ps.some(p => ['gestion_riesgo_desastres', 'agua_potable'].includes(p.componente))) { b.clima += 10; why.push({k: 'clima', t: 'El proyecto protege el servicio ante lluvias o sequía'}); }
  }
  const inei = ds.map(d => d.inei).filter(Boolean);
  const dps = [...new Set(ds.map(d => String(d.ubigeo).slice(0, 2)))].map(c => DEP[c]).filter(Boolean);
  const pob = inei.length ? Math.max(...inei.map(x => +x.pobreza || 0)) : 0;
  const ane = Math.max(0, ...dps.map(d => d.anemia || 0)), sin = Math.max(0, ...dps.map(d => d.agua == null ? 0 : 100 - d.agua));
  const nin = inei.length ? Math.max(...inei.map(x => +x.ninez || 0)) : 0, rur = inei.length ? Math.max(...inei.map(x => +x.rural || 0)) : 0;
  b.eq = Math.round(Math.min(10, pob / 5) + Math.min(6, sin / 8) + Math.min(5, ane / 10) + Math.min(2, nin / 15) + Math.min(2, rur / 25));
  if (pob >= 20) why.push({k: 'eq', t: 'Pobreza de ' + nf(pob) + ' % en el distrito (INEI 2018)'});
  if (ane >= 40) why.push({k: 'eq', t: 'Anemia infantil de ' + nf(ane) + ' % en ' + dps.find(d => d.anemia === ane).dep + ' (ENDES 2025)'});
  if (sin >= 35) why.push({k: 'eq', t: nf(sin) + ' % de viviendas sin agua por red pública en ' + dps.find(d => d.agua != null && 100 - d.agua === sin).dep + ' (Censo 2025)'});
  if (nin >= 28) why.push({k: 'eq', t: nf(nin) + ' % de la población son niñas y niños'});
  if (rur >= 30) why.push({k: 'eq', t: 'Zona ' + nf(rur) + ' % rural'});
  const ep = EPS[e.cod_eps] || {};
  if (ep.regimen === 'RAT') { b.eq += 4; why.push({k: 'eq', t: 'EPS en Régimen de Apoyo Transitorio'}); }
  if (ep.tamano === 'Pequeña') { b.eq += 3; why.push({k: 'eq', t: 'EPS pequeña, con menos capacidad técnica'}); }
  b.eq = Math.min(25, b.eq);
  const ess = ps.some(p => ['agua_potable', 'alcantarillado', 'gestion_riesgo_desastres'].includes(p.componente)) || e.tipo === 'uso_excepcional_fondo';
  if (ess) b.imp += 6;
  const pobl = ps.reduce((a, p) => a + (p.poblacion || 0), 0) || (e.tipo === 'uso_excepcional_fondo' ? ep.poblacion_servida || 0 : 0);
  if (pobl) { b.imp += Math.round(Math.min(8, Math.log10(pobl + 1) * 1.8)); why.push({k: 'imp', t: pobl.toLocaleString('es-PE') + ' personas beneficiarias'}); }
  const cond = ps.some(p => p.meta && METAS[p.cod_eps]?.[p.meta]?.condiciona);
  if (cond) { b.imp += 6; why.push({k: 'imp', t: 'Su meta condiciona el incremento tarifario'}); }
  const score = Math.min(100, b.urg + b.clima + b.eq + b.imp);
  return {score, b, why, nivel: score >= 60 ? 'alta' : score >= 40 ? 'media' : 'baja', pobl};
}
const prioChip = p => !p ? '<span class="chip">—</span>' : `<span class="chip ${p.nivel === 'alta' ? 'bad' : p.nivel === 'media' ? 'warn' : 'info'}"><span class="dot"></span>${p.score}% · ${p.nivel}</span>`;

/* ================= IA ================= */
let AI = null, AI_STATE = 'cargando';
async function ask(prompt, opts = {}) {
  if (!AI) throw new Error('sin-ia');
  const r = await AI(prompt, {modelTier: opts.tier || 'default', onText: opts.onText, cache: false});
  return r.text || '';
}
const parseJSON = t => { const m = t.match(/\{[\s\S]*\}/); return m ? JSON.parse(m[0]) : null; };
function expContext(e) {
  const m = metrics(e), ep = EPS[e.cod_eps] || {};
  return {expediente: e.id, origen_datos: e.origen_datos, eps: ep.nombre_eps, procedimiento: TIPO[e.tipo], base: e.base, estado: e.estado, fecha_inicio: e.fecha_inicio, fecha_limite: m.limite, dias_habiles_sunass: m.sunass, dias_en_pausa: m.pausa, dias_restantes: m.rest, resultado: e.resultado, documento_final: e.doc_final,
    monto_solicitado: e.monto_solicitado, monto_aprobado: e.monto_aprobado, motivo: e.motivo, causal: e.causal, analista_eps: e.analista?.nombre,
    proyectos: projectsOf(e).map(p => ({codigo: p.cod_proyecto, cui: p.cui, nombre: p.nombre, componente: p.componente, localidad: p.localidad, monto_vigente: p.monto_vigente, monto_propuesto: e.propuestas?.[p.cod_proyecto], poblacion: p.poblacion, avance_fisico: p.ejec?.avance_fisico, meta: p.meta, nota: p.nota})),
    hitos: e.hitos.map(h => ({hito: HITO_LBL[h.hito] || h.hito, responsable: h.resp, inicio: h.ini, fin: h.fin, cuenta_plazo: h.cuenta, documento: h.doc})),
    observaciones: e.obs.map(o => ({oficio: o.id, fecha: o.fecha, estado: o.estado, items: o.items, vence: o.vence})),
    documentos: e.docs.map(d => ({nombre: d.nombre, requisito: d.req, fecha: d.fecha}))};
}

/* ================= estado de la vista ================= */
const st = {role: null, user: null, eps: null, view: null, exp: null, tab: 'resumen', chat: [], filtro: 'tramite'};
try { const s = JSON.parse(sessionStorage.getItem('rds-session') || 'null'); if (s) Object.assign(st, s); } catch (e) {}
const keep = () => { try { sessionStorage.setItem('rds-session', JSON.stringify({role: st.role, user: st.user, eps: st.eps})); } catch (e) {} };
const app = $('#app'), layer = $('#layer');
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3200); }
function modal(html) { layer.innerHTML = `<div class="modal" id="mdl"><div class="card">${html}</div></div>`; $('#mdl').addEventListener('click', ev => { if (ev.target.id === 'mdl' || ev.target.closest('[data-close]')) layer.innerHTML = ''; }); }
function go(h) { if (location.hash !== '#' + h) location.hash = h; else render(); }
window.addEventListener('hashchange', render);

/* ================= login ================= */
const USERS = {'srt.especialista': {role: 'srt', name: 'Especialista SRT'}, 'eps.tacna': {role: 'eps', eps: 'TACNA'}, 'eps.smu': {role: 'eps', eps: 'EPSSMU'}};
for (let i = 1; i <= 20; i++) USERS['eps' + String(i).padStart(2, '0')] = {role: 'eps', eps: 'EPS' + String(i).padStart(2, '0')};
function viewLogin() {
  let role = 'eps';
  app.innerHTML = `<div class="login">
  <section class="lg-art">
    <div class="slides" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<div class="sl ${i === 1 + (FI % 5) ? 'on' : ''}" style="background-image:url(bg${i}.jpg)"></div>`).join('')}</div>
    <img class="logo" src="logo-blanco.png" alt="Sunass, el regulador del agua potable">
    <div><h1>Ruta del Sol: cada expediente con su ruta a la vista.</h1><p style="margin-top:14px">Mesa de partes digital para las EPS y bandeja de trabajo para la Subdirección de Regulación Tarifaria, con requisitos revisados por IA, plazos que se pausan solos y prioridad para las zonas que más lo necesitan.</p></div>
    <div class="lg-feat"><span>Mesa de partes digital</span><span>Revisión con IA</span><span>Prioridad con equidad</span><span>Simulador tarifario</span></div>
    <aside class="frase lgf" aria-live="polite"><span class="fq" aria-hidden="true">“</span><p id="frase">${esc(FRASES[FI % FRASES.length])}</p></aside>
    <div class="lg-hi">${mascot(92)}<p><b>¡Hola! Soy Sunassito.</b><br>Te acompaño en todas las pantallas para responder tus dudas.</p></div>
    <div class="wave"></div>
  </section>
  <section class="lg-form">
    <div><h2>Ingresar</h2><p class="mut sm" style="margin:6px 0 0">Elige cómo vas a usar el sistema.</p></div>
    <div class="roles">
      <button class="role on" data-r="eps" type="button">${ICON.eps}<b>Soy EPS</b><span class="mut sm">Presentar solicitudes y responder observaciones</span></button>
      <button class="role" data-r="srt" type="button">${ICON.gov}<b>Soy Sunass</b><span class="mut sm">Evaluar expedientes en la SRT</span></button>
    </div>
    <form id="lf" class="grid" style="display:grid;gap:12px">
      <div><label for="lu">Usuario</label><input id="lu" autocomplete="username" value="eps07"></div>
      <div><label for="lp">Contraseña</label><input id="lp" type="password" autocomplete="current-password" value="demo2026"></div>
      <div class="err" id="le"></div>
      <button class="btn pri" type="submit">Ingresar</button>
    </form>
    <div class="demo" id="ld"></div>
  </section></div>`;
  const hint = () => { $('#ld').innerHTML = role === 'eps' ? '<b>Acceso de demostración.</b> Usuario <b>eps07</b> (EPS ficticia de la muestra), <b>eps.tacna</b> o <b>eps.smu</b> (casos reales). Contraseña <b>demo2026</b>.' : '<b>Acceso de demostración.</b> Usuario <b>srt.especialista</b>, contraseña <b>demo2026</b>.'; };
  hint();
  $$('.role').forEach(b => b.onclick = () => { role = b.dataset.r; $$('.role').forEach(x => x.classList.toggle('on', x === b)); $('#lu').value = role === 'eps' ? 'eps07' : 'srt.especialista'; $('#le').textContent = ''; hint(); });
  $('#lf').onsubmit = ev => { ev.preventDefault(); const u = USERS[$('#lu').value.trim().toLowerCase()]; if (!u || $('#lp').value !== 'demo2026') { $('#le').textContent = 'Usuario o contraseña incorrectos.'; return; } if (u.role !== role) { $('#le').textContent = role === 'eps' ? 'Ese usuario es de la Sunass. Elige "Soy Sunass".' : 'Ese usuario es de una EPS. Elige "Soy EPS".'; return; }
    st.role = u.role; st.user = $('#lu').value.trim().toLowerCase(); st.eps = u.eps || null; keep(); go(u.role === 'eps' ? 'eps-expedientes' : 'srt-prioridad'); };
}
function logo(s) { return `<img src="logo-sunass.png" alt="Sunass" style="height:${s}px;width:auto">`; }
function mascot(w = 60, wave = false) { return `<svg class="m" width="${w}" viewBox="0 0 120 140" role="img" aria-label="Sunassito, gota de agua con chullo">
  <path d="M60 30C74 50 98 72 98 96a38 38 0 0 1-76 0c0-24 24-46 38-66z" fill="#29b6f6"/>
  <path d="M60 30c-8 12-24 30-30 48 10-14 22-22 34-26-1-8-2-15-4-22z" fill="#7fd6ff" opacity=".8"/>
  <path d="M40 112a38 38 0 0 0 52-6c-8 6-30 12-52 6z" fill="#0b8fd6" opacity=".55"/>
  <path d="M33 62 L29 92 Q33 96 37 92 L42 64z" fill="#d62839"/><path d="M87 62 L91 92 Q87 96 83 92 L78 64z" fill="#d62839"/>
  <path d="M31 76l3 4 3-4M83 76l3 4 3-4" fill="none" stroke="#ffc845" stroke-width="2"/>
  <path d="M33 94v12M87 94v12" stroke="#ffc845" stroke-width="2.5"/><circle cx="33" cy="108" r="4" fill="#00a800"/><circle cx="87" cy="108" r="4" fill="#00a800"/>
  <clipPath id="chc"><path d="M28 66 Q28 24 60 16 Q92 24 92 66z"/></clipPath>
  <g clip-path="url(#chc)"><rect x="20" y="10" width="80" height="60" fill="#d62839"/>
  <rect x="20" y="30" width="80" height="5" fill="#00a800"/>
  <path d="M20 46l6-7 6 7 6-7 6 7 6-7 6 7 6-7 6 7 6-7 6 7 6-7 6 7 6-7" fill="none" stroke="#ffc845" stroke-width="3"/>
  <rect x="20" y="52" width="80" height="6" fill="#006fcf"/><path d="M24 55h4M36 55h4M48 55h4M60 55h4M72 55h4M84 55h4" stroke="#fff" stroke-width="2"/>
  <rect x="20" y="60" width="80" height="6" fill="#ffc845"/></g>
  <circle cx="60" cy="14" r="7" fill="#ffc845"/><circle cx="57" cy="12" r="2.5" fill="#ffe08a"/>
  <ellipse cx="48" cy="86" rx="5.5" ry="7" fill="#0d2b45"/><ellipse cx="72" cy="86" rx="5.5" ry="7" fill="#0d2b45"/>
  <circle cx="50" cy="83" r="2" fill="#fff"/><circle cx="74" cy="83" r="2" fill="#fff"/>
  <ellipse cx="40" cy="98" rx="6" ry="3.5" fill="#ff8fa3" opacity=".7"/><ellipse cx="80" cy="98" rx="6" ry="3.5" fill="#ff8fa3" opacity=".7"/>
  <path d="M50 100q10 10 20 0" fill="none" stroke="#0d2b45" stroke-width="3.5" stroke-linecap="round"/>
  ${wave ? '<path d="M98 88q14-10 12-24" fill="none" stroke="#29b6f6" stroke-width="9" stroke-linecap="round"/>' : ''}</svg>`; }
/* ================= frases con enfoque de igualdad ================= */
const FRASES = [
  'Todas las personas merecen agua potable, vivan donde vivan.',
  'El agua no puede esperar: detrás de cada plazo hay una familia.',
  'Cada expediente que avanza acerca agua segura a una comunidad.',
  'Un distrito alejado tiene el mismo derecho al agua que la capital.',
  'Agua segura y saneamiento ayudan a que niñas y niños crezcan sanos y lejos de la anemia.',
  'Priorizar a quien más lo necesita también es hacer bien nuestro trabajo.',
  'Mujeres, niñas y niños son quienes más sienten la falta de agua en casa.',
  'Ante El Niño, cada día que adelantamos protege a una comunidad.',
  'Una tarifa justa es la que la familia puede pagar y la EPS puede sostener.',
  'La igualdad de oportunidades empieza por un caño que funciona.',
  'Tu revisión de hoy puede ser el reservorio que llegue mañana.',
  'El acceso al agua potable y al saneamiento es un derecho humano.',
  'Regular bien es cuidar a quienes tienen menos voz.',
  'Donde llega el agua, las familias ganan tiempo para estudiar y trabajar.',
];
let FI = Math.floor(Math.random() * FRASES.length);
setInterval(() => { FI++; const sl = document.querySelectorAll('.slides .sl'); sl.forEach((s, i) => s.classList.toggle('on', i === FI % sl.length)); const el = document.getElementById('frase'); if (!el) return; el.classList.add('out'); setTimeout(() => { el.textContent = FRASES[FI % FRASES.length]; el.classList.remove('out'); }, 350); }, 10000);

/* ================= marco común ================= */
function shell(navItems, title, sub, body, right = '') {
  const nav = navItems.map(n => `<button class="nav ${location.hash === '#' + n.h || (n.match && location.hash.startsWith('#' + n.match)) ? 'on' : ''}" data-go="${n.h}">${ICON[n.i]}<span>${n.t}</span>${n.c ? `<span class="cnt">${n.c}</span>` : ''}</button>`).join('');
  const who = st.role === 'srt' ? 'Especialista SRT · Sunass' : (EPS[st.eps]?.nombre_eps || '');
  app.innerHTML = `<div class="shell"><aside class="side"><div class="brand"><span class="lg"><img src="logo-blanco.png" alt="Sunass"></span><div>Ruta del Sol<small>${st.role === 'srt' ? 'Subdirección de Regulación Tarifaria' : 'Mesa de partes digital'}</small></div></div>${nav}
  <div class="who">${esc(who)}<br><span class="aiBadge ${AI_STATE === 'on' ? '' : 'off'}">${AI_STATE === 'on' ? 'IA en vivo' : AI_STATE === 'cargando' ? 'Conectando IA…' : 'Modo demo'}</span>${DB ? ' <span class="aiBadge">Datos compartidos</span>' : ''}<br><button class="nav" id="out" style="margin-top:8px;padding:8px 0">${ICON.out}<span>Salir</span></button></div></aside>
  <main class="main"><aside class="frase" aria-live="polite"><span class="fq" aria-hidden="true">“</span><p id="frase">${esc(FRASES[FI % FRASES.length])}</p></aside><div class="top"><div><h1>${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div>${right}</div>${body}</main>
  <nav class="bnav">${nav}<button class="nav" id="out2">${ICON.out}<span>Salir</span></button></nav></div>`;
  $$('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  const out = () => { st.role = null; st.user = null; st.eps = null; st.chat = []; st.botOpen = false; keep(); go('inicio'); };
  $('#out').onclick = out; $('#out2').onclick = out;
  renderBot();
}
function render() {
  layer.innerHTML = '';
  const h = location.hash.slice(1) || 'inicio';
  if (!st.role) { if (h !== 'inicio') history.replaceState(null, '', '#inicio'); renderBot(); return viewLogin(); }
  if (st.role === 'eps') {
    if (h === 'eps-nueva') return epsNueva();
    if (h === 'eps-avisos') return epsAvisos();
    if (h.startsWith('eps-exp-')) return epsDetalle(h.slice(8));
    return epsLista();
  }
  if (h === 'srt-bandeja') return srtBandeja();
  if (h === 'srt-indicadores') return srtIndicadores();
  if (h === 'srt-asistente') { st.botOpen = true; return srtPrioridad(); }
  if (h === 'srt-tarifario') return srtTarifario();
  if (h === 'srt-buscar') return srtBuscar();
  if (h.startsWith('srt-exp-')) return srtExpediente(h.slice(8));
  return srtPrioridad();
}

/* ================= vista EPS ================= */
const myExps = () => all().filter(e => e.cod_eps === st.eps).sort((a, b) => (b.fecha_inicio || '').localeCompare(a.fecha_inicio || ''));
const pendObs = () => myExps().flatMap(e => e.obs.filter(o => o.estado === 'pendiente').map(o => ({e, o})));
function epsNav() { const n = pendObs().length; return [{h: 'eps-expedientes', i: 'inbox', t: 'Mis expedientes', match: 'eps-exp'}, {h: 'eps-nueva', i: 'plus', t: 'Nueva solicitud'}, {h: 'eps-avisos', i: 'bell', t: 'Notificaciones', c: n || ''}]; }
function estadoChip(e) {
  if (e.estado === 'concluido') return `<span class="chip ok">${esc((e.resultado || 'concluido').replace(/_/g, ' '))}</span>`;
  if (e.estado === 'archivado') return '<span class="chip">archivado</span>';
  const m = metrics(e);
  if (m.enPausa) return '<span class="chip pause"><span class="dot"></span>en pausa</span>';
  if (m.rest < 0) return '<span class="chip bad"><span class="dot"></span>vencido</span>';
  return '<span class="chip info"><span class="dot"></span>en trámite</span>';
}
function epsLista() {
  const ex = myExps(), p = pendObs();
  const body = `${p.length ? `<div class="note bad" style="margin-bottom:16px"><b>Tienes ${p.length} observación${p.length > 1 ? 'es' : ''} por responder.</b> Mientras no respondas, el plazo de la Sunass está en pausa. <button class="btn sm sun" data-go="eps-avisos" style="margin-left:8px">Responder ahora</button></div>` : ''}
  <div class="card"><div class="scroll"><table class="stack"><thead><tr><th>Expediente</th><th>Procedimiento</th><th>Presentado</th><th>Estado</th><th>Qué sigue</th></tr></thead><tbody>
  ${ex.map(e => { const n = nextAction(e); return `<tr class="click" data-exp="${esc(e.id)}"><td data-l="Expediente"><b>${esc(e.id)}</b>${e.origen_datos === 'real' ? ' <span class="chip real">caso real</span>' : ''}</td><td data-l="Procedimiento">${TIPO_C[e.tipo]}</td><td data-l="Presentado" class="num">${fd(e.fecha_inicio)}</td><td data-l="Estado">${estadoChip(e)}</td><td data-l="Qué sigue">${esc(n.t)}</td></tr>`; }).join('') || '<tr><td colspan="5" class="mut">Aún no tienes expedientes. Presenta tu primera solicitud.</td></tr>'}
  </tbody></table></div></div>`;
  shell(epsNav(), 'Mis expedientes', esc(EPS[st.eps]?.nombre_eps), body, `<button class="btn pri" data-go="eps-nueva">${ICON.plus} Nueva solicitud</button>`);
  $$('[data-exp]').forEach(r => r.onclick = () => go('eps-exp-' + r.dataset.exp));
}
function epsAvisos() {
  const items = myExps().flatMap(e => e.obs.map(o => ({e, o}))).sort((a, b) => b.o.fecha.localeCompare(a.o.fecha));
  const body = items.length ? items.map(({e, o}) => `<div class="card" style="margin-bottom:14px;${o.estado === 'pendiente' ? 'border-color:var(--sun)' : ''}">
    <div class="row" style="justify-content:space-between"><div><b>${esc(o.id)}</b> · ${o.tipo === 'subsanacion' ? 'Requerimiento de subsanación' : 'Pedido de información adicional'}<div class="mut sm">Expediente ${esc(e.id)} · emitido el ${fd(o.fecha)}</div></div>${o.estado === 'pendiente' ? `<span class="chip bad">Responder hasta el ${fd(o.vence)}</span>` : `<span class="chip ok">Respondida el ${fd(o.respuesta?.fecha)}</span>`}</div>
    <div class="out" style="margin:12px 0">${esc(o.texto)}</div>
    ${o.estado === 'pendiente' ? `<button class="btn pri" data-resp="${esc(e.id)}|${esc(o.id)}">Responder y subir documentos</button>` : ''}</div>`).join('') : '<div class="card mut">No tienes notificaciones. Cuando la SRT te pida subsanar o enviar información, aparecerá aquí.</div>';
  shell(epsNav(), 'Notificaciones', 'Pedidos de la Sunass sobre tus expedientes', body);
  $$('[data-resp]').forEach(b => b.onclick = () => { const [id, oid] = b.dataset.resp.split('|'); responder(id, oid); });
}
function responder(id, oid) {
  const e = clone(getExp(id)), o = e.obs.find(x => x.id === oid);
  modal(`<h2>Responder ${esc(o.id)}</h2><p class="mut sm">Sube un documento por cada punto observado. Al enviar, el plazo de la Sunass se reanuda.</p>
  <div style="display:grid;gap:10px;margin:14px 0">${o.items.map((it, i) => `<div><label>${esc(REQ[it]?.[0] || it)}</label>${dropHTML('rf' + i)}</div>`).join('')}</div>
  <label for="rc">Comentario para la especialista</label><textarea id="rc" placeholder="Ejemplo: adjuntamos la estructura de costos desagregada y la ficha con metas físicas."></textarea>
  <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-close>Cancelar</button><button class="btn pri" id="rs">Enviar respuesta</button></div>`);
  const files = {}; o.items.forEach((it, i) => bindDrop('rf' + i, f => files[it] = f));
  $('#rs').onclick = async () => {
    if (!Object.keys(files).length && !$('#rc').value.trim()) { toast('Adjunta al menos un documento o escribe un comentario'); return; }
    $('#rs').disabled = true; $('#rs').innerHTML = '<span class="spin"></span> Enviando…';
    for (const [k, f] of Object.entries(files)) { const tx = await readFile(f); e.docs.push({id: e.id + '-D' + (e.docs.length + 1), req: k, nombre: f.name, origen: 'EP', fecha: TODAY, resumen: tx.slice(0, 600), texto: tx.slice(0, 12000), size: f.size}); }
    o.estado = 'respondida'; o.respuesta = {fecha: TODAY, hora: nowTime(), comentario: $('#rc').value.trim(), docs: Object.keys(files)};
    const h = e.hitos.find(h => !h.cuenta && !h.fin); if (h) h.fin = TODAY;
    e.hitos.push({hito: 'evaluacion', desc: 'Equipo SRT evalúa la respuesta de la EPS', resp: 'Equipo SRT', ini: TODAY, fin: null, cuenta: true, doc: null});
    e.nuevo = true; await saveExp(e); layer.innerHTML = ''; toast('Respuesta enviada. El plazo de la Sunass se reanudó.'); render();
  };
}
function epsDetalle(id) {
  const e = getExp(id); if (!e || e.cod_eps !== st.eps) return go('eps-expedientes');
  const m = metrics(e), n = nextAction(e);
  const body = `${routeHTML(e)}<div class="grid2" style="margin-top:16px">
  <div class="card"><h3>Qué sigue</h3><p style="font-size:17px;margin:8px 0">${esc(n.t)}</p><p class="mut sm">Responsable: ${esc(n.who)}</p>${e.obs.some(o => o.estado === 'pendiente') ? `<button class="btn sun" data-go="eps-avisos">Responder observación</button>` : ''}</div>
  <div class="card"><h3>Plazo</h3>${gaugeHTML(e, m)}</div></div>
  <div class="card" style="margin-top:16px"><h3>Línea de tiempo</h3><div style="margin-top:12px">${timelineHTML(e, m)}</div></div>
  <div class="card" style="margin-top:16px"><h3>Documentos presentados</h3>${e.docs.filter(d => d.origen === 'EP').map(d => `<div class="item"><div class="ico">${ICON.file}</div><div><b>${esc(d.nombre)}</b><div class="mut sm">${esc(REQ[d.req]?.[0] || 'Documento')} · ${fd(d.fecha)}</div></div><span></span></div>`).join('')}</div>`;
  shell(epsNav(), esc(e.id), TIPO[e.tipo] + ' · ' + estadoChip(e), body, `<button class="btn" data-go="eps-expedientes">Volver</button>`);
}

/* mesa de partes digital */
function epsNueva() {
  const ep = EPS[st.eps], prj = Object.values(PROJ).filter(p => p.cod_eps === st.eps);
  const body = `<form id="nf" style="display:grid;gap:16px">
  <div class="upl">${mascot(64, true)}<div><h3>¿Ya tienes tu expediente en PDF?</h3><p class="sm" style="margin:4px 0 0">Súbelo completo (oficio, informes, fichas). Sunassito lee los documentos, llena el formulario y ordena cada archivo en su requisito. Tú solo revisas y presentas.</p><div id="afs" class="sm" style="margin-top:8px"></div></div><label class="btn pri" style="margin:0">Subir expediente<input type="file" id="afi" multiple accept=".pdf,.txt"></label></div>
  <div class="card"><h3>1. Procedimiento</h3><div class="grid2" style="margin-top:12px">
    <div><label for="ntipo">Tipo de solicitud</label><select id="ntipo"><option value="cambio_programa_inversiones">Cambio al programa de inversiones (art. 93 RGT)</option><option value="uso_excepcional_fondo">Uso excepcional del fondo de inversiones (art. 89 RGT)</option></select></div>
    <div><label for="nof">N.° de oficio de la EPS</label><input id="nof" placeholder="Oficio N.° 000-2026-GG/EPS" required></div>
    <div style="grid-column:1/-1"><label for="nas">Asunto</label><input id="nas" placeholder="Solicitud de cambio al programa de inversiones" required></div></div></div>
  <div class="card"><h3>2. Analista de la EPS a cargo</h3><div class="grid2" style="margin-top:12px">
    <div><label for="nan">Nombre</label><input id="nan" required></div><div><label for="nca">Cargo</label><input id="nca"></div>
    <div><label for="nco">Correo</label><input id="nco" type="email" required></div><div><label for="nte">Teléfono</label><input id="nte"></div></div></div>
  <div class="card" id="bpi"><h3>3. Proyectos que se modifican</h3><p class="mut sm">Marca los proyectos de tu programa de inversiones vigente y escribe el monto que propones.</p>
    <div><label for="ncau">Causal</label><select id="ncau"><option>93.1 — Mayor costo por actualización del expediente técnico</option><option>93.1 — Sustitución por un proyecto con el mismo objetivo</option><option>93.1 — Inviabilidad técnica del proyecto</option><option>93.2 — Uso de recursos liberados por donación o transferencia</option></select></div>
    <div style="display:grid;gap:8px;margin-top:12px;max-height:380px;overflow:auto">${prj.map(p => `<label class="drop" style="font-weight:400;color:var(--ink);margin:0;cursor:pointer"><span><input type="checkbox" data-p="${esc(p.cod_proyecto)}" style="width:auto;margin-right:8px"><b>${esc(p.nombre)}</b><br><span class="mut sm">${esc(p.cod_proyecto)} · ${esc(COMP[p.componente] || p.componente)} · ${esc(p.localidad)} · vigente ${soles(p.monto_vigente)}</span></span><input type="number" min="0" step="any" data-m="${esc(p.cod_proyecto)}" placeholder="Monto propuesto" style="width:150px"></label>`).join('') || '<p class="mut">No hay proyectos vigentes registrados para esta EPS.</p>'}</div></div>
  <div class="card hide" id="bfi"><h3>3. Uso del fondo</h3><div class="grid2" style="margin-top:12px">
    <div style="grid-column:1/-1"><label for="nmo">Evento de caso fortuito o fuerza mayor</label><input id="nmo" placeholder="Ejemplo: colapso del colector principal por lluvias intensas"></div>
    <div><label for="nmt">Monto solicitado (S/)</label><input id="nmt" type="number" min="0" step="any"></div>
    <div><label for="nfo">Fondo o reserva de origen</label><select id="nfo"><option>Fondo de inversiones</option><option>Reserva de gestión de riesgo de desastres</option><option>Reserva del PCC y PAS</option><option>Reserva de MRSE</option></select></div>
    <div style="grid-column:1/-1"><label for="ndv">Propuesta de devolución</label><select id="ndv"><option>Devolución en cuotas dentro del periodo regulatorio</option><option>Exoneración parcial de la devolución</option><option>Exoneración total de la devolución</option></select></div></div></div>
  <div class="card"><h3>4. Documentos</h3><p class="mut sm">Sube un PDF por requisito. La IA de la Sunass lo revisará cuando llegue.</p><div id="ndocs" style="display:grid;gap:10px;margin-top:12px"></div></div>
  <div class="row" style="justify-content:flex-end"><span class="err" id="ne"></span><button class="btn pri" type="submit" id="nsub">Presentar a la Sunass</button></div></form>`;
  shell(epsNav(), 'Nueva solicitud', 'Mesa de partes digital · ' + esc(ep?.nombre_eps), body);
  const files = {}, TX = new Map();
  const setDrop = (k, f, auto) => { files[k] = f; const d = $('#nd-' + k); if (!d) return; d.classList.add('has'); $('[data-t]', d).textContent = f.name + (auto ? ' · ordenado por Sunassito' : ''); };
  const docs = () => { const t = $('#ntipo').value; $('#bpi').classList.toggle('hide', t !== 'cambio_programa_inversiones'); $('#bfi').classList.toggle('hide', t === 'cambio_programa_inversiones');
    $('#ndocs').innerHTML = CHK[t].map(k => `<div><label>${esc(REQ[k][0])} <span class="mut" style="font-weight:400">· ${esc(REQ[k][1])}</span></label>${dropHTML('nd-' + k)}</div>`).join('');
    CHK[t].forEach(k => bindDrop('nd-' + k, f => files[k] = f)); };
  $('#afi').onchange = async ev => {
    const fl = [...ev.target.files]; if (!fl.length) return; const st0 = $('#afs');
    st0.innerHTML = '<span class="spin"></span> Leyendo ' + fl.length + ' documento(s)…';
    const texts = []; for (const f of fl) { const tx = await readFile(f); TX.set(f, tx); texts.push({f, tx}); }
    st0.innerHTML = '<span class="spin"></span> ' + (AI ? 'Sunassito está llenando el formulario con IA…' : 'Llenando el formulario…');
    let r = null, modo = 'reglas';
    if (AI) {
      try { r = parseJSON(await ask(`Eres el asistente de la mesa de partes digital de la Sunass. Extrae los datos de esta solicitud de una EPS a partir de sus documentos. No inventes: deja vacío lo que no aparezca.
Proyectos del programa de inversiones vigente de la EPS (código | CUI | nombre | monto vigente): ${prj.map(p => p.cod_proyecto + ' | ' + (p.cui || '-') + ' | ' + p.nombre + ' | ' + p.monto_vigente).join('; ')}
Requisitos posibles: ${Object.entries(REQ).map(([k, v]) => k + ' = ' + v[0]).join('; ')}
Opciones de causal: ${$$('#ncau option').map(o => o.value).join(' || ')}
Documentos:
${texts.map(({f, tx}) => '### ARCHIVO: ' + f.name + '\n' + tx.slice(0, 3500)).join('\n\n')}
Responde SOLO con JSON: {"tipo":"cambio_programa_inversiones|uso_excepcional_fondo","oficio":"","asunto":"","analista":{"nombre":"","cargo":"","correo":"","telefono":""},"causal":"<una opción exacta o vacío>","proyectos":[{"codigo":"<código de la lista>","monto_propuesto":0}],"motivo":"","monto":0,"fondo":"Fondo de inversiones|Reserva de gestión de riesgo de desastres|Reserva del PCC y PAS|Reserva de MRSE","devolucion":"","documentos":[{"archivo":"<nombre exacto>","requisitos":["<clave>"]}]}`)); if (r) modo = 'ia'; } catch (err) { r = null; }
    }
    if (!r) r = ruleExtract(texts, prj);
    const set = (id, v) => { const el = $('#' + id); if (el && v) { el.value = v; el.classList.add('auto'); return 1; } return 0; };
    let n = 0;
    if (r.tipo && CHK[r.tipo]) { $('#ntipo').value = r.tipo; $('#ntipo').classList.add('auto'); Object.keys(files).forEach(k => delete files[k]); docs(); n++; }
    n += set('nof', r.oficio) + set('nas', r.asunto) + set('nan', r.analista?.nombre) + set('nca', r.analista?.cargo) + set('nco', r.analista?.correo) + set('nte', r.analista?.telefono);
    if (r.causal && $$('#ncau option').some(o => o.value === r.causal)) n += set('ncau', r.causal);
    (r.proyectos || []).forEach(p => { const c = $(`[data-p="${CSS.escape(p.codigo || '')}"]`); if (c) { c.checked = true; c.closest('label').classList.add('auto'); n++; if (+p.monto_propuesto > 0) { $(`[data-m="${CSS.escape(p.codigo)}"]`).value = Math.round(+p.monto_propuesto); } } });
    n += set('nmo', r.motivo) + set('nmt', +r.monto > 0 ? Math.round(+r.monto) : '');
    if (r.fondo && $$('#nfo option').some(o => o.value === r.fondo)) n += set('nfo', r.fondo);
    if (r.devolucion) { const o = $$('#ndv option').find(o => o.value.toLowerCase().includes(r.devolucion.toLowerCase().slice(0, 12))); if (o) n += set('ndv', o.value); }
    const t = $('#ntipo').value; let nd = 0;
    (r.documentos || []).forEach(d => { const f = fl.find(x => x.name === d.archivo); if (!f) return; (d.requisitos || []).forEach(k => { if (CHK[t].includes(k) && !files[k]) { setDrop(k, f, true); nd++; } }); });
    const falta = CHK[t].filter(k => !files[k]);
    st0.innerHTML = `<b>${modo === 'ia' ? 'Listo con IA' : 'Listo (modo demo, lectura por reglas)'}:</b> ${n} campos llenados y ${nd} requisitos con su documento. ${falta.length ? '<span style="color:var(--sun)">Falta: ' + falta.map(k => esc(REQ[k][0])).join('; ') + '.</span>' : 'Están todos los requisitos.'} Revisa los campos marcados en celeste antes de presentar.`;
  };
  $('#ntipo').onchange = () => { Object.keys(files).forEach(k => delete files[k]); docs(); }; docs();
  $('#nf').onsubmit = async ev => {
    ev.preventDefault(); const t = $('#ntipo').value; const sel = $$('[data-p]').filter(c => c.checked).map(c => c.dataset.p);
    if (t === 'cambio_programa_inversiones' && !sel.length) { $('#ne').textContent = 'Marca al menos un proyecto.'; return; }
    if (t === 'uso_excepcional_fondo' && (!$('#nmo').value.trim() || !(+$('#nmt').value > 0))) { $('#ne').textContent = 'Describe el evento y el monto.'; return; }
    if (!Object.keys(files).length) { $('#ne').textContent = 'Adjunta al menos un documento.'; return; }
    $('#ne').textContent = ''; $('#nsub').disabled = true; $('#nsub').innerHTML = '<span class="spin"></span> Registrando…';
    const pre = t === 'cambio_programa_inversiones' ? 'CPI' : 'UFI', yr = TODAY.slice(0, 4);
    const nums = all().filter(x => x.id.startsWith(pre + '-' + yr)).map(x => +x.id.split('-')[2] || 0);
    const id = pre + '-' + yr + '-' + String(Math.max(200, ...nums) + 1).padStart(4, '0');
    const cargo = 'MPD-' + yr + '-' + String(Date.now()).slice(-5);
    const prop = {}; sel.forEach(c => { const v = +($(`[data-m="${c}"]`).value || 0); prop[c] = v || PROJ[c].monto_vigente; });
    const e = {id, cod_eps: st.eps, tipo: t, base: t === 'cambio_programa_inversiones' ? 'RGT art. 93' : 'RGT art. 89', periodo: EPS[st.eps]?.periodo_regulatorio_inicio ? EPS[st.eps].periodo_regulatorio_inicio + '-' + EPS[st.eps].periodo_regulatorio_fin : null, fecha_inicio: TODAY, plazo_dh: 30, estado: 'en_tramite', origen_datos: 'demo', nuevo: true,
      proyectos: sel, propuestas: prop, monto_solicitado: t === 'cambio_programa_inversiones' ? Object.values(prop).reduce((a, b) => a + b, 0) : +$('#nmt').value,
      causal: t === 'cambio_programa_inversiones' ? $('#ncau').value : null, motivo: t === 'uso_excepcional_fondo' ? $('#nmo').value.trim() : null, fondo_origen: $('#nfo').value, devolucion: $('#ndv').value,
      oficio_eps: $('#nof').value.trim(), asunto: $('#nas').value.trim(), analista: {nombre: $('#nan').value.trim(), cargo: $('#nca').value.trim(), correo: $('#nco').value.trim(), telefono: $('#nte').value.trim()}, cargo,
      hitos: [{hito: 'solicitud', desc: 'EPS presenta la solicitud por la mesa de partes digital', resp: 'EP', ini: TODAY, fin: TODAY, cuenta: true, doc: cargo},
        {hito: 'derivacion', desc: 'Derivación automática de la DRE a la SRT', resp: 'DRE', ini: TODAY, fin: TODAY, cuenta: true, doc: null},
        {hito: 'asignacion', desc: 'SRT asigna el expediente al equipo', resp: 'SRT', ini: TODAY, fin: null, cuenta: true, doc: null}], docs: [], obs: []};
    for (const [k, f] of Object.entries(files)) { const tx = TX.has(f) ? TX.get(f) : await readFile(f); TX.set(f, tx); e.docs.push({id: id + '-D' + (e.docs.length + 1), req: k, nombre: f.name, origen: 'EP', fecha: TODAY, resumen: tx.slice(0, 600), texto: tx.slice(0, 12000), size: f.size}); }
    await saveExp(e);
    modal(`<div class="receipt"><div class="row" style="justify-content:space-between"><h2>Cargo de recepción</h2>${logo(30)}</div>
      <p style="margin:12px 0 4px">N.° <b class="num">${esc(cargo)}</b> · ${fd(TODAY)}, ${nowTime()}</p>
      <p style="margin:0">Expediente asignado: <b>${esc(id)}</b></p><p class="mut sm" style="margin:8px 0">${esc(TIPO[t])} · ${e.docs.length} documento(s) · derivado a la Subdirección de Regulación Tarifaria.</p>
      <p class="sm">Plazo máximo de evaluación: 30 días hábiles, hasta el <b>${fd(addBD(TODAY, 30))}</b>, sin contar los días que la EPS tarde en subsanar.</p></div>
      <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn pri" data-close id="okc">Ver mi expediente</button></div>`);
    $('#okc').onclick = () => { layer.innerHTML = ''; go('eps-exp-' + id); };
  };
}
function ruleExtract(texts, prj) {
  const all = texts.map(x => x.tx).join('\n'), g = (re, i = 1) => { const m = all.match(re); return m ? m[i].trim() : ''; };
  const amt = s => +String(s).replace(/[^\d,.]/g, '').replace(/[ .](?=\d{3}\b)/g, '').replace(',', '.') || 0;
  const tipo = /cambio al programa de inversiones/i.test(all) ? 'cambio_programa_inversiones' : /art[íi]culo 89|uso excepcional|caso fortuito|fuerza mayor|fondo de inversiones y reservas|plan de contingencia|d[eé]ficit h[ií]drico/i.test(all) ? 'uso_excepcional_fondo' : 'cambio_programa_inversiones';
  const ofs = [...all.matchAll(/O[FP]I[CcI][Il1]?O\s+N[.'°º\s]*\s*([^\n]+)/gi)].map(m => m[1].trim()); const of = ofs.find(x => !/sunass/i.test(x)) || '';
  const r = {tipo, oficio: of ? 'Oficio N.° ' + of : '', asunto: g(/ASUNTO\s*:\s*([^\n]+)/i), analista: {nombre: g(/Analista a cargo\s*:\s*([^\n]+)/i), cargo: g(/(?:^|\n)\s*Cargo\s*:\s*([^\n]+)/), correo: g(/([\w.+-]+@[\w-]+\.[\w.]+)/), telefono: g(/Tel[ée]fono\s*:\s*([\d ()+-]{6,})/i)}, proyectos: [], documentos: []};
  r.causal = /93\.2/.test(all) ? '93.2 — Uso de recursos liberados por donación o transferencia' : /mayor costo/i.test(all) ? '93.1 — Mayor costo por actualización del expediente técnico' : /sustituci/i.test(all) ? '93.1 — Sustitución por un proyecto con el mismo objetivo' : /inviab/i.test(all) ? '93.1 — Inviabilidad técnica del proyecto' : '';
  prj.forEach(p => { const i = all.indexOf(p.cod_proyecto) >= 0 ? all.indexOf(p.cod_proyecto) : p.cui ? all.indexOf(p.cui) : -1; if (i < 0) return; let pm = null; for (const key of [p.cod_proyecto, p.cui].filter(Boolean)) { let k = all.indexOf(key); while (k >= 0 && !pm) { let s2 = all.slice(k + key.length, k + key.length + 220); const nx = s2.search(/[A-Z]{3}\d{2}-P\d{3}/); if (nx >= 0) s2 = s2.slice(0, nx); pm = s2.match(/propuesto\s*:?\s*S\/\s*([\d][\d .,]*\d)/i); k = all.indexOf(key, k + 1); } if (pm) break; } const seg = all.slice(i, i + 420); const ms = [...seg.matchAll(/S\/\s*([\d][\d .,]*\d)/g)].map(m => amt(m[1])); r.proyectos.push({codigo: p.cod_proyecto, monto_propuesto: pm ? amt(pm[1]) : ms[1] || ms[0] || 0}); });
  if (tipo === 'uso_excepcional_fondo') { r.motivo = g(/(?:debido a|evento|motivo)\s*:?\s*([^.\n]{10,140})/i); const m = all.match(/S\/\s*([\d][\d .,]*\d)/); r.monto = m ? amt(m[1]) : 0; r.fondo = /PCC|PAS/.test(all) ? 'Reserva del PCC y PAS' : /riesgo de desastres/i.test(all) ? 'Reserva de gestión de riesgo de desastres' : 'Fondo de inversiones'; r.devolucion = /exoneraci[oó]n total/i.test(all) ? 'Exoneración total' : /exoneraci/i.test(all) ? 'Exoneración parcial' : /devoluci/i.test(all) ? 'Devolución en cuotas' : ''; }
  const RULES = [['solicitud', /^\W*(oficio|solicitud)|OFICIO\s+N/i], ['causal', /causal/i], ['proyectos', /proyectos (afectados|que se modifican)/i], ['ficha', /ficha t[ée]cnica/i], ['informe_tecnico', /informe t[ée]cnico/i], ['costos', /cotizaci|estructura de costos|presupuesto detallado/i], ['metas', /metas de gesti[oó]n/i], ['financiamiento', /cronograma|fuente de financiamiento/i], ['fuerza_mayor', /caso fortuito|fuerza mayor/i], ['sustento', /contingencia/i], ['monto_fondo', /fondo de origen|monto solicitado/i], ['devolucion', /devoluci/i], ['situacion_financiera', /flujo de caja|situaci[oó]n financiera|estados financieros/i]];
  texts.forEach(({f, tx}) => { const head = f.name + '\n' + tx.slice(0, 900); const req = RULES.filter(([, re]) => re.test(head)).map(([k]) => k); if (req.length) r.documentos.push({archivo: f.name, requisitos: req}); });
  return r;
}
function dropHTML(id) { return `<div class="drop" id="${id}"><span class="mut sm" data-t>Ningún archivo seleccionado</span><label class="btn sm" style="margin:0;color:var(--ink)">Elegir PDF<input type="file" accept=".pdf,.txt,.doc,.docx,.xlsx,.jpg,.png"></label></div>`; }
function bindDrop(id, cb) { const d = $('#' + id); if (!d) return; $('input', d).onchange = ev => { const f = ev.target.files[0]; if (!f) return; d.classList.add('has'); $('[data-t]', d).textContent = f.name + ' · ' + Math.max(1, Math.round(f.size / 1024)) + ' KB'; cb(f); }; }
let pdfReady = null;
function loadPDF() {
  if (pdfReady) return pdfReady;
  pdfReady = new Promise(res => { const a = document.createElement('script'); a.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    a.onload = () => { const b = document.createElement('script'); b.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'; b.onload = () => res(window.pdfjsLib || null); b.onerror = () => res(null); document.head.appendChild(b); };
    a.onerror = () => res(null); document.head.appendChild(a); });
  return pdfReady;
}
async function readFile(f) {
  try {
    if (/\.txt$/i.test(f.name)) return await (f.text ? f.text() : new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsText(f); }));
    if (/\.pdf$/i.test(f.name)) {
      const lib = await loadPDF(); if (!lib) return '';
      lib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const doc = await lib.getDocument({data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false}).promise;
      let out = ''; for (let i = 1; i <= Math.min(doc.numPages, 12); i++) { const p = await doc.getPage(i); const c = await p.getTextContent(); out += c.items.map(x => x.str + (x.hasEOL ? '\n' : ' ')).join('') + '\n'; if (out.length > 14000) break; }
      return out.replace(/\s+\n/g, '\n').trim();
    }
  } catch (err) { console.warn(err); }
  return '';
}

/* ================= piezas visuales ================= */
function routeHTML(e) {
  const ch = curHito(e), cs = ch ? stationOf(ch.hito) : (e.estado === 'en_tramite' ? 2 : 7);
  return `<div class="card"><div class="route">${STATIONS.map((s, i) => { const hs = e.hitos.filter(h => s.h.includes(h.hito)); const done = e.estado !== 'en_tramite' ? hs.length > 0 || i < 6 : i < cs; const cur = e.estado === 'en_tramite' && i === cs; const pz = cur && ch && !ch.cuenta;
    const last = hs.at(-1); const sub = cur ? (pz ? 'en pausa' : 'en curso') : last ? fd(last.fin || last.ini).replace(/ \d{4}$/, '') : '';
    return `<div class="st ${done ? 'done' : ''} ${cur ? 'cur' : ''} ${pz ? 'pz' : ''}"><i>${done && !cur ? '✓' : i + 1}</i><b>${s.n}</b><span>${sub}</span></div>`; }).join('')}</div></div>`;
}
function gaugeHTML(e, m) {
  const pl = e.plazo_dh || 30, w = v => Math.min(100, v / Math.max(pl, m.sunass) * 100);
  const big = e.estado === 'en_tramite' ? (m.rest < 0 ? `<span style="color:var(--sun)">Vencido hace ${-m.rest} d.h.</span>` : `${m.rest} días hábiles restantes`) : (m.tarde ? '<span style="color:var(--sun)">Concluyó fuera de plazo</span>' : 'Concluyó dentro del plazo');
  return `<div class="gauge"><div style="font-family:Figtree;font-size:22px;font-weight:700">${big}</div>
  <div class="bar"><i style="width:${w(m.sunass)}%;background:${m.sunass > pl ? 'var(--sun)' : 'var(--water)'}"></i></div>
  <div class="legend"><span><i class="sq" style="background:var(--water)"></i>${m.sunass} de ${pl} días hábiles de la Sunass</span><span><i class="sq" style="background:var(--pause)"></i>${m.pausa} días en pausa (EPS)</span><span>Fecha límite: <b>${fd(m.limite)}</b></span></div></div>`;
}
function timelineHTML(e, m) {
  return `<div class="tl">${m.porHito.map(h => `<div class="ev ${!h.cuenta ? 'p' : ''} ${!h.fin ? 'o' : ''}"><div class="row" style="justify-content:space-between;gap:6px"><b>${esc(HITO_LBL[h.hito] || h.hito)}</b><span class="mut sm num">${fd(h.ini)}${h.fin && h.fin !== h.ini ? ' → ' + fd(h.fin) : ''}${!h.fin ? ' → en curso' : ''}</span></div>
  <div class="sm">${esc(h.desc)}</div><div class="row sm" style="gap:8px;margin-top:4px"><span class="chip">${esc(RESP[h.resp] || h.resp)}</span>${!h.cuenta ? '<span class="chip pause">no cuenta para el plazo</span>' : ''}<span class="mut">${h.dias} d.h.</span>${h.doc ? (h.url ? `<a href="${esc(h.url)}" target="_blank" rel="noopener">${ICON.file.replace('<svg', '<svg width="14" height="14" style="vertical-align:-2px"')} ${esc(h.doc)}</a>` : `<span class="mut">${esc(h.doc)}</span>`) : ''}</div></div>`).join('')}</div>`;
}

/* ================= vista SRT ================= */
function srtNav() {
  const ex = all().filter(e => e.estado === 'en_tramite');
  const alta = ex.filter(e => priority(e)?.nivel === 'alta').length, nuevos = ex.filter(e => e.nuevo).length;
  return [{h: 'srt-prioridad', i: 'flag', t: 'Prioridad', c: alta || ''}, {h: 'srt-bandeja', i: 'inbox', t: 'Bandeja', c: nuevos || '', match: 'srt-exp'}, {h: 'srt-buscar', i: 'search', t: 'Buscar expediente'}, {h: 'srt-tarifario', i: 'coin', t: 'Simulador tarifario'}, {h: 'srt-indicadores', i: 'chart', t: 'Indicadores'}];
}
const searchBox = () => `<form class="search" id="sb"><input id="sq" placeholder="N.° de expediente, p. ej. CPI-2026-0003" aria-label="Buscar expediente"><button class="btn pri" type="submit">${ICON.search}</button></form>`;
function bindSearch() { const f = $('#sb'); if (f) f.onsubmit = ev => { ev.preventDefault(); const q = $('#sq').value.trim().toUpperCase(); const e = all().find(x => x.id.toUpperCase() === q) || all().find(x => x.id.toUpperCase().includes(q)); if (e) go('srt-exp-' + e.id); else toast('No se encontró el expediente ' + q); }; }
function srtPrioridad() {
  const todos = all().filter(e => e.estado === 'en_tramite').map(e => ({e, p: priority(e), m: metrics(e)})).sort((a, b) => b.p.score - a.p.score);
  const ex = todos.filter(x => x.p.nivel === 'alta'), alta = ex, resto = todos.length - ex.length;
  const hasInei = Object.keys(INEI).length > 0;
  const body = `<div class="kpis"><div class="kpi alert"><div class="v">${alta.length}</div><div class="l">expedientes de prioridad alta</div></div><div class="kpi"><div class="v">${ex.filter(x => districtsOf(x.e).some(d => d.fen)).length}</div><div class="l">urgentes en distritos en emergencia por El Niño</div></div><div class="kpi"><div class="v">${ex.filter(x => x.m.rest < 0).length}</div><div class="l">urgentes ya vencidos</div></div><div class="kpi"><div class="v">${resto}</div><div class="l">en trámite con prioridad media o baja (en la Bandeja)</div></div></div>
  ${!Object.values(INEI).some(x => x.sin_agua || x.ninez || x.rural) ? `<div class="note" style="margin-bottom:16px"><b>Equidad:</b> usa la pobreza de cada distrito (INEI, Mapa de Pobreza 2018), la anemia infantil (ENDES 2025) y el acceso a agua por red pública (Censos Nacionales 2025) de cada departamento. Niñez y ruralidad por distrito se pueden agregar cuando el INEI publique sus tablas distritales. <button class="btn sm" id="ldi" style="margin-left:6px">Cargar datos distritales</button></div>` : ''}
  <div style="display:grid;gap:12px">${ex.length ? '' : '<div class="card"><h3>No hay expedientes urgentes por ahora</h3><p class="mut" style="margin:6px 0 0">Los demás expedientes en trámite están en la Bandeja.</p></div>'}${ex.map(({e, p, m}) => { const ep = EPS[e.cod_eps] || {}; const red = p.nivel === 'alta';
    return `<article class="card click" data-exp="${esc(e.id)}" style="cursor:pointer;${red ? 'border-color:var(--sun);border-width:2px;background:linear-gradient(90deg,var(--sunbg),var(--panel) 45%)' : ''}">
    <div class="row" style="justify-content:space-between;align-items:flex-start"><div><div class="row" style="gap:8px"><b style="font-family:Figtree;font-size:18px">${esc(e.id)}</b>${prioChip(p)}${e.nuevo ? '<span class="chip info">nuevo</span>' : ''}${e.origen_datos === 'demo' ? '<span class="chip">ejemplo de demo</span>' : '<span class="chip">simulado</span>'}</div>
      <div class="mut sm" style="margin-top:4px">${esc(ep.nombre_eps)} · ${TIPO_C[e.tipo]} · ${soles(e.monto_solicitado)} · ${esc(districtsOf(e).map(d => d.nombre).join(', '))}</div></div>
      <div style="text-align:right"><div style="font-family:Figtree;font-size:30px;font-weight:700;color:${red ? 'var(--sun)' : 'var(--ink)'}" class="num">${p.score}%</div><div class="mut sm">de prioridad</div></div></div>
    <div class="bar" style="margin:12px 0 8px;height:10px">${[['urg', 'var(--sun)'], ['clima', '#f59e0b'], ['eq', 'var(--pause)'], ['imp', 'var(--water)']].map(([k, c]) => `<i style="width:${p.b[k]}%;background:${c}" title="${k}"></i>`).join('')}</div>
    <div class="row sm" style="gap:6px">${p.why.slice(0, 5).map(w => `<span class="chip ${w.k === 'urg' ? 'bad' : w.k === 'clima' ? 'warn' : w.k === 'eq' ? 'pause' : 'info'}">${esc(w.t)}</span>`).join('')}</div></article>`; }).join('')}</div>
  <div class="card" style="margin-top:16px"><h3>Cómo se calcula la prioridad</h3><div class="legend" style="margin:10px 0"><span><i class="sq" style="background:var(--sun)"></i>Urgencia (hasta 30 %): plazo y emergencias</span><span><i class="sq" style="background:#f59e0b"></i>Riesgo climático (hasta 25 %): El Niño 2026-2027</span><span><i class="sq" style="background:var(--pause)"></i>Equidad (hasta 25 %): pobreza, anemia infantil, agua por red pública y EPS frágil</span><span><i class="sq" style="background:var(--water)"></i>Impacto (hasta 20 %): servicio esencial, población y meta tarifaria</span></div>
  ${resto ? `<p style="margin:0 0 10px"><button class="btn sm" data-go="srt-bandeja">Ver los ${resto} expedientes restantes en la Bandeja</button></p>` : ''}<p class="sm mut" style="margin:0">Aquí solo aparecen los urgentes: 60 % o más (en rojo). La prioridad ordena qué atender primero: no cambia los plazos legales ni la decisión, y todo expediente conserva su alerta de vencimiento. Fuentes: D.S. 124-2026-PCM (anexo de distritos en emergencia por El Niño, set. 2026; validar vigencia); INEI: pobreza monetaria distrital (Mapa de Pobreza 2018), anemia en niñas y niños de 6 a 35 meses por departamento (ENDES 2025) y viviendas con agua por red pública dentro de la vivienda por departamento (Censos Nacionales 2025; sin dato para Huánuco, Loreto, Moquegua, Pasco y Tacna).</p></div>`;
  shell(srtNav(), 'Prioridad de atención', 'Solo los expedientes urgentes (60 % o más), ordenados por urgencia, riesgo climático, equidad e impacto', body, searchBox());
  bindSearch(); $$('[data-exp]').forEach(r => r.onclick = () => go('srt-exp-' + r.dataset.exp)); const l = $('#ldi'); if (l) l.onclick = cargarINEI;
}
function cargarINEI() {
  const ub = Object.keys(DIST).sort();
  modal(`<h2>Cargar indicadores INEI</h2><p class="mut sm">Pega una fila por distrito: <b>ubigeo, pobreza %, viviendas sin agua por red pública %, niñas y niños %, rural %</b>. La pobreza ya viene cargada del Mapa de Pobreza Distrital 2018 del INEI; completa agua, niñez y ruralidad con los Censos Nacionales 2025. Se guardan en este navegador.</p>
  <textarea id="it" style="min-height:220px;font-family:ui-monospace,monospace;font-size:13px">${esc(Object.entries(INEI).map(([u, x]) => [u, x.pobreza, x.sin_agua, x.ninez, x.rural].join(', ')).join('\n') || ub.slice(0, 3).map(u => u + ', , , , ').join('\n'))}</textarea>
  <p class="sm mut">Distritos de la muestra: ${ub.length}. Ejemplo de fila: 090101, 34.5, 22.1, 29.0, 18.4</p>
  <div class="row" style="justify-content:flex-end"><button class="btn" data-close>Cancelar</button><button class="btn pri" id="is">Guardar</button></div>`);
  $('#is').onclick = () => { const o = {}; $('#it').value.split('\n').forEach(l => { const p = l.split(/[,;\t]/).map(s => s.trim()); if (/^\d{5,6}$/.test(p[0]) && p.slice(1).some(Boolean)) o[p[0].padStart(6, '0')] = {pobreza: +p[1] || 0, sin_agua: +p[2] || 0, ninez: +p[3] || 0, rural: +p[4] || 0}; });
    INEI = o; try { localStorage.setItem('rds-inei', JSON.stringify(o)); } catch (e) {} layer.innerHTML = ''; toast(Object.keys(o).length + ' distritos cargados'); render(); };
}
function srtBandeja() {
  const f = st.filtro;
  let ex = all().map(e => ({e, m: metrics(e), p: priority(e)}));
  if (f === 'tramite') ex = ex.filter(x => x.e.estado === 'en_tramite'); else if (f === 'concluidos') ex = ex.filter(x => x.e.estado !== 'en_tramite');
  ex.sort((a, b) => (b.e.nuevo ? 1 : 0) - (a.e.nuevo ? 1 : 0) || (b.p?.score ?? -1) - (a.p?.score ?? -1) || (b.e.fecha_inicio || '').localeCompare(a.e.fecha_inicio || ''));
  const body = `<div class="row" style="margin-bottom:14px">${[['tramite', 'En trámite'], ['concluidos', 'Concluidos'], ['todos', 'Todos']].map(([k, t]) => `<button class="btn sm ${f === k ? 'pri' : ''}" data-f="${k}">${t}</button>`).join('')}</div>
  <div class="card"><div class="scroll"><table class="stack"><thead><tr><th>Expediente</th><th>EPS</th><th>Procedimiento</th><th>Hito actual</th><th>Días Sunass</th><th>Pausa</th><th>Vence</th><th>Prioridad</th></tr></thead><tbody>
  ${ex.map(({e, m, p}) => { const n = nextAction(e); return `<tr class="click" data-exp="${esc(e.id)}"><td data-l="Expediente"><b>${esc(e.id)}</b> ${e.nuevo ? '<span class="chip info">nuevo</span>' : ''}${e.origen_datos === 'real' ? '<span class="chip real">real</span>' : ''}</td><td data-l="EPS">${esc(EPS[e.cod_eps]?.nombre_eps)}</td><td data-l="Procedimiento">${TIPO_C[e.tipo]}</td><td data-l="Hito actual">${esc(n.t)}<div class="mut sm">${esc(n.who)}</div></td><td data-l="Días Sunass" class="num">${m.sunass} / ${e.plazo_dh}</td><td data-l="Pausa" class="num">${m.pausa ? `<span class="chip pause">${m.pausa} d.h.</span>` : '0'}</td><td data-l="Vence" class="num">${e.estado === 'en_tramite' ? (m.rest < 0 ? `<span class="chip bad">hace ${-m.rest} d.h.</span>` : `${fd(m.limite)}<div class="mut sm">${m.rest} d.h.</div>`) : estadoChip(e)}</td><td data-l="Prioridad">${prioChip(p)}</td></tr>`; }).join('')}
  </tbody></table></div></div>`;
  shell(srtNav(), 'Bandeja de expedientes', 'Todo lo que entra por la mesa de partes digital, con su plazo al día', body, searchBox());
  bindSearch(); $$('[data-f]').forEach(b => b.onclick = () => { st.filtro = b.dataset.f; render(); }); $$('[data-exp]').forEach(r => r.onclick = () => go('srt-exp-' + r.dataset.exp));
}
function srtBuscar() {
  const rec = all().filter(e => e.estado === 'en_tramite').slice(0, 6);
  const body = `<div class="card" style="max-width:720px"><h3>Número de expediente</h3><p class="mut sm">Escribe el número y verás su análisis según la etapa en que está.</p>${searchBox()}
  <p class="sm mut" style="margin-top:14px">Prueba con: ${[...rec.map(e => e.id), 'EXP-013-2026-PI', 'EXP-UFI-2025-EPSSMU'].map(id => `<button class="btn sm ghost" data-exp="${esc(id)}">${esc(id)}</button>`).join(' ')}</p></div>`;
  shell(srtNav(), 'Buscar expediente', '', body); bindSearch(); $$('[data-exp]').forEach(r => r.onclick = () => go('srt-exp-' + r.dataset.exp));
}

/* detalle del expediente */
function srtExpediente(id) {
  const e0 = getExp(id); if (!e0) { toast('Expediente no encontrado'); return go('srt-bandeja'); }
  if (e0.nuevo) { const e1 = clone(e0); e1.nuevo = false; saveExp(e1); }
  const e = getExp(id), m = metrics(e), p = priority(e), ep = EPS[e.cod_eps] || {}, n = nextAction(e);
  const tabs = [['resumen', 'Resumen'], ['docs', 'Documentos y revisión IA'], ['proyectos', e.tipo === 'uso_excepcional_fondo' ? 'Análisis del fondo' : 'Análisis de proyectos'], ...(e.tipo === 'cambio_programa_inversiones' ? [['tarifa', 'Tarifa']] : []), ['informe', 'Informe y decisión'], ['linea', 'Línea de tiempo']];
  const origen = e.origen_datos === 'real' ? '<span class="chip real">caso real · documentos públicos</span>' : e.origen_datos === 'demo' ? '<span class="chip">ejemplo de demo</span>' : '<span class="chip">datos simulados de la muestra</span>';
  const body = `<div class="row" style="gap:8px;margin:-6px 0 14px">${estadoChip(e)}${p ? prioChip(p) : ''}${origen}</div>
  <div class="kpis"><div class="kpi ${m.rest < 0 ? 'alert' : ''}"><div class="v">${e.estado === 'en_tramite' ? (m.rest < 0 ? '−' + (-m.rest) : m.rest) : '—'}</div><div class="l">${e.estado === 'en_tramite' ? (m.rest < 0 ? 'días hábiles de retraso' : 'días hábiles restantes') : 'concluido el ' + fd(e.fecha_conclusion)}</div></div>
  <div class="kpi"><div class="v">${m.sunass}<span class="mut" style="font-size:16px"> / ${e.plazo_dh}</span></div><div class="l">días hábiles de la Sunass</div></div>
  <div class="kpi pz"><div class="v">${m.pausa}</div><div class="l">días en pausa (EPS)</div></div>
  <div class="kpi"><div class="v" style="font-size:22px">${soles(e.monto_aprobado ?? e.monto_solicitado)}</div><div class="l">${e.monto_aprobado != null ? 'aprobado' : 'solicitado'}</div></div></div>
  ${routeHTML(e)}
  <div class="tabs">${tabs.map(([k, t]) => `<button class="tab ${st.tab === k ? 'on' : ''}" data-tab="${k}">${t}</button>`).join('')}</div><div id="tabc"></div>`;
  shell(srtNav(), esc(e.id), esc(ep.nombre_eps) + ' · ' + TIPO[e.tipo] + ' · ' + esc(e.base || ''), body, `<div class="row"><button class="btn" id="askx">${ICON.spark} Preguntar a la IA</button><button class="btn" data-go="srt-bandeja">Bandeja</button></div>`);
  $$('[data-tab]').forEach(b => b.onclick = () => { st.tab = b.dataset.tab; $$('[data-tab]').forEach(x => x.classList.toggle('on', x === b)); tab(e); });
  $('#askx').onclick = () => { st.botOpen = true; renderBot(); };
  tab(e);
}
function tab(e) {
  const c = $('#tabc'), m = metrics(e), p = priority(e), n = nextAction(e);
  if (st.tab === 'resumen') {
    const maxD = Math.max(1, ...m.porHito.map(h => h.dias));
    const byResp = {}; m.porHito.forEach(h => { const k = h.cuenta ? (RESP[h.resp] || h.resp) : 'EPS (pausa)'; byResp[k] = (byResp[k] || 0) + h.dias; });
    const topR = Object.entries(byResp).sort((a, b) => b[1] - a[1]);
    c.innerHTML = `<div class="grid2"><div class="card"><h3>Siguiente acción</h3><p style="font-size:18px;margin:8px 0 4px;font-weight:600">${esc(n.t)}</p><p class="mut sm" style="margin:0 0 12px">Responsable: ${esc(n.who)}</p>${actionButtons(e)}</div>
    <div class="card"><h3>Plazo</h3>${gaugeHTML(e, m)}</div></div>
    <div class="grid2" style="margin-top:16px"><div class="card"><h3>Dónde se acumula el tiempo</h3><p class="mut sm">Días hábiles por hito</p>${m.porHito.filter(h => h.dias > 0).map(h => `<div class="hbar"><span>${esc(HITO_LBL[h.hito] || h.hito)}</span><div class="t"><i style="width:${h.dias / maxD * 100}%;background:${h.cuenta ? 'var(--water)' : 'var(--pause)'}"></i></div><b class="num" style="text-align:right">${h.dias}</b></div>`).join('') || '<p class="mut sm">Aún no hay tiempo registrado.</p>'}
      ${topR.length ? `<p class="sm" style="margin:10px 0 0">Más tiempo en: <b>${esc(topR[0][0])}</b> (${topR[0][1]} d.h.)</p>` : ''}</div>
    <div class="card"><h3>Por qué importa</h3>${p ? `<div class="row" style="gap:6px;margin:10px 0">${p.why.map(w => `<span class="chip ${w.k === 'urg' ? 'bad' : w.k === 'clima' ? 'warn' : w.k === 'eq' ? 'pause' : 'info'}">${esc(w.t)}</span>`).join('')}</div>` : ''}
      ${projectsOf(e).map(pr => `<div class="item"><div class="ico">${ICON.eps}</div><div><b>${esc(pr.nombre)}</b><div class="mut sm">${esc(COMP[pr.componente] || pr.componente)} · ${esc(pr.localidad)}${pr.poblacion ? ' · ' + pr.poblacion.toLocaleString('es-PE') + ' beneficiarios' : ''}</div></div><span class="num sm">${soles(e.propuestas?.[pr.cod_proyecto])}</span></div>`).join('')}
      ${e.motivo ? `<p style="margin:10px 0 0"><b>Motivo:</b> ${esc(e.motivo)}</p>` : ''}${e.nota_real ? `<p class="sm mut">${esc(e.nota_real)}</p>` : ''}
      ${e.analista ? `<p class="sm" style="margin:10px 0 0"><b>Analista EPS:</b> ${esc(e.analista.nombre)} · ${esc(e.analista.cargo)} · ${esc(e.analista.correo)}</p>` : ''}</div></div>`;
    bindActions(e);
  }
  if (st.tab === 'linea') c.innerHTML = `<div class="card">${timelineHTML(e, m)}</div>`;
  if (st.tab === 'docs') docsTab(e, c);
  if (st.tab === 'proyectos') projTab(e, c);
  if (st.tab === 'informe') informeTab(e, c);
  if (st.tab === 'tarifa') tarifaPanel(c, e, e.cod_eps);
}
function actionButtons(e) {
  if (e.estado !== 'en_tramite') return `<p class="sm">Documento final: <b>${esc(e.doc_final || '—')}</b></p>`;
  const h = curHito(e);
  if (h && !h.cuenta) return '<span class="chip pause">El plazo está en pausa hasta que la EPS responda</span>';
  if (h && h.hito === 'asignacion') return `<button class="btn pri" data-act="asignar">Asignarme el expediente</button>`;
  if (h && ['verificacion_tupa', 'evaluacion'].includes(h.hito)) return `<div class="row"><button class="btn pri" data-act="ia">Revisar documentos con IA</button><button class="btn" data-act="informe">Pasar a informe</button></div>`;
  return `<button class="btn pri" data-act="informe">Ir a informe y decisión</button>`;
}
function bindActions(e) {
  $$('[data-act]').forEach(b => b.onclick = async () => {
    const a = b.dataset.act, x = clone(e);
    if (a === 'asignar') { const h = x.hitos.find(h => h.hito === 'asignacion' && !h.fin); if (h) h.fin = TODAY; x.hitos.push({hito: 'verificacion_tupa', desc: 'Equipo SRT verifica los requisitos', resp: 'Equipo SRT', ini: TODAY, fin: null, cuenta: true, doc: null}); await saveExp(x); toast('Expediente asignado a ti'); st.tab = 'docs'; render(); }
    if (a === 'ia') { st.tab = 'docs'; render(); }
    if (a === 'informe') { st.tab = 'informe'; render(); }
  });
}

/* documentos + revisión IA + oficio */
function docsTab(e, c) {
  const req = CHK[e.tipo] || [], rv = e.revision;
  const docsBy = k => e.docs.filter(d => d.req === k);
  c.innerHTML = `<div class="grid2"><div class="card"><h3>Requisitos del procedimiento</h3><p class="mut sm">Checklist referencial construido a partir del art. ${e.tipo === 'uso_excepcional_fondo' ? '89' : '93'} del RGT y de los oficios reales de la SRT. Validar con el RGT vigente.</p>
    ${req.map(k => { const it = rv?.items?.find(i => i.req === k); const ds = docsBy(k); const stt = it?.estado || (ds.length ? 'presentado' : 'falta');
      const cls = stt === 'completo' ? 'ok' : stt === 'falta' ? 'bad' : stt === 'observado' ? 'warn' : '';
      return `<div class="item"><div class="ico ${cls}">${stt === 'completo' ? ICON.check : stt === 'falta' ? ICON.x : stt === 'observado' ? ICON.alert : ICON.file}</div><div><b>${esc(REQ[k][0])}</b><div class="sm">${ds.length ? ds.map(d => esc(d.nombre)).join('<br>') : '<span style="color:var(--sun)">No presentado</span>'}</div>${it?.comentario ? `<div class="sm mut" style="margin-top:4px">${esc(it.comentario)}</div>` : ''}</div><span class="chip ${cls}">${esc(stt)}</span></div>`; }).join('')}</div>
  <div class="ai"><h3>${ICON.spark.replace('<svg', '<svg width="18" height="18"')} Revisión con IA</h3><p class="sm mut">La IA lee los documentos y marca qué está completo, qué falta y qué tiene observaciones. Tú confirmas antes de enviar cualquier oficio.</p>
    <div id="rvo" class="out" style="margin:10px 0">${rv ? esc(rv.resumen) + `\n\nRevisado el ${fd(rv.fecha)} ${rv.modo === 'ia' ? 'con IA' : 'con reglas (modo demo)'}.` : 'Aún no se ha revisado.'}</div>
    <div class="row"><button class="btn pri" id="rvb">${rv ? 'Volver a revisar' : 'Revisar con IA'}</button>${e.estado === 'en_tramite' ? `<button class="btn" id="ofb">Redactar oficio a la EPS</button>` : ''}</div></div></div>
  <div class="card" style="margin-top:16px"><h3>Documentos del expediente</h3>${e.docs.map(d => `<details class="item" style="display:block"><summary style="cursor:pointer;display:flex;gap:10px;align-items:center"><span class="ico">${ICON.file}</span><span style="flex:1"><b>${esc(d.nombre)}</b><br><span class="mut sm">${esc(d.req ? REQ[d.req]?.[0] : 'Documento de la Sunass')} · ${d.origen === 'EP' ? 'EPS' : 'Sunass'} · ${fd(d.fecha)}</span></span></summary><div class="out sm" style="padding:10px 0 0 44px">${esc(d.texto ? d.texto.slice(0, 1500) : d.resumen || 'Sin texto extraído.')}</div></details>`).join('')}</div>`;
  $('#rvb').onclick = () => revisar(e);
  const ob = $('#ofb'); if (ob) ob.onclick = () => oficio(e);
}
async function revisar(e) {
  const b = $('#rvb'), o = $('#rvo'); b.disabled = true; b.innerHTML = '<span class="spin"></span> Revisando…';
  const req = CHK[e.tipo]; let res = null, modo = 'reglas';
  if (AI) {
    const prompt = `Eres asistente de una especialista de la Subdirección de Regulación Tarifaria de la Sunass (Perú). Revisa si la solicitud de "${TIPO[e.tipo]}" (${e.base}) cumple cada requisito, usando SOLO los documentos listados. No inventes contenido.
Requisitos:
${req.map(k => `- ${k}: ${REQ[k][0]} — ${REQ[k][1]}`).join('\n')}
Datos del expediente: ${JSON.stringify({eps: EPS[e.cod_eps]?.nombre_eps, monto_solicitado: e.monto_solicitado, motivo: e.motivo, causal: e.causal, proyectos: projectsOf(e).map(p => ({nombre: p.nombre, monto_vigente: p.monto_vigente, propuesto: e.propuestas?.[p.cod_proyecto]}))})}
Documentos (requisito declarado por la EPS, nombre y contenido):
${e.docs.filter(d => d.origen === 'EP').map(d => `### [${d.req}] ${d.nombre}\n${(d.texto || d.resumen || '(sin texto)').slice(0, 2500)}`).join('\n\n')}
Responde SOLO con JSON: {"items":[{"req":"<clave>","estado":"completo|observado|falta","comentario":"<máx 25 palabras, en español, concreto>"}],"resumen":"<2 o 3 frases para la especialista: qué falta y qué pedir a la EPS>"}. Incluye todas las claves: ${req.join(', ')}.`;
    try { o.textContent = 'La IA está leyendo los documentos…'; res = parseJSON(await ask(prompt)); modo = 'ia'; } catch (err) { console.warn(err); res = null; }
  }
  if (!res) {
    res = {items: req.map(k => { const ds = e.docs.filter(d => d.req === k); const txt = ds.map(d => d.texto || d.resumen || '').join(' ');
      return ds.length ? (/sin |no adjunta|no cuantifica/i.test(txt) ? {req: k, estado: 'observado', comentario: 'Presentado, pero el contenido está incompleto: ' + txt.slice(0, 90)} : {req: k, estado: 'completo', comentario: 'Documento presentado.'}) : {req: k, estado: 'falta', comentario: 'No se adjuntó este requisito.'}; })};
    const f = res.items.filter(i => i.estado !== 'completo');
    res.resumen = f.length ? `Faltan u observados ${f.length} de ${req.length} requisitos: ${f.map(i => REQ[i.req][0]).join('; ')}. Se sugiere enviar oficio de subsanación.` : 'Todos los requisitos están presentados. Se puede pasar a la evaluación técnica.';
  }
  const x = clone(getExp(e.id)); x.revision = {...res, fecha: TODAY, modo};
  await saveExp(x); toast(modo === 'ia' ? 'Revisión con IA lista' : 'Revisión lista (modo demo, sin IA en vivo)'); tab(getExp(e.id));
}
function oficio(e) {
  const rv = e.revision, pend = rv ? rv.items.filter(i => i.estado !== 'completo' && REQ[i.req]) : CHK[e.tipo].filter(k => !e.docs.some(d => d.req === k)).map(k => ({req: k, estado: 'falta', comentario: 'No presentado'}));
  const num = 'OF-' + TODAY.slice(0, 4) + '-' + String(300 + all().reduce((a, x) => a + x.obs.length, 0)).padStart(4, '0') + '-SUNASS-DRE-SRT';
  const ep = EPS[e.cod_eps] || {};
  const base = `Señores ${ep.nombre_eps}:\n\nEn relación con su solicitud ${e.oficio_eps || ''} (expediente ${e.id}), en el marco del ${e.base} del Reglamento General de Tarifas, se requiere que remitan lo siguiente:\n\n${pend.map((i, k) => `${k + 1}. ${REQ[i.req][0]}: ${i.comentario}`).join('\n')}\n\nMientras no se reciba la información, el plazo de evaluación queda suspendido.`;
  modal(`<h2>Oficio a la EPS</h2><p class="mut sm">Borrador generado a partir de la revisión. Edítalo antes de enviar.</p>
  <div class="grid2" style="margin:12px 0"><div><label for="otp">Tipo</label><select id="otp"><option value="subsanacion">Subsanación de requisitos (hasta 2 días hábiles)</option><option value="informacion">Información adicional (hasta 10 días hábiles)</option></select></div><div><label for="opl">Plazo (días hábiles)</label><input id="opl" type="number" min="1" max="10" value="2"></div></div>
  <label>Puntos observados</label><div style="display:grid;gap:6px;margin-bottom:12px">${CHK[e.tipo].map(k => `<label style="font-weight:400;color:var(--ink);display:flex;gap:8px;align-items:center;margin:0"><input type="checkbox" data-it="${k}" style="width:auto" ${pend.some(i => i.req === k) ? 'checked' : ''}>${esc(REQ[k][0])}</label>`).join('')}</div>
  <label for="otx">Texto del oficio</label><textarea id="otx" style="min-height:220px">${esc(base)}</textarea>
  <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-close>Cancelar</button><button class="btn sun" id="osend">Firmar y notificar a la EPS</button></div>`);
  $('#otp').onchange = () => { $('#opl').value = $('#otp').value === 'subsanacion' ? 2 : 10; };
  $('#osend').onclick = async () => {
    const items = $$('[data-it]').filter(x => x.checked).map(x => x.dataset.it); if (!items.length) { toast('Marca al menos un punto'); return; }
    const x = clone(getExp(e.id)), tp = $('#otp').value, pl = Math.max(1, Math.min(10, +$('#opl').value || 2));
    const cur = x.hitos.find(h => !h.fin); if (cur) cur.fin = TODAY;
    x.hitos.push({hito: tp === 'subsanacion' ? 'oficio_subsanacion' : 'oficio_informacion', desc: 'SRT firma y notifica el oficio ' + num, resp: 'SRT', ini: TODAY, fin: TODAY, cuenta: true, doc: num});
    x.hitos.push({hito: tp === 'subsanacion' ? 'subsanacion_ep' : 'informacion_ep', desc: tp === 'subsanacion' ? 'EPS subsana las observaciones' : 'EPS remite la información adicional', resp: 'EP', ini: TODAY, fin: null, cuenta: false, doc: null});
    x.obs.push({id: num, tipo: tp, fecha: TODAY, items, texto: $('#otx').value, plazo_dh: pl, vence: addBD(TODAY, pl), estado: 'pendiente'});
    x.docs.push({id: x.id + '-D' + (x.docs.length + 1), req: null, nombre: num, origen: 'Sunass', fecha: TODAY, resumen: $('#otx').value});
    await saveExp(x); layer.innerHTML = ''; toast('Oficio notificado. El plazo queda en pausa.'); render();
  };
}

/* análisis de proyectos / fondo */
function projTab(e, c) {
  const an = e.analisis || {};
  if (e.tipo === 'uso_excepcional_fondo') {
    const f = FONDO[e.cod_eps]; const pct = f && f.saldo ? e.monto_solicitado / f.saldo * 100 : null;
    c.innerHTML = `<div class="pcard"><h3>${esc(e.motivo || 'Uso excepcional del fondo')}</h3>
      <div class="cmp"><div><span>Monto solicitado</span><b>${soles(e.monto_solicitado)}</b></div><div><span>Saldo del fondo ${f ? '(' + esc(f.anio_mes) + ')' : ''}</span><b>${f ? soles(f.saldo) : '—'}</b></div><div><span>% del saldo</span><b>${pct == null ? '—' : nf(pct) + ' %'}</b></div><div><span>Fondo de origen</span><b style="font-size:14px">${esc(e.fondo_origen || 'Fondo de inversiones')}</b></div></div>
      ${pct != null && pct > 50 ? '<div class="note warn">El uso solicitado supera la mitad del saldo disponible. Revisar el efecto en las inversiones programadas.</div>' : ''}
      <p class="sm"><b>Devolución propuesta:</b> ${esc(e.devolucion || 'No indicada')}</p>
      ${evalBox(e, '_fondo', an._fondo)}</div>`;
  } else {
    const ps = projectsOf(e);
    c.innerHTML = ps.length ? ps.map(p => { const prop = e.propuestas?.[p.cod_proyecto]; const dif = p.monto_vigente ? (prop - p.monto_vigente) / p.monto_vigente * 100 : null; const meta = p.meta && METAS[p.cod_eps]?.[p.meta]; const d = DIST[p.ubigeo];
      return `<div class="pcard" style="margin-bottom:14px"><div class="row" style="justify-content:space-between"><div><h3>${esc(p.nombre)}</h3><div class="mut sm">${esc(p.cod_proyecto)} · CUI ${esc(p.cui || 'sin CUI')} · ${esc(COMP[p.componente] || p.componente)} · ${esc(p.localidad)} (${esc(p.ubigeo || '')})</div></div><div class="row" style="gap:6px">${POB[p.ubigeo] != null ? `<span class="chip pause">pobreza ${nf(POB[p.ubigeo])} % (INEI 2018)</span>` : ''}${DEP[String(p.ubigeo).slice(0, 2)]?.anemia != null ? `<span class="chip pause">anemia infantil ${nf(DEP[String(p.ubigeo).slice(0, 2)].anemia)} % en ${esc(DEP[String(p.ubigeo).slice(0, 2)].dep)}</span>` : ''}${d?.fen ? '<span class="chip warn">distrito en emergencia por El Niño</span>' : ''}</div></div>
      <div class="cmp"><div><span>Monto vigente</span><b>${soles(p.monto_vigente)}</b></div><div><span>Monto propuesto</span><b>${soles(prop)}</b></div><div><span>Variación</span><b style="color:${dif > 20 ? 'var(--sun)' : 'inherit'}">${dif == null ? '—' : (dif > 0 ? '+' : '') + nf(dif) + ' %'}</b></div><div><span>Población beneficiaria</span><b>${p.poblacion ? p.poblacion.toLocaleString('es-PE') : '—'}</b></div></div>
      <div class="cmp"><div><span>Avance físico</span><b>${p.ejec ? nf(p.ejec.avance_fisico) + ' %' : '—'}</b></div><div><span>Ejecutado</span><b>${p.ejec ? soles(p.ejec.ejec_acum) : '—'}</b></div><div><span>Meta asociada</span><b style="font-size:14px">${meta ? esc(meta.nombre) : esc(p.meta || 'sin meta')}</b></div><div><span>Condiciona tarifa</span><b>${meta ? (meta.condiciona ? 'Sí' : 'No') : '—'}</b></div></div>
      ${p.nota ? `<p class="sm mut" style="margin:0">${esc(p.nota)}</p>` : ''}
      ${evalBox(e, p.cod_proyecto, an[p.cod_proyecto])}</div>`; }).join('') : '<div class="card mut">Este expediente no tiene proyectos vinculados.</div>';
  }
  $$('[data-sug]').forEach(b => b.onclick = () => sugerir(e, b.dataset.sug));
  $$('[data-sav]').forEach(b => b.onclick = async () => { const k = b.dataset.sav; const x = clone(getExp(e.id)); x.analisis = x.analisis || {}; x.analisis[k] = {...(x.analisis[k] || {}), dictamen: $(`[data-dic="${k}"]`).value, nota: $(`[data-not="${k}"]`).value}; await saveExp(x); toast('Evaluación guardada'); });
}
function evalBox(e, k, a = {}) {
  const ro = e.estado !== 'en_tramite' && e.origen_datos !== 'demo';
  return `<div style="display:grid;gap:10px;border-top:1px solid var(--line);padding-top:12px"><div class="grid2"><div><label>Dictamen de la especialista</label><select data-dic="${esc(k)}" ${ro ? 'disabled' : ''}>${['Por evaluar', 'Procede', 'Procede parcialmente', 'No procede'].map(o => `<option ${a.dictamen === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div><div style="display:flex;align-items:flex-end;gap:8px"><button class="btn" data-sug="${esc(k)}">${ICON.spark.replace('<svg', '<svg width="16" height="16"')} Sugerencia IA</button>${ro ? '' : `<button class="btn pri" data-sav="${esc(k)}">Guardar</button>`}</div></div>
  <div><label>Sustento</label><textarea data-not="${esc(k)}" ${ro ? 'disabled' : ''} placeholder="Escribe tu análisis o usa la sugerencia de la IA">${esc(a.nota || '')}</textarea></div></div>`;
}
async function sugerir(e, k) {
  const ta = $(`[data-not="${k}"]`), btn = $(`[data-sug="${k}"]`); btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Analizando…';
  const ctx = expContext(e); let txt = '';
  if (AI) {
    try { txt = await ask(`Eres analista de la Subdirección de Regulación Tarifaria de la Sunass. Redacta en español un análisis breve (máx. 110 palabras) del ${k === '_fondo' ? 'uso excepcional del fondo' : 'proyecto ' + k} de este expediente: pertinencia, variación de monto, población, avance de ejecución, efecto en metas y qué información falta. Usa solo estos datos, no inventes cifras, y termina con una recomendación preliminar (procede / procede parcialmente / no procede / falta información), aclarando que la decisión es de la especialista.\n${JSON.stringify(ctx)}`, {onText: ({text}) => { ta.value = text; }}); } catch (err) { txt = ''; }
  }
  if (!txt) { const p = PROJ[k]; const prop = e.propuestas?.[k];
    txt = k === '_fondo' ? `Uso excepcional por ${e.motivo || 'caso fortuito'} por ${soles(e.monto_solicitado)}. Verificar que el evento califique como caso fortuito o fuerza mayor (art. 89 RGT), que el plan de contingencia sustente cada partida y que la propuesta de devolución sea viable. Recomendación preliminar: falta información hasta revisar el flujo de caja.`
    : `El proyecto ${p.nombre} pasa de ${soles(p.monto_vigente)} a ${soles(prop)} (${p.monto_vigente ? nf((prop - p.monto_vigente) / p.monto_vigente * 100) + ' %' : 'sin monto vigente'}). Beneficia a ${p.poblacion ? p.poblacion.toLocaleString('es-PE') : 'una población no indicada'} personas en ${p.localidad} y tiene ${p.ejec ? nf(p.ejec.avance_fisico) + ' % de avance físico' : 'avance sin reportar'}. Verificar la estructura de costos y el efecto en la meta ${p.meta || 'asociada'}. Recomendación preliminar: procede parcialmente si se acredita el mayor costo.`; }
  ta.value = txt.trim() + (AI ? '' : '\n\n(Sugerencia en modo demo, sin IA en vivo.)'); btn.disabled = false; btn.innerHTML = ICON.spark.replace('<svg', '<svg width="16" height="16"') + ' Sugerencia IA';
}

/* informe + flujo de decisión */
const FLOW = {cambio_programa_inversiones: ['informe', 'firma_informe', 'memo_gg', 'elevacion_cd', 'resolucion_cd'], uso_excepcional_fondo: ['informe', 'visado_informe', 'firma_informe_dre', 'firma_informe_oaj', 'memo_gg', 'elevacion_cd', 'resolucion_cd']};
const FLOW_R = {informe: 'Equipo SRT', firma_informe: 'SRT', visado_informe: 'SRT', firma_informe_dre: 'DRE', firma_informe_oaj: 'OAJ', memo_gg: 'DRE', elevacion_cd: 'GG', resolucion_cd: 'CD'};
function informeTab(e, c) {
  const flow = FLOW[e.tipo], done = new Set(e.hitos.filter(h => h.fin).map(h => h.hito));
  const nextStep = flow.find(s => !done.has(s));
  const inf = e.informe || {};
  c.innerHTML = `<div class="grid2"><div class="ai"><h3>${ICON.spark.replace('<svg', '<svg width="18" height="18"')} Borrador del informe</h3><p class="sm mut">La IA arma el informe y el proyecto de resolución con el análisis de los proyectos y tus dictámenes. Tú lo editas y apruebas.</p>
    <textarea id="inf" style="min-height:340px;margin:10px 0">${esc(inf.texto || '')}</textarea>
    <div class="row"><button class="btn pri" id="ing">${inf.texto ? 'Regenerar' : 'Generar borrador'}</button><button class="btn" id="ins">Guardar</button><button class="btn" id="inc">Copiar</button></div></div>
  <div class="card"><h3>Ruta de decisión</h3><p class="mut sm">Cada firma queda registrada como hito con su fecha.</p>
    <div style="margin-top:10px">${flow.map(s => { const h = e.hitos.filter(h => h.hito === s && h.fin).at(-1); return `<div class="item"><div class="ico ${h ? 'ok' : ''}">${h ? ICON.check : ICON.file}</div><div><b>${esc(HITO_LBL[s])}</b><div class="mut sm">${esc(RESP[FLOW_R[s]] || FLOW_R[s])}${h ? ' · ' + fd(h.fin) + (h.doc ? ' · ' + esc(h.doc) : '') : ''}</div></div><span></span></div>`; }).join('')}</div>
    ${e.estado === 'en_tramite' && nextStep ? (nextStep === 'resolucion_cd' ? `<div class="note" style="margin-top:12px"><b>Decisión del Consejo Directivo</b> (simulada para la demo)<div class="row" style="margin-top:10px"><button class="btn pri" data-cd="aprobado">Aprueba</button><button class="btn" data-cd="aprobado_parcial">Aprueba parcialmente</button><button class="btn" data-cd="denegado">Deniega</button></div></div>` : `<button class="btn pri" id="adv" style="margin-top:12px">Registrar: ${esc(HITO_LBL[nextStep])}</button>`) : ''}
    ${e.estado !== 'en_tramite' ? `<div class="note" style="margin-top:12px">Resultado: <b>${esc((e.resultado || '').replace(/_/g, ' '))}</b> · ${esc(e.doc_final || '')} · ${soles(e.monto_aprobado)}</div>` : ''}</div></div>`;
  $('#ing').onclick = () => generarInforme(e);
  $('#ins').onclick = async () => { const x = clone(getExp(e.id)); x.informe = {texto: $('#inf').value, fecha: TODAY}; await saveExp(x); toast('Informe guardado'); };
  $('#inc').onclick = async () => { try { await navigator.clipboard.writeText($('#inf').value); toast('Copiado'); } catch (err) { toast('No se pudo copiar'); } };
  const adv = $('#adv'); if (adv) adv.onclick = async () => {
    if (nextStep === 'informe' && !$('#inf').value.trim()) { toast('Primero genera o escribe el informe'); return; }
    const x = clone(getExp(e.id)); if (nextStep === 'informe') x.informe = {texto: $('#inf').value, fecha: TODAY};
    x.hitos.filter(h => !h.fin && h.cuenta).forEach(h => h.fin = TODAY);
    const yr = TODAY.slice(0, 4), docN = nextStep === 'informe' ? 'Informe N.° ' + String(40 + all().length).padStart(5, '0') + '-' + yr + '-SUNASS-DRE-SRT' : nextStep === 'memo_gg' ? 'Memorando N.° ' + String(330 + all().length).padStart(5, '0') + '-' + yr + '-SUNASS-DRE' : null;
    x.hitos.push({hito: nextStep, desc: HITO_LBL[nextStep], resp: FLOW_R[nextStep], ini: TODAY, fin: TODAY, cuenta: true, doc: docN});
    await saveExp(x); toast('Registrado: ' + HITO_LBL[nextStep]); render();
  };
  $$('[data-cd]').forEach(b => b.onclick = async () => {
    const x = clone(getExp(e.id)), r = b.dataset.cd; x.hitos.filter(h => !h.fin && h.cuenta).forEach(h => h.fin = TODAY);
    const rcd = 'RCD N.° ' + String(40 + all().length).padStart(5, '0') + '-' + TODAY.slice(0, 4) + '-SUNASS-CD';
    x.hitos.push({hito: 'resolucion_cd', desc: 'Consejo Directivo emite la resolución (' + r.replace('_', ' ') + ')', resp: 'CD', ini: TODAY, fin: TODAY, cuenta: true, doc: rcd});
    x.estado = 'concluido'; x.resultado = r; x.fecha_conclusion = TODAY; x.doc_final = rcd; x.monto_aprobado = r === 'denegado' ? 0 : r === 'aprobado' ? x.monto_solicitado : Math.round(x.monto_solicitado * 0.7);
    x.obs.push({id: rcd, tipo: 'resolucion', fecha: TODAY, items: [], texto: 'Se notifica la ' + rcd + ': ' + r.replace('_', ' ') + '. Monto autorizado: ' + soles(x.monto_aprobado) + '.', plazo_dh: 0, vence: TODAY, estado: 'informativa'});
    await saveExp(x); toast('Expediente concluido y notificado a la EPS'); render();
  });
}
async function generarInforme(e) {
  const b = $('#ing'), ta = $('#inf'); b.disabled = true; b.innerHTML = '<span class="spin"></span> Redactando…';
  const ctx = {...expContext(e), analisis_especialista: e.analisis || {}, revision_documentos: e.revision?.items, incremento_tarifario_autorizado: e.tarifa ? {agua_pct: e.tarifa.agua, alcantarillado_pct: e.tarifa.alc, incluye_ipm: e.tarifa.ipm, anio_regulatorio: e.tarifa.anio, condicionado_a_metas: e.tarifa.cond} : null};
  let txt = '';
  if (AI) { try { txt = await ask(`Redacta en español el borrador de un INFORME de la Subdirección de Regulación Tarifaria de la Sunass sobre esta solicitud, con estas secciones en mayúsculas: I. OBJETO, II. ANTECEDENTES (con fechas y documentos de los hitos), III. ANÁLISIS (requisitos, cada proyecto o el uso del fondo, montos, población, metas), IV. CONCLUSIONES, V. RECOMENDACIÓN (proyecto de resolución para el Consejo Directivo). Máximo 450 palabras, tono técnico. Usa solo los datos dados; donde falte información escribe [por completar]. Si los datos son simulados, dilo en una línea al inicio.\n${JSON.stringify(ctx)}`, {tier: 'complex', onText: ({text}) => { ta.value = text; }}); } catch (err) { txt = ''; } }
  if (!txt) { const ep = EPS[e.cod_eps] || {}; const ps = projectsOf(e);
    txt = `${e.origen_datos !== 'real' ? '(Datos simulados de la muestra de la hackathon)\n\n' : ''}I. OBJETO\nEvaluar la solicitud de ${TIPO[e.tipo].toLowerCase()} presentada por ${ep.nombre_eps}, en el marco del ${e.base} del Reglamento General de Tarifas.\n\nII. ANTECEDENTES\n${e.hitos.map(h => `- ${fd(h.fin || h.ini)}: ${h.desc}${h.doc ? ' (' + h.doc + ')' : ''}.`).join('\n')}\n\nIII. ANÁLISIS\n${e.tipo === 'uso_excepcional_fondo' ? `Se solicita ${soles(e.monto_solicitado)} por ${e.motivo}. ${e.analisis?._fondo?.nota || '[por completar]'}` : ps.map(p => `- ${p.nombre}: de ${soles(p.monto_vigente)} a ${soles(e.propuestas?.[p.cod_proyecto])}. Dictamen: ${e.analisis?.[p.cod_proyecto]?.dictamen || 'por evaluar'}. ${e.analisis?.[p.cod_proyecto]?.nota || ''}`).join('\n')}${e.tarifa ? `\n- Incremento tarifario propuesto: agua +${e.tarifa.agua} %, alcantarillado +${e.tarifa.alc} %, año regulatorio ${e.tarifa.anio}${e.tarifa.cond ? ', condicionado al cumplimiento de metas' : ''}.` : ''}\n\nIV. CONCLUSIONES\n[por completar]\n\nV. RECOMENDACIÓN\nElevar al Consejo Directivo el proyecto de resolución que se pronuncia sobre la solicitud.\n\n(Borrador en modo demo, sin IA en vivo.)`; }
  ta.value = txt.trim(); b.disabled = false; b.textContent = 'Regenerar';
}

/* simulador tarifario (estructura de referencia: SEDAPAL 2022-2027) */
const FIN = S.fin || {}, IPM = S.ipm || {var12: 0};
const TAR = {fuente: 'Estudio tarifario de SEDAPAL S.A. 2022-2027, Cuadro N.° 111 (estructura para todos los distritos)', cargo: 5.608, igv: 0.18, cats: [
  {k: 'social', n: 'Social', r: [[0, null, 1.372, 0.643]]},
  {k: 'dnb', n: 'Doméstico no beneficiario', r: [[0, 20, 1.667, 1.04], [20, 50, 2.367, 1.456], [50, null, 6.048, 2.882]]},
  {k: 'db', n: 'Doméstico beneficiario', r: [[0, 10, 1.372, 0.643], [10, 20, 1.531, 0.747], [20, 50, 1.616, 1.007], [50, null, 5.861, 2.793]]},
  {k: 'com', n: 'Comercial y otros', r: [[0, 1000, 6.048, 2.882], [1000, null, 6.488, 3.091]]},
  {k: 'ind', n: 'Industrial', r: [[0, null, 6.488, 3.091]]},
  {k: 'est', n: 'Estatal', r: [[0, null, 3.976, 1.835]]}]};
const GASTO = [[10, 1355], [20, 1779], [30, 2124], [40, 2483], [50, 2868], [60, 3306], [70, 3877], [80, 4727], [90, 6073]];
const PERFIL = [['social', 10], ['db', 10], ['db', 20], ['dnb', 15], ['dnb', 20], ['dnb', 25], ['com', 30]];
function recibo(cat, m3, ia = 0, ial = 0, ph = 0) { const c = TAR.cats.find(x => x.k === cat); let s = 0; c.r.forEach(([a, b, ag, al]) => { const v = Math.max(0, Math.min(m3, b ?? Infinity) - a); s += v * (ag * (1 + ia) + al * (1 + ial)); }); return (s + TAR.cargo) * (1 + ph) * (1 + TAR.igv); }
function tarifaPanel(c, e, codEps) {
  const ep = EPS[codEps] || {}, fin = FIN[codEps];
  const ps = e ? projectsOf(e) : [];
  const sube = ps.reduce((a, p) => a + Math.max(0, (e.propuestas?.[p.cod_proyecto] || 0) - (p.monto_vigente || 0)), 0);
  const baja = ps.reduce((a, p) => a + Math.max(0, (p.monto_vigente || 0) - (e.propuestas?.[p.cod_proyecto] || 0)), 0);
  const neto = Math.max(0, sube - baja);
  const pIni = +ep.periodo_regulatorio_inicio || +TODAY.slice(0, 4), pFin = +ep.periodo_regulatorio_fin || pIni + 4;
  const recauda = fin ? fin.facturacion * (fin.cobranza ? fin.cobranza / 100 : 1) : 0;
  const aniosDesde = a => Math.max(1, pFin - Math.max(pIni + a - 1, +TODAY.slice(0, 4) + 1) + 1);
  const sugerir = a => fin && neto ? Math.min(15, Math.ceil(neto / aniosDesde(a) / recauda * 1000) / 10) : 0;
  const d = e?.tarifa || {agua: sugerir(2), alc: sugerir(2), ipm: false, anio: 2, cond: true};
  c.innerHTML = `<div class="grid2"><div class="card"><h3>Incremento a evaluar</h3><p class="mut sm">Estructura de referencia: ${esc(TAR.fuente)}. Las EPS de la muestra no traen su estructura tarifaria; se usa esta como plantilla.</p>
    <div style="display:grid;gap:14px;margin-top:10px">
    <div><label for="tia">Agua potable: <b id="tiav"></b></label><input id="tia" type="range" min="0" max="15" step="0.1" value="${d.agua}"></div>
    <div><label for="til">Alcantarillado: <b id="tilv"></b></label><input id="til" type="range" min="0" max="15" step="0.1" value="${d.alc}"></div>
    <label style="display:flex;gap:8px;align-items:center;font-weight:500;color:var(--ink)"><input type="checkbox" id="tip" style="width:auto" ${d.ipm ? 'checked' : ''}> Sumar reajuste por IPM (${nf(IPM.var12)} % en 12 meses a ${esc(IPM.mes || '')}, INEI)</label>
    <div class="grid2"><div><label for="tan">Año regulatorio de aplicación</label><select id="tan">${[1, 2, 3, 4, 5].map(a => `<option ${+d.anio === a ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
    <label style="display:flex;gap:8px;align-items:center;font-weight:500;color:var(--ink);margin-top:22px"><input type="checkbox" id="tco" style="width:auto" ${d.cond ? 'checked' : ''}> Condicionado al cumplimiento de metas (ICG)</label></div>
    <div id="tneed"></div>
    ${e && e.estado === 'en_tramite' ? `<button class="btn pri" id="tsv" type="button">Registrar incremento autorizado en el expediente</button>` : e?.tarifa ? `<p class="sm">Incremento registrado el ${fd(e.tarifa.fecha)}.</p>` : ''}</div></div>
    <div class="card"><h3>Efecto en el recibo mensual</h3><div id="tres"></div></div></div>
    <div class="grid2" style="margin-top:16px"><div class="card"><h3>Capacidad de pago</h3><div style="max-width:220px;margin:8px 0"><label for="tm3">Consumo del hogar</label><select id="tm3">${[10, 15, 20, 25].map(m => `<option value="${m}" ${m === 15 ? 'selected' : ''}>${m} m³ al mes</option>`).join('')}</select></div><p class="mut sm">Recibo de un hogar doméstico no beneficiario frente a su gasto mensual (ENAHO 2019, Lima y Callao, Cuadro 114 del estudio). Referencia: menos del 5 % del gasto, recomendación de la OMS citada en el estudio.</p><div id="tcap"></div></div>
    <div class="card"><h3>Lo que recauda la EPS</h3><div id="ting"></div></div></div>
    <details class="card" style="margin-top:16px"><summary style="cursor:pointer;font-weight:600">Cómo se calcula</summary><ul class="sm" style="margin:10px 0 0;padding-left:18px;line-height:1.7">
    <li>Recibo = suma por rangos de consumo de (m³ del rango × tarifa de agua y de alcantarillado del rango) + cargo fijo, más 18 % de IGV. Con la estructura de SEDAPAL vigente al 15.12.2021 este cálculo reproduce los recibos del Cuadro 113 del estudio (S/ 72,9 por 20 m³ y S/ 96,2 por 25 m³ para doméstico no beneficiario).</li>
    <li>Los incrementos se aplican a las tarifas por m³. El reajuste por IPM se aplica a todo el recibo, incluido el cargo fijo, porque solo actualiza precios por inflación.</li>
    <li>Necesidad de financiamiento = aumento neto del programa de inversiones (montos que suben menos montos que bajan). Si el cambio se compensa dentro del programa, no hay necesidad.</li>
    <li>Ingreso adicional = facturación anual × eficiencia de cobranza × incremento promedio de agua y alcantarillado. El reajuste por IPM no se cuenta como ingreso para inversiones porque solo compensa la inflación.</li>
    <li>Años disponibles = desde el año regulatorio de aplicación hasta el fin del periodo regulatorio de la EPS.</li>
    <li>Capacidad de pago: gasto mensual de los hogares de Lima y Callao (ENAHO 2019, Cuadro 114). En regiones el gasto suele ser menor, así que el porcentaje real del recibo sería mayor que el mostrado.</li></ul></details>`;
  const draw = () => {
    const ia = +$('#tia').value / 100, il = +$('#til').value / 100, ph = $('#tip').checked ? IPM.var12 / 100 : 0, an = +$('#tan').value, yrs = aniosDesde(an), sg = sugerir(an);
    $('#tneed').innerHTML = !e ? '' : !sube && !baja ? '' : neto <= 0 ? `<div class="note">El cambio sube ${soles(sube)} y baja ${soles(baja)} en otros proyectos: el monto total del programa no aumenta, así que <b>no necesita incremento tarifario</b>.</div>`
      : `<div class="note">El cambio aumenta el programa en <b>${soles(neto)}</b> (sube ${soles(sube)}${baja ? ', baja ' + soles(baja) : ''}). Aplicando desde el año regulatorio ${an} (${yrs} año(s) hasta ${pFin}) y con lo que recauda la EPS (${soles(recauda)} al año), haría falta un incremento de <b>${nf(sg)} %</b>. <button type="button" class="btn sm" id="tsu" style="margin-left:6px">Usar sugerido</button></div>`;
    const su = $('#tsu'); if (su) su.onclick = () => { $('#tia').value = sg; $('#til').value = sg; draw(); };
    $('#tiav').textContent = '+' + nf(ia * 100) + ' %'; $('#tilv').textContent = '+' + nf(il * 100) + ' %';
    $('#tres').innerHTML = `<div class="scroll"><table><thead><tr><th>Usuario</th><th>m³</th><th style="text-align:right">Tarifa base</th><th style="text-align:right">Con incremento</th><th style="text-align:right">Diferencia</th></tr></thead><tbody>${PERFIL.map(([k, m]) => { const a = recibo(k, m), b = recibo(k, m, ia, il, ph); return `<tr><td>${esc(TAR.cats.find(x => x.k === k).n)}</td><td class="num">${m}</td><td class="num" style="text-align:right">S/ ${a.toFixed(2)}</td><td class="num" style="text-align:right"><b>S/ ${b.toFixed(2)}</b></td><td class="num" style="text-align:right;color:${b - a > 5 ? 'var(--sun)' : 'inherit'}">+S/ ${(b - a).toFixed(2)} (${nf((b / a - 1) * 100)} %)</td></tr>`; }).join('')}</tbody></table></div><p class="sm mut">Tarifa base: estructura aprobada para el primer año regulatorio (Cuadro 111). Incluye cargo fijo de S/ ${TAR.cargo} e IGV de 18 %. Tarifa escalonada por rangos de consumo.</p>`;
    const b20 = recibo('dnb', +$('#tm3').value, ia, il, ph);
    $('#tcap').innerHTML = GASTO.map(([p, g]) => { const pc = b20 / g * 100; return `<div class="hbar"><span>Percentil ${p} (S/ ${g.toLocaleString('es-PE')})</span><div class="t"><i style="width:${Math.min(100, pc / 8 * 100)}%;background:${pc > 5 ? 'var(--sun)' : pc > 3 ? '#f59e0b' : 'var(--ok)'}"></i></div><b class="num" style="text-align:right">${nf(pc)} %</b></div>`; }).join('') + (b20 / GASTO[0][1] * 100 > 5 ? '<div class="note bad" style="margin-top:8px">Los hogares de menor gasto superarían el 5 %: considerar aplicar el incremento solo a rangos altos o escalonarlo.</div>' : '<p class="sm" style="margin:8px 0 0">Todos los percentiles quedan por debajo del 5 %.</p>');
    const inc = (ia + il) / 2, extra = recauda * inc;
    let cov = '';
    if (e && neto > 0) { const need = neto / extra; cov = inc > 0 ? (need <= yrs ? `<div class="note" style="margin-top:12px">Con este incremento se reúnen ${soles(extra * yrs)} en ${yrs} año(s): <b>cubre</b> el aumento de ${soles(neto)} en ${nf(need)} años, dentro del periodo regulatorio.</div>` : `<div class="note bad" style="margin-top:12px">Con este incremento se reúnen ${soles(extra * yrs)} hasta ${pFin}: <b>no alcanza</b> para el aumento de ${soles(neto)} (harían falta ${nf(need)} años).</div>`) : '<div class="note warn" style="margin-top:12px">Sin incremento, el aumento del programa no tiene financiamiento tarifario.</div>'; }
    $('#ting').innerHTML = fin ? `<div class="cmp"><div><span>Facturación ${fin.anio}</span><b>${soles(fin.facturacion)}</b></div><div><span>Recaudación (cobranza ${nf(fin.cobranza)} %)</span><b>${soles(recauda)}</b></div><div><span>Ingreso adicional al año</span><b>${soles(extra)}</b></div><div><span>Relación de trabajo</span><b style="color:${fin.relacion_trabajo > 100 ? 'var(--sun)' : 'inherit'}">${nf(fin.relacion_trabajo)} %</b></div></div>${fin.relacion_trabajo > 100 ? '<p class="sm" style="color:var(--sun);margin:8px 0 0">La EPS gasta más de lo que factura en operar: un incremento podría ir primero a cubrir costos operativos.</p>' : ''}${cov}<p class="sm mut">Estados financieros de la EPS (DS06, simulado). El reajuste por IPM no se suma porque solo compensa la inflación.</p>` : '<p class="mut">No hay estados financieros de esta EPS en la muestra.</p>';
  };
  ['#tia', '#til', '#tip', '#tm3', '#tan'].forEach(s => { $(s).oninput = draw; $(s).onchange = draw; }); draw();
  const sv = $('#tsv'); if (sv) sv.onclick = async () => { const x = clone(getExp(e.id)); x.tarifa = {agua: +$('#tia').value, alc: +$('#til').value, ipm: $('#tip').checked, anio: +$('#tan').value, cond: $('#tco').checked, fecha: TODAY}; await saveExp(x); toast('Incremento registrado: se incluirá en el informe'); };
}
function srtTarifario() {
  const codes = Object.keys(FIN).sort(); st.tarEps = st.tarEps || codes[0];
  const body = `<div class="card" style="margin-bottom:16px"><div class="grid2"><div><label for="tep">EPS</label><select id="tep">${codes.map(c => `<option value="${esc(c)}" ${c === st.tarEps ? 'selected' : ''}>${esc(EPS[c]?.nombre_eps || c)}</option>`).join('')}</select></div><p class="sm mut" style="margin:0;align-self:end">Simula cuánto subiría el recibo de cada tipo de usuario y cuánto recaudaría la EPS antes de autorizar un incremento.</p></div></div><div id="tarc"></div>`;
  shell(srtNav(), 'Simulador tarifario', 'Decide cuánto incremento autorizar viendo su efecto en la población', body, searchBox());
  bindSearch(); $('#tep').onchange = ev => { st.tarEps = ev.target.value; tarifaPanel($('#tarc'), null, st.tarEps); }; tarifaPanel($('#tarc'), null, st.tarEps);
}

/* indicadores */
function srtIndicadores() {
  const ex = all(), tr = ex.filter(e => e.estado === 'en_tramite'), cc = ex.filter(e => e.estado !== 'en_tramite');
  const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : 0; };
  const per = {}; ex.forEach(e => metrics(e).porHito.forEach(h => { const st = STATIONS[stationOf(h.hito)]?.n || 'Otros'; const k = h.cuenta ? st : 'Pausa (EPS)'; per[k] = (per[k] || 0) + h.dias; }));
  const perA = Object.entries(per).sort((a, b) => b[1] - a[1]), mx = Math.max(1, ...perA.map(x => x[1]));
  const tarde = cc.filter(e => metrics(e).tarde).length;
  const byT = Object.keys(TIPO).map(t => ({t, d: med(cc.filter(e => e.tipo === t).map(e => metrics(e).sunass)), n: cc.filter(e => e.tipo === t).length}));
  const body = `<div class="kpis"><div class="kpi"><div class="v">${tr.length}</div><div class="l">en trámite</div></div><div class="kpi alert"><div class="v">${tr.filter(e => metrics(e).rest < 0).length}</div><div class="l">vencidos hoy</div></div><div class="kpi pz"><div class="v">${tr.filter(e => metrics(e).enPausa).length}</div><div class="l">en pausa</div></div><div class="kpi"><div class="v">${tarde}/${cc.length}</div><div class="l">concluidos fuera de plazo</div></div></div>
  <div class="grid2"><div class="card"><h3>Dónde se acumula el tiempo</h3><p class="mut sm">Días hábiles por etapa, todos los expedientes</p>${perA.map(([k, v]) => `<div class="hbar"><span>${esc(k)}</span><div class="t"><i style="width:${v / mx * 100}%;background:${k.startsWith('Pausa') ? 'var(--pause)' : 'var(--water)'}"></i></div><b class="num" style="text-align:right">${v}</b></div>`).join('')}</div>
  <div class="card"><h3>Duración mediana de los concluidos</h3><p class="mut sm">Días hábiles de la Sunass frente al plazo de 30</p>${byT.map(x => `<div class="hbar"><span>${TIPO_C[x.t]} (${x.n})</span><div class="t"><i style="width:${Math.min(100, x.d / 40 * 100)}%;background:${x.d > 30 ? 'var(--sun)' : 'var(--water)'}"></i></div><b class="num" style="text-align:right">${x.d}</b></div>`).join('')}
  <p class="sm mut" style="margin-top:12px">Incluye los 13 expedientes de cambio al PI y uso del fondo de la muestra simulada, los 2 casos reales y lo registrado en el sistema.</p></div></div>
  <div class="card" style="margin-top:16px"><h3>Próximos a vencer</h3>${tr.map(e => ({e, m: metrics(e)})).sort((a, b) => a.m.rest - b.m.rest).map(({e, m}) => `<div class="item click" data-exp="${esc(e.id)}" style="cursor:pointer"><div class="ico ${m.rest < 0 ? 'bad' : m.rest <= 5 ? 'warn' : ''}">${ICON.alert}</div><div><b>${esc(e.id)}</b><div class="mut sm">${esc(EPS[e.cod_eps]?.nombre_eps)} · ${esc(nextAction(e).t)}</div></div><span class="num">${m.rest < 0 ? `<span class="chip bad">hace ${-m.rest} d.h.</span>` : m.rest + ' d.h.'}</span></div>`).join('')}</div>`;
  shell(srtNav(), 'Indicadores', 'Tiempos y cuellos de botella de los expedientes', body, searchBox());
  bindSearch(); $$('[data-exp]').forEach(r => r.onclick = () => go('srt-exp-' + r.dataset.exp));
}

/* Sunassito: asistente flotante en todas las pantallas */
const bot = document.createElement('div'); bot.id = 'bot'; document.body.appendChild(bot);
function botExp() { const h = location.hash.slice(1); const id = h.startsWith('srt-exp-') ? h.slice(8) : h.startsWith('eps-exp-') ? h.slice(8) : null; const e = id && getExp(id); return e && (st.role === 'srt' || e.cod_eps === st.eps) ? e : null; }
function renderBot() {
  if (!st.role) { bot.innerHTML = ''; return; }
  if (!st.botOpen) { bot.innerHTML = `<button class="fab" id="fab" aria-label="Abrir Sunassito">${mascot(46)}<span>Pregúntale a Sunassito</span></button>`; $('#fab').onclick = () => { st.botOpen = true; renderBot(); }; return; }
  const ce = botExp();
  const sug = st.role === 'eps' ? (ce ? ['¿Qué me falta presentar?', '¿Cuándo vence mi plazo?', '¿Quién tiene mi expediente ahora?'] : ['¿Qué documentos necesito para un cambio al PI?', '¿Cuánto demora la Sunass?', '¿Qué pasa si no subsano a tiempo?'])
    : (ce ? ['¿Qué le falta a este expediente?', '¿Cuántos días lleva en pausa?', '¿Qué debería pedirle a la EPS?'] : ['¿Qué expedientes están vencidos?', '¿Cuál es el más urgente y por qué?', '¿En qué etapa se acumula más tiempo?']);
  const hello = st.role === 'eps' ? '¡Hola! Soy Sunassito. Te ayudo a presentar tu solicitud, entender qué te piden y seguir tus expedientes.' : '¡Hola! Soy Sunassito. Respondo sobre plazos, pausas, documentos y prioridad de los expedientes, y te digo de qué hito o documento sale cada dato.';
  bot.innerHTML = `<section class="pan" aria-label="Chat con Sunassito"><div class="ph">${mascot(40)}<div><b>Sunassito</b><span class="sm">${AI ? 'IA en vivo' : 'Modo demo'}${ce ? ' · ' + esc(ce.id) : ''}</span></div><button id="bclose" aria-label="Cerrar">${ICON.x}</button></div>
  <div class="msgs" id="msgs">${(st.chat.length ? st.chat : [{r: 'a', t: hello}]).map(m => `<div class="msg ${m.r}">${esc(m.t)}</div>`).join('')}</div>
  <div><div class="sugg">${sug.map(s => `<button type="button" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div><form class="composer" id="cf"><input id="ci" placeholder="Escribe tu pregunta" autocomplete="off"><button class="btn pri" type="submit">Enviar</button></form></div></section>`;
  const ms = $('#msgs'); ms.scrollTop = ms.scrollHeight;
  $('#bclose').onclick = () => { st.botOpen = false; renderBot(); };
  $$('#bot [data-s]').forEach(b => b.onclick = () => { $('#ci').value = b.dataset.s; $('#cf').requestSubmit(); });
  $('#cf').onsubmit = async ev => {
    ev.preventDefault(); const q = $('#ci').value.trim(); if (!q) return; $('#ci').value = '';
    st.chat.push({r: 'u', t: q}); ms.insertAdjacentHTML('beforeend', `<div class="msg u">${esc(q)}</div><div class="msg a" id="live"><span class="spin"></span></div>`); ms.scrollTop = ms.scrollHeight;
    const live = $('#live'); let ans = '';
    const pool = st.role === 'eps' ? myExps() : all();
    const idm = q.toUpperCase().match(/(CPI|UFI|EXP)-[\w-]+/); const foc = idm ? pool.find(x => x.id.toUpperCase() === idm[0]) : ce;
    if (AI) {
      const ctx = pool.map(e => { const m = metrics(e), p = priority(e); return {id: e.id, eps: EPS[e.cod_eps]?.nombre_eps, tipo: TIPO_C[e.tipo], estado: e.estado, origen: e.origen_datos, siguiente: nextAction(e).t, responsable: nextAction(e).who, dias_sunass: m.sunass, pausa: m.pausa, restantes: m.rest, limite: m.limite, ...(st.role === 'srt' ? {prioridad: p?.score, motivos_prioridad: p?.why.map(w => w.t)} : {}), monto: e.monto_solicitado, obs_pendientes: e.obs.filter(o => o.estado === 'pendiente').map(o => ({oficio: o.id, vence: o.vence, puntos: o.items}))}; });
      const role = st.role === 'eps' ? `Eres Sunassito, la mascota y asistente de la mesa de partes digital de la Sunass, y hablas con personal de ${EPS[st.eps]?.nombre_eps}. Sé amable, claro y breve. Explica qué documentos pide cada procedimiento, plazos y cómo responder observaciones. Solo hablas de los expedientes de esta EPS. Requisitos: cambio al PI (art. 93 RGT): ${CHK.cambio_programa_inversiones.map(k => REQ[k][0]).join('; ')}. Uso excepcional del fondo (art. 89 RGT): ${CHK.uso_excepcional_fondo.map(k => REQ[k][0]).join('; ')}. Plazo de la Sunass: 30 días hábiles, que se pausan mientras la EPS subsana (hasta 2 días hábiles) o envía información adicional (hasta 10). Si la EPS no subsana, el procedimiento se archiva.`
        : `Eres Sunassito, la mascota y asistente de Ruta del Sol para especialistas de la Subdirección de Regulación Tarifaria de la Sunass. Responde breve y concreto; cita el expediente y el hito o documento de donde sale cada dato. Nunca presentes una recomendación como decisión oficial.`;
      const hist = st.chat.slice(-8).map(m => ({role: m.r === 'u' ? 'user' : 'assistant', content: m.t}));
      hist[hist.length - 1] = {role: 'user', content: `${role} Responde en español usando solo estos datos; si algo no está, dilo. Marca los datos simulados como tales. Hoy es ${fd(TODAY)}.\nExpedientes: ${JSON.stringify(ctx)}\n${foc ? 'Detalle de ' + foc.id + ': ' + JSON.stringify(expContext(foc)) : ''}\n\nPregunta: ${q}`};
      while (hist.length && hist[0].role !== 'user') hist.shift();
      try { ans = await ask(hist, {onText: ({text}) => { live.textContent = text; ms.scrollTop = ms.scrollHeight; }}); } catch (err) { ans = ''; }
    }
    if (!ans) ans = st.role === 'eps' ? epsRule(q, foc) : ruleAnswer(q, foc);
    live.textContent = ans; live.removeAttribute('id'); st.chat.push({r: 'a', t: ans}); ms.scrollTop = ms.scrollHeight;
  };
}
function epsRule(q, foc) {
  const s = q.toLowerCase();
  if (foc) { const m = metrics(foc), n = nextAction(foc), o = foc.obs.find(x => x.estado === 'pendiente');
    if (/falta|present|subsan/.test(s)) return o ? `Para ${foc.id} la Sunass te pidió: ${o.items.map(k => REQ[k]?.[0] || k).join('; ')}. Tienes hasta el ${fd(o.vence)}. Respóndelo en Notificaciones.` : `En ${foc.id} no tienes observaciones pendientes.`;
    if (/vence|plazo|cu[aá]ndo/.test(s)) return `La Sunass tiene hasta el ${fd(m.limite)} para resolver ${foc.id}. Lleva ${m.sunass} de ${foc.plazo_dh} días hábiles y ${m.pausa} días en pausa.`;
    return `${foc.id}: ${n.t}. Responsable ahora: ${n.who}.`; }
  if (/document|requis|necesito/.test(s)) return 'Para un cambio al programa de inversiones necesitas: ' + CHK.cambio_programa_inversiones.map(k => REQ[k][0]).join('; ') + '. Para el uso excepcional del fondo: ' + CHK.uso_excepcional_fondo.map(k => REQ[k][0]).join('; ') + '. Puedes subir todo junto en "Nueva solicitud" y lo ordeno por ti.';
  if (/demora|tarda|cu[aá]nto/.test(s)) return 'La Sunass tiene 30 días hábiles para resolver. El plazo se pausa mientras tu EPS subsana (hasta 2 días hábiles) o envía información adicional (hasta 10).';
  if (/no subsan|a tiempo/.test(s)) return 'Si no subsanas dentro del plazo, el procedimiento se cierra y se archiva, y tendrías que presentar una nueva solicitud.';
  return 'Puedo ayudarte con requisitos, plazos y el estado de tus expedientes. Escribe el número, por ejemplo ' + (myExps()[0]?.id || 'CPI-2026-0101') + '.';
}
function ruleAnswer(q, foc) {
  const s = q.toLowerCase(), tr = all().filter(e => e.estado === 'en_tramite');
  if (foc) { const m = metrics(foc), n = nextAction(foc);
    if (/falta|requisit|document/.test(s)) { const f = (foc.revision?.items || CHK[foc.tipo].map(k => ({req: k, estado: foc.docs.some(d => d.req === k) ? 'presentado' : 'falta'}))).filter(i => i.estado !== 'completo' && i.estado !== 'presentado'); return f.length ? `${foc.id}: ${f.length} requisito(s) pendientes: ${f.map(i => REQ[i.req][0]).join('; ')}. Fuente: revisión de documentos del expediente.` : `${foc.id} tiene todos los requisitos presentados.`; }
    if (/pausa/.test(s)) return `${foc.id} lleva ${m.pausa} días hábiles en pausa (hitos de la EPS que no cuentan para el plazo).`;
    return `${foc.id} (${EPS[foc.cod_eps]?.nombre_eps}): ${n.t}. Responsable: ${n.who}. Lleva ${m.sunass} de ${foc.plazo_dh} días hábiles de la Sunass y ${m.pausa} en pausa. Fecha límite: ${fd(m.limite)}.`; }
  if (/vencid/.test(s)) { const v = tr.filter(e => metrics(e).rest < 0); return v.length ? 'Vencidos: ' + v.map(e => `${e.id} (hace ${-metrics(e).rest} d.h., ${nextAction(e).who})`).join('; ') + '.' : 'No hay expedientes vencidos.'; }
  if (/urgent|priorid/.test(s)) { const t = tr.map(e => ({e, p: priority(e)})).sort((a, b) => b.p.score - a.p.score)[0]; return t ? `El más urgente es ${t.e.id} con ${t.p.score} % de prioridad: ${t.p.why.map(w => w.t).join('; ')}.` : 'No hay expedientes en trámite.'; }
  if (/etapa|tiempo|acumula/.test(s)) { const per = {}; all().forEach(e => metrics(e).porHito.forEach(h => { const k = h.cuenta ? STATIONS[stationOf(h.hito)]?.n : 'Pausa (EPS)'; per[k] = (per[k] || 0) + h.dias; })); const top = Object.entries(per).sort((a, b) => b[1] - a[1])[0]; return `La etapa con más días hábiles acumulados es "${top[0]}" con ${top[1]} días.`; }
  return 'En modo demo respondo sobre vencidos, prioridad, pausas, requisitos o el estado de un expediente si escribes su número (por ejemplo CPI-2026-0101).';
}

/* ================= arranque ================= */
render();
(async () => {
  for (let i = 0; i < 6 && !(window.claude && window.claude.use); i++) await new Promise(r => setTimeout(r, 400));
  if (!window.claude || !window.claude.use) { AI_STATE = 'off'; if (st.role) render(); return; }
  const [ai, db] = await Promise.all([window.claude.use('sample').catch(() => null), window.claude.use('db').catch(() => null)]);
  AI = ai || null; AI_STATE = AI ? 'on' : 'off';
  if (db) {
    DB = db;
    try {
      DB.collection('expedientes').onSnapshot(snap => { let ch = false; snap.docs.forEach(d => { try { const v = JSON.parse(d.data().json); if (!OVR[v.id] || (v.updated || '') > (OVR[v.id].updated || '')) { OVR[v.id] = v; ch = true; } } catch (e) {} }); if (ch) { saveLocal(); if (!layer.innerHTML && !document.activeElement?.matches('input,textarea,select')) render(); } }, () => { DB = null; });
    } catch (e) { DB = null; }
  }
  if (st.role && !layer.innerHTML) render();
})();
}
