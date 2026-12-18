# NEXUS SUPPORT AI — Tutor de nubes meteorológicas

Plataforma web educativa asistida por inteligencia artificial especializada en meteorología y estudio de nubes (tipos, formación, color, relación con el clima y observación segura del cielo).

## Características principales

- **Modelo exclusivo verificado:** Conectado a OpenRouter usando únicamente `nvidia/nemotron-3-ultra-550b-a55b:free` (`pricing: 0`, `allowFallbacks: false`).
- **Transparencia y trazabilidad:**
  - Aviso permanente de interacción con IA y posibilidad de error.
  - Etiqueta de autoría en cada respuesta (`NEXUS AI · Respuesta generada por IA`).
  - Sección obligatoria **`📚 Fuentes y referencias`** con enlaces verificados de la Organización Meteorológica Mundial (OMM) y Met Office, o aviso explícito cuando no hay referencias verificables.
  - Explicación de **`⚙️ Criterios aplicados`** sin toma de decisiones automatizadas.
  - Alerta de supervisión humana cuando se detectan temas de alto impacto (salud, calificaciones, permanencia académica, admisiones o finanzas).
- **Privacidad y seguridad:**
  - Consentimiento informado obligatorio antes de enviar consultas.
  - Enmascaramiento automático en el servidor de correos, teléfonos, documentos, tarjetas, contraseñas y atributos personales irrelevantes.
  - Historial de preguntas almacenado exclusivamente en el navegador (`localStorage`).
- **Experiencia educativa:**
  - Selector de categorías (*Tipos de nubes*, *Formación y color*, *Clima y lluvia*, *Observación del cielo*) con preguntas sugeridas.
  - Modal de preguntas frecuentes (FAQ), copiado de respuestas, valoración útil/no útil, reinicio de conversación, modo claro/oscuro y formulario de solicitud de revisión humana.

## Configuración

Configura la variable de entorno en el servidor (o en **Secrets** de Lovable):

```env
OPENROUTER_API_KEY=tu_clave_de_openrouter
```

## Desarrollo y pruebas

```bash
npm install
npm run dev
npm test
npm run build
```
