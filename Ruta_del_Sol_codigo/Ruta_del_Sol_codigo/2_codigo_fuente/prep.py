import pandas as pd, json, hashlib, math, sys
D = sys.argv[1]
OUT = sys.argv[2]
r = lambda f: pd.read_csv(f"{D}/{f}")
p, h = r('ds02_procedimientos.csv'), r('ds02_hitos_procedimientos.csv')
d1, d3, d4, d5, d7 = r('ds01_catalogo_eps.csv'), r('ds03_programa_inversiones.csv'), r('ds04_ejecucion_inversiones.csv'), r('ds05_fondo_inversiones_reservas.csv'), r('ds07_metas_gestion.csv')

def clean(v):
    if v is None: return None
    if isinstance(v, float) and math.isnan(v): return None
    if hasattr(v, 'item'): v = v.item()
    if isinstance(v, float) and v.is_integer() and abs(v) < 1e15: pass
    return v

def rec(row, cols): return {c: clean(row[c]) for c in cols}

eps = [rec(x, ['cod_eps','ubigeo_sede','nombre_eps','tamano','macrorregion','departamento','poblacion_servida','conexiones_agua','regimen','periodo_regulatorio_inicio','periodo_regulatorio_fin','resolucion_estudio_vigente']) for _, x in d1.iterrows()]

# projects: vigente rows, aggregate per project
v = d3[d3.tipo_periodo == 'vigente']
proj = {}
for cod, g in v.groupby('cod_proyecto'):
    f = g.iloc[0]
    proj[cod] = {
        'cod_proyecto': cod, 'cod_eps': f.cod_eps, 'cui': clean(f.cui) and str(int(f.cui)), 'nombre': f.nombre_proyecto,
        'tipo': f.tipo_inversion, 'ubigeo': str(int(f.ubigeo)).zfill(6), 'componente': f.componente, 'localidad': f.localidad, 'fuente': f.fuente_financiamiento,
        'meta': clean(f.meta_asociada), 'poblacion': clean(f.poblacion_beneficiaria),
        'anios': sorted({int(a) for a in g.anio}), 'monto_original': round(float(g.monto_programado_original.sum()), 2),
        'monto_vigente': round(float(g.monto_programado_vigente.sum()), 2), 'periodo': f.periodo_regulatorio,
        'exp_mod': sorted({x for x in g.id_expediente_modificacion.dropna()}),
    }
# execution latest
d4s = d4.sort_values('anio_trimestre')
for cod, g in d4s.groupby('cod_proyecto'):
    if cod in proj:
        l = g.iloc[-1]
        proj[cod]['ejec'] = {'trimestre': l.anio_trimestre, 'estado': l.estado, 'avance_fisico': clean(l.avance_fisico_acumulado_pct), 'ejec_acum': clean(l.ejecucion_financiera_acumulada)}
# metas latest year per eps/meta
metas = {}
for (e, m), g in d7.sort_values('anio').groupby(['cod_eps','cod_meta']):
    l = g.iloc[-1]
    metas.setdefault(e, {})[m] = {'nombre': l.nombre_meta, 'condiciona': bool(l.condiciona_incremento), 'anio': int(l.anio), 'meta': clean(l.valor_meta), 'alcanzado': clean(l.valor_alcanzado), 'cumpl': clean(l.cumplimiento_pct), 'unidad': l.unidad}
# fund latest per eps
fondo = {}
for e, g in d5[d5.tipo_fondo == 'fondo_inversiones'].sort_values('anio_mes').groupby('cod_eps'):
    l = g.iloc[-1]
    fondo[e] = {'anio_mes': l.anio_mes, 'saldo': clean(l.saldo_final), 'deposito_prog': clean(l.deposito_programado), 'deposito_ef': clean(l.deposito_efectuado)}

