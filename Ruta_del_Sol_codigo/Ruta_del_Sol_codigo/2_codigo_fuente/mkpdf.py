from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.units import cm
import os, zipfile, sys
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
ss = getSampleStyleSheet()
B = ParagraphStyle('b', parent=ss['BodyText'], fontName='Helvetica', fontSize=10.5, leading=15)
H = ParagraphStyle('h', parent=ss['Heading2'], fontName='Helvetica-Bold', fontSize=13, spaceAfter=6)
SM = ParagraphStyle('s', parent=B, fontSize=8.5, textColor=colors.grey)
HEAD = 'EPS AGUAS DEL VALLE ALTO S.A. — Huancavelica'
NOTE = 'Documento de prueba con datos simulados de la muestra de la Hackathon Sunass "Lideresas por el Agua". No corresponde a una empresa ni trámite real.'

def doc(name, parts):
    d = SimpleDocTemplate(os.path.join(OUT, name), pagesize=A4, leftMargin=2.2*cm, rightMargin=2.2*cm, topMargin=2*cm, bottomMargin=2*cm, title=name)
    story = [Paragraph(HEAD, SM), Spacer(1, 10)]
    for p in parts:
        if isinstance(p, tuple) and p[0] == 'h': story.append(Paragraph(p[1], H))
        elif isinstance(p, tuple) and p[0] == 't':
            t = Table(p[1], hAlign='LEFT', colWidths=p[2] if len(p) > 2 else None)
            t.setStyle(TableStyle([('FONT', (0, 0), (-1, -1), 'Helvetica', 9), ('FONT', (0, 0), (-1, 0), 'Helvetica-Bold', 9), ('GRID', (0, 0), (-1, -1), .4, colors.grey), ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#e3f1fb')), ('VALIGN', (0, 0), (-1, -1), 'TOP')]))
            story += [t, Spacer(1, 8)]
        else: story += [Paragraph(p, B), Spacer(1, 6)]
    story += [Spacer(1, 14), Paragraph(NOTE, SM)]
    d.build(story)

doc('01_Oficio_solicitud_cambio_PI.pdf', [
 'Huancavelica, 24 de noviembre de 2026',
 ('h', 'OFICIO N.° 087-2026-GG/EPS AVA'),
 'Señor<br/>Subdirector de la Subdirección de Regulación Tarifaria<br/>Superintendencia Nacional de Servicios de Saneamiento – Sunass<br/>Calle Bernardo Monteagudo 210-216, Magdalena del Mar',
 'ASUNTO: Solicitud de cambio al programa de inversiones del estudio tarifario 2026-2030',
 'REFERENCIA: Resolución de Consejo Directivo RCD-2025-0002 (estudio tarifario vigente)',
 'De mi consideración:',
 'EPS Aguas del Valle Alto S.A. solicita el cambio al programa de inversiones aprobado, en el marco del párrafo 93.1 del artículo 93 del Reglamento General de Tarifas, por la causal de mayor costo por actualización del expediente técnico. Las lluvias intensas asociadas al Fenómeno El Niño 2026-2027 obligaron a rediseñar la línea de aducción del reservorio de Acobamba para protegerla de deslizamientos.',
 'Proyectos que se modifican:',
 ('t', [['Código', 'CUI', 'Proyecto', 'Monto vigente', 'Monto propuesto'],
        ['EPS07-P021', '9986634', 'Construcción de reservorio apoyado y línea de aducción en Acobamba', 'S/ 388 000', 'S/ 512 160'],
        ['EPS07-P023', '9825667', 'Adquisición de equipos para detección de fugas y control de pérdidas', 'S/ 296 000', 'S/ 171 840']], [2.2*cm, 1.8*cm, 6.6*cm, 2.3*cm, 2.6*cm]),
 '- Proyecto EPS07-P021 (CUI 9986634): monto vigente S/ 388 000; monto propuesto S/ 512 160.<br/>- Proyecto EPS07-P023 (CUI 9825667): monto vigente S/ 296 000; monto propuesto S/ 171 840.',
 'El mayor costo del proyecto EPS07-P021 (S/ 124 160) se financia reduciendo en el mismo monto el proyecto EPS07-P023, por lo que el monto total del programa de inversiones no varía. La fuente de financiamiento es el fondo de inversiones.',
 'Analista a cargo: Ing. Carmen Rojas Paucar<br/>Cargo: Jefa de la Oficina de Planeamiento y Presupuesto<br/>Correo: crojas@aguasvallealto.pe<br/>Teléfono: 067 555 0188',
 'Adjuntamos el informe técnico, la ficha técnica de la inversión, el pronunciamiento sobre metas de gestión y el cronograma de financiamiento.',
 'Atentamente,<br/><br/>Gerente General<br/>EPS Aguas del Valle Alto S.A.'])

doc('02_Informe_tecnico_necesidad.pdf', [
 ('h', 'INFORME TÉCNICO N.° 041-2026-OPP/EPS AVA'),
 'Asunto: Sustento de la causal y de la necesidad del mayor costo del proyecto de reservorio y línea de aducción en Acobamba.',
 ('h', '1. Causal invocada'),
 'Se invoca el párrafo 93.1 del artículo 93 del RGT: mayor costo de una inversión del programa por actualización de su expediente técnico. La actualización responde al estudio de suelos de octubre de 2026, que identificó un tramo de 420 metros de la línea de aducción expuesto a movimientos en masa.',
 ('h', '2. Necesidad'),
 'El reservorio abastecerá a 1 984 habitantes de Acobamba, distrito incluido en el anexo del D.S. N.° 124-2026-PCM (estado de emergencia por peligro inminente ante lluvias asociadas al Fenómeno El Niño 2026-2027). Sin el cambio de trazo, la línea de aducción tendría riesgo alto de rotura durante la temporada de lluvias, con cortes de servicio de varios días.',
 ('h', '3. Alternativa evaluada'),
 'Se comparó el trazo original con un trazo por el margen derecho con muros de contención. Se recomienda el segundo trazo, que incrementa el costo en 32 % pero reduce la exposición al peligro.'])

doc('03_Ficha_tecnica_inversion.pdf', [
 ('h', 'FICHA TÉCNICA DE LA INVERSIÓN (ACTUALIZADA)'),
 ('t', [['Campo', 'Detalle'], ['Nombre', 'Construcción de reservorio apoyado y línea de aducción en Acobamba'], ['Código / CUI', 'EPS07-P021 / 9986634'], ['Localidad', 'Acobamba, Huancavelica (ubigeo 090201)'], ['Componente', 'Agua potable'], ['Meta física', 'Reservorio apoyado de 250 m3; línea de aducción de 1,8 km (420 m con muro de contención)'], ['Población beneficiaria', '1 984 habitantes'], ['Monto actualizado', 'S/ 512 160'], ['Meta de gestión asociada', 'MG01 – Incremento de conexiones domiciliarias de agua potable']], [5*cm, 10.5*cm])])

doc('04_Pronunciamiento_metas_gestion.pdf', [
 ('h', 'PRONUNCIAMIENTO SOBRE EL EFECTO EN LAS METAS DE GESTIÓN'),
 'La modificación solicitada no afecta las metas de gestión aprobadas. La meta MG01 (incremento de conexiones domiciliarias de agua potable) se mantiene, porque el reservorio entra en operación en el mismo año regulatorio previsto. La reducción del proyecto EPS07-P023 se compensa con equipos ya adquiridos en 2025, sin afectar la meta MG09.'])

doc('05_Cronograma_y_financiamiento.pdf', [
 ('h', 'FUENTE DE FINANCIAMIENTO Y CRONOGRAMA'),
 'Fuente de financiamiento: fondo de inversiones de la EPS.',
 ('t', [['Proyecto', '2027', '2028', 'Total'], ['EPS07-P021 Reservorio y línea de aducción Acobamba', 'S/ 312 160', 'S/ 200 000', 'S/ 512 160'], ['EPS07-P023 Equipos de detección de fugas', 'S/ 171 840', '—', 'S/ 171 840']], [8*cm, 2.5*cm, 2.5*cm, 2.5*cm])])

doc('06_Detalle_proyectos_afectados.pdf', [
 ('h', 'DETALLE DE PROYECTOS AFECTADOS'),
 ('t', [['Código', 'CUI', 'Monto vigente', 'Monto propuesto', 'Variación'], ['EPS07-P021', '9986634', 'S/ 388 000', 'S/ 512 160', '+32,0 %'], ['EPS07-P023', '9825667', 'S/ 296 000', 'S/ 171 840', '−41,9 %']])])

z = zipfile.ZipFile(os.path.join(OUT, '..', 'Expediente_prueba_EPS07_cambio_PI.zip'), 'w', zipfile.ZIP_DEFLATED)
for f in sorted(os.listdir(OUT)): z.write(os.path.join(OUT, f), f)
z.close(); print(sorted(os.listdir(OUT)))
