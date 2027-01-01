import { SERVER_MESSAGES_JA } from "./serverMessagesJa";

/**
 * The server writes its messages in Spanish, and keeps some of them with each document. They are
 * translated here, when they are shown. "{}" is a part that changes and stays as it is.
 *
 * A message that is not in the list is shown in Spanish: the doubts of the model, for example.
 */
export const SERVER_MESSAGES = {
  // Checks of each translation
  "Traducción vacía": "Empty translation",
  "Queda texto en japonés": "Some text is still in Japanese",
  "Faltan números del original: {}": "Numbers of the original are missing: {}",
  "Números que no están en el original: {}": "Numbers that are not in the original: {}",
  "Cifra que se lee de otra forma en español: {}. Los decimales llevan coma y los millares, punto":
    "Figure that reads differently in Spanish: {}. Decimals take a comma and thousands, a point",
  "Unidad distinta de la original: {} en lugar de {}":
    "Unit different from the original: {} instead of {}",
  "Límite mal traducido: {} significa esa cifra o más":
    "Limit translated wrongly: {} means that figure or more",
  "Límite mal traducido: {} significa esa cifra o menos":
    "Limit translated wrongly: {} means that figure or less",
  "Límite mal traducido: {} significa menos de esa cifra":
    "Limit translated wrongly: {} means less than that figure",
  "Límite mal traducido: {} significa más de esa cifra":
    "Limit translated wrongly: {} means more than that figure",
  "Límite mal traducido: {} incluye la propia cifra":
    "Limit translated wrongly: {} includes the figure itself",
  "No usa el glosario: {}": "It does not use the glossary: {}",
  "El modelo no devolvió una respuesta válida": "The model did not return a valid answer",
  "Mucho más corta de lo habitual: puede faltar contenido":
    "Much shorter than usual: some content may be missing",

  // Problems with a document
  "Formato no admitido. Usa {}.": "Format not supported. Use {}.",
  "Formato no admitido: {}. Usa {}.": "Format not supported: {}. Use {}.",
  "El archivo supera los {} MB.": "The file is larger than {} MB.",
  "El archivo no contiene texto. ¿Es un documento escaneado?":
    "The file contains no text. Is it a scanned document?",
  "El texto no está en japonés. AS-TRA solo traduce del japonés.":
    "The text is not in Japanese. AS-TRA only translates from Japanese.",
  "No hay conexión con Ollama. ¿Está abierto?": "Ollama cannot be reached. Is it open?",
  "El proceso se ha interrumpido. Lo que ya estaba hecho se ha guardado.":
    "The process was interrupted. What was already done has been saved.",
  "No se ha podido procesar el archivo. Puede estar dañado o protegido.":
    "The file could not be processed. It may be damaged or protected.",
  "Este texto no existe o se ha borrado.": "This text does not exist or has been deleted.",
  "El texto todavía no está traducido.": "The text has not been translated yet.",
  "Los términos de este texto ya no se pueden cambiar.":
    "The terms of this text can no longer be changed.",
  "Este texto no tiene nada pendiente.": "There is nothing pending in this text.",
  "El archivo está en uso. Inténtalo en unos segundos.":
    "The file is in use. Try again in a few seconds.",
  "«{}» no se puede fijar en este texto.": "“{}” cannot be fixed in this text.",
  "Falta la traducción de «{}».": "The translation of “{}” is missing.",

  // Connection
  "El servicio de traducción no responde.": "The translation service is not responding.",
  "Petición no permitida.": "Request not allowed.",
  "Esta dirección no existe.": "This address does not exist.",
  "Ha ocurrido un error inesperado.": "An unexpected error has occurred.",
  "No hay conexión con el servidor.": "The server cannot be reached.",
  "El servidor no responde correctamente.": "The server is not responding correctly.",
};

export type ServerMessage = keyof typeof SERVER_MESSAGES;

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** A function that translates the messages of a list, and leaves the others as they are. */
function translator(messages: Record<ServerMessage, string>) {
  const patterns = Object.entries(messages).map(([spanish, translation]) => ({
    pattern: new RegExp(`^${spanish.split("{}").map(escape).join("(.+?)")}$`, "s"),
    translation,
  }));

  return (message: string): string => {
    for (const { pattern, translation } of patterns) {
      const match = pattern.exec(message);
      if (match) {
        let part = 1;
        return translation.replaceAll("{}", () => match[part++] ?? "");
      }
    }
    return message;
  };
}

export const messageInEnglish = translator(SERVER_MESSAGES);
export const messageInJapanese = translator(SERVER_MESSAGES_JA);

/** "tabla 1, fila 2" or "párr. 3, párr. 5 y 2 más". The name of an Excel sheet does not change. */
export function locationInEnglish(location: string): string {
  return location
    .replace(/\btabla (\d+), fila (\d+)/g, "table $1, row $2")
    .replace(/, fila (\d+)/g, ", row $1")
    .replace(/párr\. (\d+)/g, "para. $1")
    .replace(/línea (\d+)/g, "line $1")
    .replace(/ y (\d+) más$/, " and $1 more");
}

export function locationInJapanese(location: string): string {
  return location
    .replace(/\btabla (\d+), fila (\d+)/g, "表$1の$2行目")
    .replace(/, fila (\d+)/g, ", $1行目")
    .replace(/párr\. (\d+)/g, "段落$1")
    .replace(/línea (\d+)/g, "$1行目")
    .replace(/ y (\d+) más$/, " ほか$1件");
}
