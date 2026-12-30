import type { Level, Stage } from "@as-tra/bff/contract";
import type { Section } from "../shared/hooks/useHashRoute";

/** Every text of the interface. TypeScript checks that the other languages have the same ones. */
export const es = {
  locale: "es-ES",
  siteTitle: "AS-TRA · Traductor japonés → español",
  of: "de",
  loading: "Cargando…",
  term: "Término",
  times: "Veces",
  andMore: (visible: string, hidden: number) => `${visible} y ${hidden} más`,
  /** Messages and places of the original that the server writes in Spanish. */
  fromServer: (message: string) => message,
  location: (location: string) => location,

  site: {
    menu: "Principal",
    license: "Código con licencia MIT",
    dayTheme: "Tema de día",
    nightTheme: "Tema de noche",
    title: "Del japonés técnico al español, sin salir de tu equipo",
    summary:
      "Traduce manuales y documentos de trabajo, comprueba cifras y términos, y te dice por dónde empezar a revisar.",
    upload: "Subir un documento",
  },
  upload: {
    uploading: "Subiendo…",
    title: "Sube el texto que quieres traducir",
    hint: "Elige un archivo o arrástralo aquí: PDF con texto, Word, Excel o TXT, máximo 50 MB",
    reviewTerms: "Revisar los términos antes de traducir (recomendado para textos largos)",
  },
  documents: {
    title: "Textos procesados",
    itemName: "Textos",
    result: (segments: number, flagged: number) => `${segments} segmentos, ${flagged} con avisos`,
    termsReady: "El glosario está listo. Falta revisar los términos.",
    reviewTerms: "Revisar términos",
    all: "Todos los textos",
    sections: "Secciones del texto",
  },
  tabs: {
    traduccion: "Traducción",
    original: "Texto original",
    glosario: "Glosario",
    memoria: "Memoria de traducción",
    calidad: "Calidad",
  } satisfies Record<Section, string> as Record<Section, string>,
  actions: {
    word: "Descargar Word",
    reviewSheet: "Excel de revisión",
    print: "Imprimir",
  },
  remove: {
    button: "Borrar texto procesado",
    dialog: "Confirmar borrado",
    question: (filename: string) => `¿Borrar «${filename}»?`,
    explanation:
      "Se eliminarán el archivo original, la traducción, el glosario y la memoria de este texto. No se puede deshacer.",
    cancel: "Cancelar",
    confirm: "Borrar",
    deleting: "Borrando…",
  },
  progress: {
    label: "Progreso",
    queued: "En cola…",
    stages: {
      "": "Empezando",
      preparing: "Preparando el documento",
      glossary: "Creando el glosario",
      translation: "Traduciendo",
      quality: "Comprobando la coherencia",
    } as Record<Stage, string>,
    words: (done: number, total: number) => `${done} de ${total} palabras`,
    segments: (done: number, total: number) => `${done} de ${total} segmentos`,
  },
  failure: {
    alreadyTranslated: (segments: number) => `Segmentos ya traducidos: ${segments}`,
    resume: "Continuar",
    retry: "Reintentar",
  },
  pages: {
    label: "Paginación",
    itemName: "Entradas",
    perPage: (itemName: string) => `${itemName} por página`,
    previous: "Anterior",
    next: "Siguiente",
  },
  translation: {
    warning: (text: string) => `Aviso: ${text}`,
    note: (text: string) => `Nota: ${text}`,
  },
  glossary: {
    empty: "No se ha encontrado vocabulario relevante en este texto.",
    summary: (words: number) =>
      `${words} palabras de este texto, en orden de aparición. Las fijadas se han exigido al traducir; las demás son de consulta y su significado lo propone el modelo.`,
    word: "Palabra",
    reading: "Lectura",
    meaning: "Significado",
    where: "Dónde",
    noMeaning: "Sin significado",
    fixed: "Fijado",
  },
  terms: {
    title: "Revisa los términos antes de traducir",
    explanation:
      "Marca los que deban traducirse siempre igual y corrige su traducción si hace falta. Conviene fijar términos técnicos, no palabras corrientes. Los verbos están en su forma de diccionario: escribe su traducción en infinitivo. Primero aparecen los más repetidos.",
    fix: "Fijar",
    fixTerm: (term: string) => `Fijar ${term}`,
    translation: "Traducción",
    translationOf: (term: string) => `Traducción de ${term}`,
    inGeneralGlossary: "Ya está en tu glosario general",
    showMore: (hidden: number) => `Mostrar más (${hidden})`,
    saved: "Cambios guardados. Puedes seguir más tarde.",
    save: "Guardar y seguir luego",
    translate: (fixed: number) => {
      if (fixed === 0) return "Traducir sin fijar términos";
      return `Traducir con ${fixed} ${fixed === 1 ? "término fijado" : "términos fijados"}`;
    },
  },
  memory: {
    summary: "Original y traducción de este texto. No influyen en otros textos.",
  },
  quality: {
    summary: "Indica por dónde empezar a revisar. No garantiza que el resto sea correcto.",
    segments: "Fragmentos para revisar",
    noSegments: "Ningún fragmento tiene avisos ni dudas.",
    levels: {
      high: "Revisar primero",
      medium: "Términos sin respetar",
      low: "Dudas del modelo",
    } as Record<Level, string>,
    required: "Términos exigidos",
    noneRequired: "En este texto no aparece ningún término fijado ni del glosario general.",
    respectedIn: "Se han respetado en",
    occurrences: (percent: number) => `apariciones (${percent} %).`,
    shouldBe: "Debería ser",
    respected: "Respetado",
    whereItFails: "Dónde falla",
    variants: "Términos con varias traducciones",
    nothingToCompare: "Ningún término se repite lo suficiente para compararlo.",
    analysed: (withVariants: number, analysed: number) =>
      `${withVariants} de ${analysed} términos repetidos analizados. Es orientativo: puede ser correcto según el contexto o un error del análisis.`,
    translationsFound: "Traducciones encontradas",
    notAnalysed: "Este texto todavía no se ha analizado.",
    analyse: "Analizar",
  },
};

export type Texts = typeof es;