CHK = {
 'cambio_programa_inversiones': ['solicitud','causal','proyectos','ficha','informe_tecnico','costos','metas','financiamiento'],
 'uso_excepcional_fondo': ['solicitud','fuerza_mayor','sustento','monto_fondo','devolucion','situacion_financiera'],
}
DOCNAME = {
 'solicitud': 'Oficio de solicitud firmado por el representante legal',
 'causal': 'Sustento de la causal (art. 93.1 / 93.2 RGT)',
 'proyectos': 'Detalle de proyectos afectados (monto vigente y propuesto)',
 'ficha': 'Ficha técnica de la inversión',
 'informe_tecnico': 'Informe técnico que justifica la necesidad',
 'costos': 'Estructura de costos y cotizaciones',
 'metas': 'Pronunciamiento sobre el efecto en metas de gestión',
 'financiamiento': 'Fuente de financiamiento y cronograma',
 'fuerza_mayor': 'Informe que explicita el caso fortuito o fuerza mayor',
 'sustento': 'Documentos de sustento (plan de contingencia, presupuesto)',
 'monto_fondo': 'Monto solicitado y fondo o reserva de origen',
 'devolucion': 'Propuesta de devolución o de exoneración',
 'situacion_financiera': 'Sustento de la situación financiera y de caja',
}

exps = []
for _, x in p[p.tipo_procedimiento.isin(CHK)].iterrows():
    eid = x.id_expediente
    hh = h[h.id_expediente == eid].sort_values('nro_hito')
    hitos = [{'n': int(y.nro_hito), 'hito': y.hito, 'desc': y.descripcion, 'resp': y.responsable, 'ini': clean(y.fecha_inicio), 'fin': clean(y.fecha_fin), 'cuenta': bool(y.cuenta_plazo), 'doc': clean(y.documento)} for _, y in hh.iterrows()]
    seed = int(hashlib.md5(eid.encode()).hexdigest(), 16)
    req = CHK[x.tipo_procedimiento]
    docs = []
    concluded = x.estado != 'en_tramite'
    for i, k in enumerate(req):
        # en_tramite: everything present (they passed TUPA). Make one item 'observado' in a few for realism of history
        docs.append({'id': f'{eid}-D{i+1}', 'req': k, 'nombre': DOCNAME[k], 'origen': 'EP', 'fecha': hitos[0]['ini'], 'sim': True,
                     'resumen': ''})
    for y in hitos:
        if y['doc']:
            docs.append({'id': y['doc'], 'req': None, 'nombre': y['doc'], 'origen': 'Sunass' if y['resp'] not in ('EP',) else 'EP', 'fecha': y['fin'] or y['ini'], 'sim': True, 'hito': y['hito'], 'resumen': y['desc']})
    exps.append({
        'id': eid, 'cod_eps': x.cod_eps, 'tipo': x.tipo_procedimiento, 'base': x.base_normativa, 'periodo': clean(x.periodo_regulatorio),
        'fecha_inicio': clean(x.fecha_inicio), 'plazo_dh': 30, 'susp_dh': clean(x.dias_suspension_dh), 'dh_sunass': clean(x.dias_habiles_sunass),
        'fecha_limite': clean(x.fecha_limite), 'estado': x.estado, 'hito_actual': clean(x.hito_actual), 'resp_actual': clean(x.responsable_actual),
        'resultado': clean(x.resultado), 'fecha_conclusion': clean(x.fecha_conclusion), 'doc_final': clean(x.documento_final),
        'proyectos': [x.cod_proyecto] if isinstance(x.cod_proyecto, str) else [], 'motivo': clean(x.motivo),
        'monto_solicitado': clean(x.monto_solicitado), 'monto_aprobado': clean(x.monto_aprobado),
        'hitos': hitos, 'docs': docs, 'origen_datos': 'simulado', 'analista_eps': None,
    })

json.dump({'eps': eps, 'proyectos': proj, 'metas': metas, 'fondo': fondo, 'expedientes': exps, 'docnames': DOCNAME, 'checklist': CHK}, open(OUT, 'w'), ensure_ascii=False, default=lambda o: clean(o))
print(len(exps), len(proj), len(json.dumps(proj, ensure_ascii=False))//1024, 'KB proj')
