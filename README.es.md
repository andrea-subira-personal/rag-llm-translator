# AS-TRA

[English](README.md) · [日本語](README.ja.md)

**Traductor local de japonés a español** para documentos técnicos y laborales. Usa un modelo de
lenguaje que funciona en tu propio equipo: ningún documento sale de él.

![Recorrido: subir un manual japonés, fijar sus términos, traducirlo y ver el informe de calidad](docs/images/demo.gif)

*Ejecución real con un manual generado con IA. Las esperas van a 8×.*

## Qué resuelve

Un modelo de lenguaje traduce bien frases sueltas, pero en un documento técnico cambia de término a
mitad de texto, confunde límites («80 °C o más» no es «más de 80 °C») y se equivoca sin avisar. Aquí:

- **Recupera contexto para cada fragmento** (RAG): términos fijados, reglas de gramática y pasajes
  parecidos ya traducidos del mismo documento.
- **Comprueba el resultado con código**, no con la opinión del modelo: cifras, unidades, límites,
  términos y texto sin traducir. Si algo falla, lo reintenta una vez y, si persiste, avisa.
- **Deja la última palabra a una persona:** fija los términos antes de traducir y sabe por qué
  fragmentos empezar a revisar.

**Límites:** prepara un borrador, no una traducción definitiva. No lee documentos escaneados y las
comprobaciones no detectan todos los errores de significado.

**Tecnología:** Python, FastAPI, LangChain, Ollama, TypeScript, Hono y React.

## Por qué está planteado así

### La necesidad

AS-TRA está pensado para **agencias de traducción, empresas y/o autónomos que traducen documentación
técnica** de forma habitual.

El prototipo nace de un caso real. Su autora ha trabajado profesionalmente como traductora técnica de
japonés a español, con textos de alta complejidad, y se encontró con este problema: la traducción
automática podía agilizar el trabajo, pero **los documentos eran confidenciales y no debían enviarse a
un servicio externo**, que es lo que ocurre al pegarlos en un traductor web o en un chat de IA.

De ahí salen los requisitos:

- **Confidencialidad.** Ningún documento sale del equipo.
- **Coste.** Se puede usar a diario sin pagar por cada página.
- **Terminología.** Cada cliente y cada documento tienen sus términos, y hay que respetarlos de
  principio a fin.
- **Confianza.** Un error en una cifra o en un límite de seguridad puede ser grave, y una traducción
  fluida lo disimula. La herramienta señala qué revisar primero; la última palabra es de quien traduce.

### De la necesidad a la solución técnica

| Problema | Decisión | Qué implica |
|---|---|---|
| Los documentos no pueden salir del equipo | Modelos locales con Ollama | Ningún texto se envía a un servicio externo |
| Coste por uso | Modelos abiertos, sin API de pago | Traducir más páginas no genera una factura |
| Tiene que funcionar en un equipo corriente | Modelo cuantizado a 4 bits, contexto limitado y vectores calculados al principio | Cabe en una gráfica de 8 GB sin alternar los dos modelos en cada frase |
| Cada documento tiene su terminología | RAG y términos fijados, en lugar de *fine-tuning* | Un término se corrige al momento, sin entrenar nada |
| Un error puede pasar desapercibido | Comprobaciones con código e informe de calidad | La persona sabe por dónde empezar a revisar |

**A cambio:** un modelo mayor en la nube probablemente traduciría mejor. AS-TRA prioriza la privacidad y
el coste, y lo compensa con comprobaciones y revisión humana.

## Preparación

