# Ruta del Sol · código del prototipo

En línea: https://ruta-del-sol-beige.vercel.app

## Carpetas
- **web/** — la versión publicada.
  - `index.html` contiene toda la interfaz y el motor de reglas en JavaScript (vistas, simulador, casos reales, lector de oficios, mapa y reporte).
  - `ruta_del_sol_extension.js` agrega Comunidades en riesgo, Reportes ciudadanos y la App Mi barrio (con escuchar en voz alta, letra grande, alto contraste, sexo opcional y reporte por llamada).
  - `ruta_del_sol_pruebas.js` agrega Línea base (regular/irregular), Cómo se prioriza (rúbrica de pesos, antes y después, sensibilidad), Costo del retraso (incluye un simulador del costo de esperar un cambio al programa de inversiones), Pruebas, Piloto, Igualdad y el botón ▶ Presentar (4 pasos con subtítulos). También ordena el menú: primero el núcleo de los 3 procesos; la capa ciudadana queda en «Más · Población (fase 2)», con la Base de reportes que muestra cómo cada reporte entra al puntaje (señal ciudadana, peso 10; acarreo de mujeres y niñas en el criterio de igualdad).
  - `data.bin` son los datos de la muestra, comprimidos en gzip (JSON).
  - Para probarla en tu compu: abre una terminal en `web/`, ejecuta `python -m http.server 8000` y entra a http://localhost:8000. Si abres el archivo con doble clic no carga, porque necesita un servidor.
- **motor-python/** — el motor original en Python y la app en Streamlit.
  - `motor.py` limpia y une los datos, y calcula las alertas, la fecha estimada y el puntaje.
  - `app.py` es la app en Streamlit (`pip install -r requirements.txt` y luego `streamlit run app.py`).
  - `export_web.py` genera los datos para la web.
  - `data/` tiene los CSV de la muestra.

## Reglas de alerta
| Regla | Qué detecta |
|---|---|
| R1 | Plazo vencido |
| R2 | Por vencer (20 días o menos) |
| R3 | Riesgo de vencer, según la duración histórica |
| R4 | Hito que supera el plazo del flujograma |
| R5 | Plazo suspendido mientras la EPS responde |
| R6 | Hito sin documento |
| R7 | Perfil de riesgo histórico del procedimiento |
| R8 | Señal ciudadana: una localidad de la EPS alcanza el umbral de reportes (extensión) |

Los plazos son referenciales (no son el cómputo legal) y los datos son simulados, salvo los casos de EPS Tacna y EPSSMU.

## Pendiente (acordado)
1. Botón para generar el borrador del oficio de requerimiento desde una alerta, y que la EPS pueda responder y subir su documento desde su vista.
2. Enfoque de género: población beneficiaria estimada por sexo (Censo INEI) y etiqueta de "impacto potencial en el acceso al agua".
3. Chatbot con IA (en pausa: necesita una clave de AI Gateway con tope de gasto en Vercel).

## Publicación
El proyecto está en Vercel, equipo "ruta-del-sol". Para que alguien más publique cambios, hay que invitarla al equipo desde vercel.com.
