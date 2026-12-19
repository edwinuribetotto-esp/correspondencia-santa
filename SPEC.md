# SPEC — La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web navideña que permite a los usuarios escribir una carta dirigida a Santa Claus indicando su nombre, su ciudad y su mensaje, enviarla al "Polo Norte" y recibir de inmediato una respuesta personalizada en formato de postal festiva, además de consultar un historial de cartas recientes enviadas en la sesión actual del servidor.

---

## 2. Stack técnico

- **Framework:** Next.js `16.5.1` (App Router, salida `standalone`)
- **Lenguaje:** TypeScript `^5`
- **UI y Estilos:** React `19.3.1` y Tailwind CSS `4.3.3`
- **Calidad de código:** ESLint (`eslint-config-next`)
- **Contenedorización y Despliegue:** Docker multi-etapa (`node:20-alpine`) listo para Google Cloud Run (`0.0.0.0:8080`)

---

## 3. Funcionalidades

### Formulario de envío
- Diseño responsivo en dos paneles (`src/app/page.tsx`) con estética navideña cálida y alto contraste.
- Tres campos obligatorios:
  - **Tu nombre** (máximo 80 caracteres en UI)
  - **Tu ciudad** (máximo 80 caracteres en UI)
  - **Tu carta para Santa** (límite estricto de 500 caracteres en cliente y servidor, con contador en vivo)
- **Chips de sugerencias rápidas:** Permiten añadir frases predefinidas al cuerpo de la carta con un clic.
- **Validación y estado de carga:** Valida que los tres campos no estén vacíos y muestra el mensaje *"Los elfos están entregando tu carta..."* mientras se procesa el envío.

### Postal de Santa
- Pestaña **"Postal de Santa"** en el buzón postal navideño (panel derecho).
- Presenta la respuesta generada en formato de postal con encabezado de correo aéreo del Polo Norte, sello decorativo, destinatario (`nombre` y `ciudad`), mensaje de respuesta y fecha.

### Cartas recientes
- Pestaña **"Cartas recientes"** que muestra el contador de cartas recibidas y el listado de cartas enviadas junto con la respuesta de Santa.
- Se alimenta al cargar la página mediante `GET /api/carta` y se actualiza automáticamente al enviar una nueva carta con `POST /api/carta`.

---

## 4. Estructura de archivos

```text
.
├── .dockerignore              # Exclusiones para Docker (node_modules, .next, .git, .env*)
├── .gcloudignore              # Exclusiones para Google Cloud Build / Cloud Run
├── .gitignore                 # Exclusiones estándar de Next.js y archivos .env*
├── Dockerfile                 # Construcción multi-etapa para producción en puerto 8080
├── next.config.ts             # Configuración de Next.js con output: "standalone"
├── package.json               # Dependencias y scripts (dev, build, start, lint)
├── SPEC.md                    # Especificación técnica de la aplicación
└── src/
    ├── app/
    │   ├── api/
    │   │   └── carta/
    │   │       └── route.ts   # Endpoints GET (listar) y POST (validar, guardar y responder)
    │   ├── globals.css        # Estilos globales y configuración de Tailwind CSS
    │   ├── layout.tsx         # Layout raíz, fuentes Geist y metadatos en español
    │   └── page.tsx           # Interfaz principal de dos paneles
    └── lib/
        └── santa.ts           # Tipos y función generarRespuesta() con plantillas en español
```

---

## 5. Cómo correr en local

1. **Instalar dependencias:**
   ```bash
   npm install
   ```
   *(En Windows, si encuentras problemas de tiempo de espera IPv6 con npm, ejecuta antes `$env:NODE_OPTIONS="--dns-result-order=ipv4first"` en PowerShell).*

2. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

3. **Verificar lint y compilación de producción:**
   ```bash
   npm run lint
   npm run build
   ```

---

## 6. Cómo desplegar en Cloud Run

El proyecto incluye `output: "standalone"` en `next.config.ts`, un `Dockerfile` multi-etapa configurado en `0.0.0.0:8080` y los archivos `.dockerignore` y `.gcloudignore`.

### Opción A: Despliegue directo desde el código fuente
```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080
```

### Opción B: Construir imagen con Docker y desplegar
```bash
docker build -t gcr.io/TU_PROJECT_ID/correspondencia-santa .
docker push gcr.io/TU_PROJECT_ID/correspondencia-santa

gcloud run deploy correspondencia-santa \
  --image gcr.io/TU_PROJECT_ID/correspondencia-santa \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080
```

---

## 7. Decisiones tomadas

- **Respuestas prediseñadas desacopladas (`src/lib/santa.ts`):** Por ahora no se llama a ningún modelo de IA. La función `generarRespuesta({ nombre, ciudad, carta })` selecciona aleatoriamente entre varias plantillas cálidas en español que mencionan al remitente, su ciudad y elementos navideños (elfos, Rodolfo, trineo). Su firma está pensada para reemplazarse fácilmente por una llamada asíncrona a un LLM.
- **Almacenamiento en memoria (`src/app/api/carta/route.ts`):** Las cartas se guardan en un arreglo en memoria del servidor con un tope de 50 registros (`MAX_CARTAS_EN_MEMORIA = 50`) para evitar configurar una base de datos en esta primera versión. Esto implica que los datos se reinician al reiniciar el contenedor o escalar instancias en Cloud Run.
- **Validación en servidor y cliente:** Se valida que `nombre`, `ciudad` y `carta` no estén vacíos y que `carta` no exceda los 500 caracteres (`MAX_CARACTERES_CARTA = 500`).
- **Salida `standalone` en Next.js:** Reduce el tamaño final de la imagen Docker copiando únicamente `.next/standalone`, `.next/static` y `public`.

---

## 8. Pendientes

- **Conectar un modelo de IA para generar las respuestas de Santa:** Reemplazar o extender `generarRespuesta` en `src/lib/santa.ts` (por ejemplo, usando Gemini API o Vertex AI) para que Santa responda de forma contextual al contenido real de cada carta, manteniendo moderación de contenido y manejo de errores/timeouts.
- **Persistencia permanente de cartas:** Sustituir el arreglo en memoria en `src/app/api/carta/route.ts` por una base de datos gestionada (por ejemplo, Cloud Firestore, Cloud SQL o BigQuery/Supabase) para conservar el historial entre reinicios e instancias de Cloud Run.
- **Pruebas automatizadas:** Agregar pruebas unitarias para `generarRespuesta` y pruebas de integración para `/api/carta`.
