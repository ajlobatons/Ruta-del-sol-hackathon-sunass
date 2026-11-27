import pandas as pd, numpy as np, sys, json, subprocess, glob, re, collections
B=sys.argv[1]; U=B+'/datos_para_demostracion/d3_actualizacion_al_2026-11-20/'
CORTE=pd.Timestamp('2026-11-20')
def rd(f,**k): return pd.read_csv(f,**k)
p=rd(B+'/ds02_procedimientos.csv'); pu=rd(U+'ds02_procedimientos_actualizados.csv')
p=pd.concat([p[~p.id_expediente.isin(pu.id_expediente)],pu])
h=rd(B+'/ds02_hitos_procedimientos.csv'); hu=rd(U+'ds02_hitos_nuevos_o_actualizados.csv')
k=lambda d:d.id_expediente+'#'+d.nro_hito.astype(str)
h=pd.concat([h[~k(h).isin(k(hu))],hu])
b=rd(B+'/ds10_bitacora_actuaciones.csv'); bu=rd(U+'ds10_actuaciones_nuevas_o_actualizadas.csv'); b=pd.concat([b[~b.id_actuacion.isin(bu.id_actuacion)],bu])
e=pd.concat([rd(B+'/ds04_ejecucion_inversiones.csv'),rd(U+'ds04_ejecucion_2026T3.csv')])
f=pd.concat([rd(B+'/ds05_fondo_inversiones_reservas.csv'),rd(U+'ds05_fondos_hasta_2026-10.csv')])
for c in ['fecha_inicio','fecha_limite','fecha_conclusion','fecha_presentacion']: p[c]=pd.to_datetime(p[c])
for c in ['fecha_inicio','fecha_fin']: h[c]=pd.to_datetime(h[c])
cat=rd(B+'/ds01_catalogo_eps.csv'); p=p.merge(cat[['cod_eps','regimen']],on='cod_eps',how='left')
R={}
T=['cambio_programa_inversiones','uso_excepcional_fondo','revision_periodica','verificacion_incremento']
d=p[p.tipo_procedimiento.isin(T)].copy()
R['n_decision']=len(d); R['por_tipo']=d.tipo_procedimiento.value_counts().to_dict()
cer=d[d.fecha_conclusion.notna()]; cer=cer.assign(tarde=cer.fecha_conclusion>cer.fecha_limite)
R['M1']={'cerrados':len(cer),'a_tiempo':int((~cer.tarde).sum()),'tarde':int(cer.tarde.sum()),'pct_a_tiempo':round((~cer.tarde).mean()*100,1),
 'tarde_ids':cer[cer.tarde].id_expediente.tolist(),
 'por_tipo':cer.groupby('tipo_procedimiento').tarde.agg(['size','sum']).to_dict('index')}
ab=d[d.fecha_conclusion.isna()]
R['abiertos']={'n':len(ab),'vencidos':ab[ab.fecha_limite<CORTE][['id_expediente','tipo_procedimiento','fecha_limite','hito_actual','responsable_actual','estado']].astype(str).to_dict('records')}
R['concluido_sin_fecha']=d[(d.estado=='concluido')&d.fecha_conclusion.isna()].id_expediente.tolist()
# M2 + rondas
ob=h[h.hito.isin(['oficio_subsanacion','oficio_informacion'])]
rond=ob.groupby('id_expediente').size()
d['rondas']=d.id_expediente.map(rond).fillna(0)
R['M2']={'listas':int((d.rondas==0).sum()),'n':len(d),'pct':round((d.rondas==0).mean()*100,1),
 'por_tipo':d.groupby('tipo_procedimiento').rondas.apply(lambda s:f"{(s==0).sum()}/{len(s)}").to_dict()}
