import json, pandas as pd
h=open('app.html').read(); j=open('app.js').read(); seed=json.load(open('seed.json'))
f=pd.read_csv('/home/claude/data/ds06.csv').dropna(subset=['ingresos_operativos','facturacion_servicios']).sort_values('anio').groupby('cod_eps').tail(1).fillna(0)
seed['fin']={r.cod_eps:{'anio':int(r.anio),'ingresos':float(r.ingresos_operativos),'facturacion':float(r.facturacion_servicios),'relacion_trabajo':float(r.relacion_trabajo_pct),'margen':float(r.margen_operativo_pct),'cobranza':float(r.eficiencia_cobranza_pct)} for r in f.itertuples()}
ip=pd.read_csv('/home/claude/data/ds09.csv').dropna(subset=['variacion_12m_pct']).iloc[-1]
seed['ipm']={'mes':ip.anio_mes,'var12':float(ip.variacion_12m_pct),'fuente':ip.fuente}
s=json.dumps(seed,ensure_ascii=False).replace('<','\\u003c')
out=h.replace('/*__SEED__*/',s).replace('/*__APP__*/',j)
open('index.html','w').write(out); print(len(out)//1024,'KB', seed['ipm'])