Necesitas [uv](https://docs.astral.sh/uv/), [Node.js](https://nodejs.org/) 24 y
[Ollama](https://ollama.com/). Está probado con una tarjeta gráfica de 8 GB.

Clona el repositorio y ejecuta en su carpeta:

```powershell
ollama pull qwen3.5:9b
ollama pull qwen3-embedding
uv sync
npm install
npm run build
npm run setup
```

`npm run setup` crea el archivo `.env` con la clave que comparten las dos piezas del servidor.

## Uso desde el navegador

```powershell
npm start
```

Abre <http://localhost:3000> y sube un documento en japonés; si está en otro idioma, se cancela y se
avisa. Cada texto tiene su propio espacio:

- **Traducción:** se puede descargar en Word, descargar en Excel para revisarla o imprimir.
- **Texto original:** el texto en japonés, sin nada más.
- **Glosario:** el vocabulario del texto con su lectura, su significado y dónde aparece.
- **Memoria de traducción:** el original y la traducción, fragmento a fragmento. Como el glosario, se
  muestra en páginas de 10, 20 o 50 entradas.
- **Calidad:** por dónde empezar a revisar: fragmentos con avisos, términos sin respetar y términos
  que parecen traducidos de varias formas. No garantiza que el resto sea correcto.

La traducción se guarda fragmento a fragmento. Si cierras la aplicación, sigue sola al volver a
abrirla; si falla, pulsa «Continuar».

Antes de traducir, la aplicación se detiene para que **revises los términos**: marca los que deban
traducirse siempre igual y corrige su traducción. Se pueden fijar sustantivos y verbos, estos en su
forma de diccionario (取り外す → «desmontar»), y solo afectan a ese texto. Para que traduzca sin parar,
desmarca la opción al subir el archivo.

El resto del glosario y la memoria son de consulta: no influyen en ninguna traducción.
«Borrar texto procesado» elimina todo lo guardado de ese texto, en `data/documents/<id>/`. No borra
los archivos que hayas descargado.

Para modificar la interfaz o el BFF con recarga automática, usa `npm run dev` y abre
<http://localhost:5173>.

La interfaz se puede ver en español, inglés o japonés, con los botones «ES», «EN» y «JA» de la
cabecera. Solo cambian sus textos: la traducción es siempre del japonés al español.

## Uso desde la terminal

**1. Traducir** un PDF con texto, Word (`.docx`), Excel (`.xlsx`) o `.txt`:

```powershell
uv run python main.py translate documento.docx
```

Crea dos archivos en `data/output/`: una traducción limpia en Word y una hoja de revisión en Excel
con el original, la traducción, las notas y los avisos automáticos (filas en amarillo).

**2. Revisar y aprobar.** Corrige la columna «Traducción», escribe una `x` en «OK» en las filas
correctas, guarda y ejecuta:

```powershell
uv run python main.py approve data/output/documento_docx_revision.xlsx
```

Lo aprobado pasa a la memoria: las frases idénticas se reutilizan y las parecidas sirven de ejemplo.
Aprobar no actualiza el Word ya generado.

**3. Preguntar** en español sobre el documento:

```powershell
uv run python main.py ask documento.docx "¿Cada cuánto se cambia el aceite?"
```

## Seguridad

La aplicación no tiene usuarios ni permisos: quien llegue a ella puede leer y borrar cualquier
texto. Solo acepta conexiones de tu equipo; no la publiques en una red ni en internet.

Los textos solo se envían a Ollama, en tu equipo. `backend/core/local_only.py` fija su dirección y
desactiva el seguimiento de LangSmith: ni `OLLAMA_HOST`, ni `LANGSMITH_TRACING`, ni un proxy del sistema
pueden desviarlos. Solo `/docs` necesita internet, para cargar la página de Swagger; no envía documentos.

## Qué se puede ajustar

| Archivo | Contenido |
|---|---|
| `data/glossary/glossary.csv` | Tus términos, vacío al principio: `軸受,rodamiento,nota`. Obligatorios en todos los textos. Alternativas separadas con `/` |
| `data/glossary/grammar.csv` | Patrones gramaticales y cómo traducirlos |
| `data/glossary/readings.csv` | Lecturas corregidas, una por línea: `異音,名詞,イオン` (en katakana) |
| `backend/core/config.py` | Modelos, tamaños y umbrales |

## Arquitectura

```mermaid
flowchart LR
    B[Navegador] --> UI["Presentación<br>frontend · React"]
    UI -->|HTTP| BFF["Implementación<br>bff · Hono"]
    BFF -->|clave interna| API["API interna<br>backend · FastAPI"]
    API --> O[Ollama]
    API --> D[(data/documents)]
```

- **Presentación:** pantallas y nada más. Solo conoce el BFF.
- **BFF** (*backend for frontend*): la única entrada desde el navegador. Decide qué direcciones
  existen, llama a la API y prepara los datos para cada pantalla.
- **API interna:** documentos, traducción y archivos. Rechaza lo que no lleve la clave interna.

```
backend/
  app.py            crea la aplicación y conecta los servicios
  api/              rutas HTTP, sin lógica
    schemas         lo que recibe y devuelve la API
    dependencies    servicios que FastAPI entrega a cada ruta
  export_openapi    guarda la descripción de la API para generar los tipos del BFF
  core/             configuración, modelos de datos y utilidades de texto
  repositories/     lectura, escritura y borrado en disco
  services/
    llm             único punto de contacto con el modelo de lenguaje
    embedding       vectores para encontrar pasajes parecidos
    upload          valida y guarda el archivo
    parsing         extrae el texto y lo divide en segmentos
    vocabulary      crea el glosario de cada texto
    term_review     términos que fijas antes de traducir
    glossary        glosario general y reglas de gramática
    translation     traduce con contexto
    quality         comprobaciones automáticas
    consistency     busca términos traducidos de varias formas
    report          informe de calidad de un texto
    processing      cola en segundo plano: lectura, glosario, traducción y coherencia
    export          descargar e imprimir
    memory          traducciones aprobadas (solo terminal)
    question        preguntas sobre un documento (solo terminal)
bff/src/
  routes            todas las direcciones que puede usar el navegador
  controllers/      uno por funcionalidad: reciben la petición y llaman a la API
  clients/          único sitio que llama a la API interna
  views/            preparan los datos para una pantalla
  contract          datos que comparten el BFF y la interfaz
  security          rechaza peticiones iniciadas por otras webs
  types/            tipos de la API, generados automáticamente
frontend/src/
  app/              componente raíz
  content/          textos de «About Us» y del ensayo de NLP, en HTML, uno por idioma
  i18n/             textos de la interfaz en español, inglés y japonés
  pages/            una por pantalla: solo combina funcionalidades
  features/         una carpeta por funcionalidad, con sus componentes y estilos
  services/         peticiones al BFF, una por responsabilidad
  shared/           componentes, hooks y estilos que usan varias funcionalidades
main.py             uso desde la terminal
```

### Por dónde empezar a leer

Sigue el recorrido de un documento, desde que se sube hasta que se muestra:

1. `backend/core/models.py`: los datos que usa todo el programa.
2. `backend/api/documents.py` y `schemas.py`: lo que se puede pedir al servidor y qué responde.
3. `backend/services/processing_service.py`: los pasos, en orden.
4. `backend/services/translation_service.py`: la parte de RAG, qué contexto recibe el modelo.
5. `backend/services/quality_service.py` y `report_service.py`: cómo se comprueba el resultado.
6. `bff/src/routes.ts` y `controllers/`: qué puede pedir el navegador y cómo se responde.
7. `bff/src/views/qualityView.ts`: un ejemplo de datos preparados para una pantalla.
8. `frontend/src/services/` y `pages/DocumentPage.tsx`: cómo se piden y se muestran.

Por qué AS-TRA traduce así: [docs/decisions.md](docs/decisions.md).

## Comprobaciones

```powershell
uv run pytest
uv run ruff check .
uv run lint-imports
npm run lint
npm run typecheck
npm test
npm run build
```

`lint-imports` comprueba que cada capa de Python solo use las que tiene debajo: `api` → `services` →
`repositories` → `core`. Las reglas están en `pyproject.toml`.

GitHub Actions ejecuta lo mismo en cada subida. Ninguna necesita Ollama, así que comprueban el
código, no la calidad de las traducciones.

Por privacidad y derechos de autor, todos los textos de prueba proceden de documentos generados con IA;
el repositorio no incluye documentos de terceros.

Si cambias lo que devuelve la API, actualiza los tipos:

```powershell
npm run types
```

Para probar los endpoints a mano, arranca la aplicación y abre `http://127.0.0.1:8000/docs`. Pulsa
**Authorize** y pega el valor de `INTERNAL_API_KEY` que hay en `.env`. Las peticiones actúan sobre tus
documentos reales, también las que borran.

Más información: [brief](docs/brief.md), [decisiones de traducción](docs/decisions.md) y
[resultados](docs/eval-notes.md).

## Licencia

[MIT](LICENSE)