cer=cer.merge(d[['id_expediente','rondas']],on='id_expediente')
R['tarde_segun_obs']={'con_obs':f"{int(cer[cer.rondas>0].tarde.sum())}/{(cer.rondas>0).sum()}",'sin_obs':f"{int(cer[cer.rondas==0].tarde.sum())}/{(cer.rondas==0).sum()}"}
R['rondas']={'prom_todos':round(d.rondas.mean(),2),'prom_con_obs':round(d[d.rondas>0].rondas.mean(),2),'max':int(d.rondas.max())}
# M3
cer['dh']=[np.busday_count(a.date(),c.date()) for a,c in zip(cer.fecha_inicio,cer.fecha_conclusion)]
R['M3']=cer.groupby('tipo_procedimiento').agg(n=('dh','size'),mediana=('dh','median'),p90=('dh',lambda s:s.quantile(.9)),plazo=('plazo_maximo_dh','median'),susp=('dias_suspension_dh','median')).round(1).to_dict('index')
# registro completo: hitos internos Sunass
hi=h[h.id_expediente.isin(d.id_expediente)&~h.responsable.isin(['EP','EP e interesados'])]
R['registro']={'internos':len(hi),'con_doc':int(hi.documento.notna().sum()),'pct':round(hi.documento.notna().mean()*100,1)}
# tiempos por responsable
hh=h[h.id_expediente.isin(d.id_expediente)].dropna(subset=['fecha_fin']).copy()
hh['dh']=[np.busday_count(a.date(),c.date()) for a,c in zip(hh.fecha_inicio,hh.fecha_fin)]
s=hh.groupby('responsable').dh.sum(); R['dias_por_resp_pct']=(s/s.sum()*100).round(1).sort_values(ascending=False).to_dict()
# MEF
pi=rd(B+'/ds03_programa_inversiones.csv'); mef=rd(B+'/ds08_inversiones_mef.csv')
last=e.sort_values('anio_trimestre').groupby('cod_proyecto').last().reset_index()
m=last.merge(pi[['cod_proyecto','cui','componente','localidad','cod_eps']].drop_duplicates('cod_proyecto'),on='cod_proyecto').merge(mef[['cui','avance_fisico_pct','estado_inversion']],on='cui',how='left')
m['dif']=m.avance_fisico_acumulado_pct-m.avance_fisico_pct
R['MEF']={'proyectos':len(m),'sin_cui_mef':int(m.avance_fisico_pct.isna().sum()),'concluido_eps_activo_mef':int(((m.estado=='concluido')&(m.estado_inversion=='ACTIVO')).sum()),'dif_mas_20':int((m.dif.abs()>20).sum()),'ultimo_trim':e.anio_trimestre.max()}
R['MEF']['cualquiera']=int(((m.estado=='concluido')&(m.estado_inversion=='ACTIVO')|(m.dif.abs()>20)).sum())
g=m[m.componente=='gestion_riesgo_desastres']
R['prevencion']={'n':len(g),'estado':g.estado.value_counts().to_dict()}
R['estado_proy']=m.estado.value_counts().to_dict()
# reportes trimestrales (presentados tarde) 
r=p[p.tipo_procedimiento=='reporte_periodico']
R['reportes']={'n':int(r.resultado.notna().sum()),'tarde':int((r.resultado=='presentado_fuera_de_plazo').sum()),
 'por_regimen':r.groupby('regimen').resultado.apply(lambda s:f"{(s=='presentado_fuera_de_plazo').sum()}/{s.notna().sum()}").to_dict(),
 'pendientes_ultimo':r[r.resultado.isna()][['id_expediente','cod_eps','periodo_reportado','fecha_limite']].astype(str).to_dict('records')}
# fondos
cat2=cat[['cod_eps','regimen']]
ff=f.merge(cat2,on='cod_eps'); gg=ff.groupby('regimen')[['deposito_programado','deposito_efectuado']].sum()
R['fondo_pct_deposito']=(gg.deposito_efectuado/gg.deposito_programado*100).round(1).to_dict()
R['fondo_ultimo_mes']=f.groupby('cod_eps').anio_mes.max().value_counts().to_dict()
# continuidad MG05 vs proyectos agua potable por localidad
mg=rd(B+'/ds07_metas_gestion.csv'); c5=mg[(mg.cod_meta=='MG05')&mg.valor_alcanzado.notna()]
lastc=c5.sort_values('anio').groupby(['cod_eps','localidad']).last().reset_index()
inc=lastc[lastc.valor_alcanzado<lastc.valor_meta]
ap=pi[pi.componente=='agua_potable'].groupby(['cod_eps','localidad']).cod_proyecto.nunique()
inc=inc.assign(proy=[ap.get((a,l),0) for a,l in zip(inc.cod_eps,inc.localidad)])
R['continuidad']={'localidades_con_dato':len(lastc),'incumplen':len(inc),'incumplen_sin_proyecto_agua':int((inc.proy==0).sum()),
 'lista_sin_proy':inc[inc.proy==0][['cod_eps','localidad','valor_meta','valor_alcanzado']].astype(str).to_dict('records')}
# observaciones tipicas en PDFs
cnt=collections.Counter(); npdf=0; withobs=0
for pdf in glob.glob(B+'/expedientes_ficticios/*.pdf'):
    t=subprocess.run(['pdftotext','-layout',pdf,'-'],capture_output=True,text=True).stdout; npdf+=1
    items=set(re.findall(r'^\s+\d\.\s+((?:No se|Falta|El cronograma)[^\n]+)',t,re.M))
    if items: withobs+=1
    cnt.update(items)
R['pdf_obs']={'pdfs':npdf,'con_observaciones':withobs,'items':dict(cnt)}
print(json.dumps(R,ensure_ascii=False,indent=1,default=str))
