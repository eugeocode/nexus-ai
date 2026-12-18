import { z } from "zod";

export const NEXUS_MODEL_ID = "nvidia/nemotron-3-ultra-550b-a55b:free";
export const MAX_CHAT_MESSAGES = 12;
export const MAX_MESSAGE_CHARS = 2_000;

export const nexusChatInputSchema = z
  .object({
    consent: z.boolean().refine((value) => value, "Debes aceptar el procesamiento externo para continuar."),
    messages: z
      .array(
        z.object({
          role: z.enum(["user", "assistant"]),
          content: z.string().trim().min(1).max(MAX_MESSAGE_CHARS),
        }),
      )
      .min(1)
      .max(MAX_CHAT_MESSAGES),
  })
  .superRefine((value, context) => {
    if (value.messages.at(-1)?.role !== "user") {
      context.addIssue({ code: "custom", message: "La última intervención debe ser una pregunta." });
    }
    const totalChars = value.messages.reduce((total, message) => total + message.content.length, 0);
    if (totalChars > 16_000) {
      context.addIssue({ code: "custom", message: "La conversación es demasiado larga; reiníciala para continuar." });
    }
  });

export type NexusChatInput = z.infer<typeof nexusChatInputSchema>;
export type NexusSource = { title: string; publisher: string; url: string };
export type NexusStatusResult = { configured: boolean; model: typeof NEXUS_MODEL_ID };

export type NexusChatResult =
  | {
      ok: true;
      answer: string;
      sources: NexusSource[];
      model: typeof NEXUS_MODEL_ID;
      highImpact: boolean;
      offTopic: boolean;
    }
  | {
      ok: false;
      code:
        | "configuration"
        | "model_unavailable"
        | "rate_limited"
        | "timeout"
        | "connection"
        | "invalid_response"
        | "provider";
      error: string;
    };

const WMO_GENERA: NexusSource = {
  title: "International Cloud Atlas — Géneros de nubes",
  publisher: "Organización Meteorológica Mundial",
  url: "https://cloudatlas.wmo.int/en/clouds-genera.html",
};

const MET_CLOUDS: NexusSource = {
  title: "Types of clouds",
  publisher: "Met Office",
  url: "https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/clouds",
};

const MET_WHITE: NexusSource = {
  title: "Why are clouds white?",
  publisher: "Met Office",
  url: "https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/clouds/why-are-clouds-white",
};

function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

export function isMeteorologicalQuestion(value: string): boolean {
  const text = normalize(value);
  return /\b(nub\w*|cielo\w*|meteor\w*|torment\w*|lluvi\w*|precipit\w*|cirr\w*|cumul\w*|estrat\w*|nimb\w*|altocumul\w*|altoestrat\w*|cirrocumul\w*|cirroestrat\w*|estratocumul\w*|cumulonimb\w*|nimboestrat\w*|condens\w*|vapor\w*|niebl\w*|neblin\w*|graniz\w*|relampag\w*|trueno\w*|atmosfera\w*|clim\w*|tiempo atmosferico|frente frio|frente calido)\b/.test(
    text,
  );
}

export function selectOfficialSources(userQuestion: string): NexusSource[] {
  if (!isMeteorologicalQuestion(userQuestion)) return [];
  const text = normalize(userQuestion);
  if (/blanc|color|gris|negr|oscur/.test(text)) return [MET_WHITE, WMO_GENERA];
  return [WMO_GENERA, MET_CLOUDS];
}

export function isHighImpactTopic(value: string): boolean {
  const text = normalize(value);
  return /\b(salud|medic\w*|diagnost\w*|sintoma\w*|emergencia\w*|peligr\w*|calificacion\w*|nota|notas|examen\w*|reprobar|aprobar|permanencia|expulsion|admision\w*|beca\w*|dinero|pago\w*|sancion\w*|multa\w*|elegibilidad|urgente|importante|reclamo\w*|queja\w*)\b/.test(
    text,
  );
}

export function redactPersonalData(value: string) {
  return value
    .replace(/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi, "[correo oculto]")
    .replace(/\b(?:\d[\s-]?){12,18}\d\b/g, "[tarjeta oculta]")
    .replace(/\b(?:\+?\d[\d\s().-]{7,}\d)\b/g, "[teléfono oculto]")
    .replace(/\b\d{6,}\b/g, "[documento oculto]")
    .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, "[dirección IP oculta]")
    .replace(
      /\b(contraseña|password|clave|token|api[ _-]?key)\s*(?:es|=|:)?\s*[^\s,;.]+/gi,
      "$1: [dato oculto]",
    )
    .replace(
      /\bmi\s+(?:género|genero|nacionalidad|religión|religion|raza)\s+(?:es|son)\s+[^.,;\n]+/gi,
      "mi atributo personal: [oculto]",
    )
    .replace(
      /\bsoy\s+(?:mujer|hombre|masculino|femenino|católico|católica|musulmán|musulmana|judío|judía|cristiano|cristiana)\b/gi,
      "soy [atributo personal oculto]",
    );
}

export function stripUnverifiedLinks(value: string) {
  return value
    .replace(/\[([^\]]+)]\((?:https?:\/\/|www\.)[^)]+\)/gi, "$1")
    .replace(/(?:https?:\/\/|www\.)\S+/gi, "[enlace no verificado omitido]");
}

// OpenRouter puede responder con el nombre fechado del mismo modelo
// (p. ej. nvidia/nemotron-3-ultra-550b-a55b-20260604:free). Solo se acepta esa variante gratuita.
export function isAuthorizedResponseModel(model: string) {
  return model.replace(/-\d{8}(?=:free$)/, "") === NEXUS_MODEL_ID;
}

export function isExpectedFreeTextModel(model: {
  id: string;
  pricing: { prompt: string; completion: string };
  architecture: { inputModalities: string[]; outputModalities: string[] };
}) {
  return (
    model.id === NEXUS_MODEL_ID &&
    Number(model.pricing.prompt) === 0 &&
    Number(model.pricing.completion) === 0 &&
    model.architecture.inputModalities.includes("text") &&
    model.architecture.outputModalities.includes("text")
  );
}
