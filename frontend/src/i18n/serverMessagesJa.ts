import type { ServerMessage } from "./serverMessages";

/** TypeScript checks that it has the same messages as the English list. */
export const SERVER_MESSAGES_JA: Record<ServerMessage, string> = {
  // Checks of each translation
  "Traducción vacía": "訳文が空です",
  "Queda texto en japonés": "日本語が訳文に残っています",
  "Faltan números del original: {}": "原文の数値が抜けています：{}",
  "Números que no están en el original: {}": "原文にない数値があります：{}",
  "Cifra que se lee de otra forma en español: {}. Los decimales llevan coma y los millares, punto":
    "スペイン語では別の数値として読まれます：{}。小数点にはコンマ、桁区切りにはピリオドを使います",
  "Unidad distinta de la original: {} en lugar de {}": "単位が原文と異なります：{}（原文は{}）",
  "Límite mal traducido: {} significa esa cifra o más":
    "範囲の訳が誤っています：{}は、その数値を含み、それより上を指します",
  "Límite mal traducido: {} significa esa cifra o menos":
    "範囲の訳が誤っています：{}は、その数値を含み、それより下を指します",
  "Límite mal traducido: {} significa menos de esa cifra":
    "範囲の訳が誤っています：{}は、その数値を含まず、それより下を指します",
  "Límite mal traducido: {} significa más de esa cifra":
    "範囲の訳が誤っています：{}は、その数値を含まず、それより上を指します",
  "Límite mal traducido: {} incluye la propia cifra":
    "範囲の訳が誤っています：{}は、その数値自体を含みます",
  "No usa el glosario: {}": "用語集の訳語が使われていません：{}",
  "El modelo no devolvió una respuesta válida": "モデルから有効な回答が得られませんでした",
  "Mucho más corta de lo habitual: puede faltar contenido":
    "訳文が通常よりかなり短く、内容が抜けている可能性があります",

  // Problems with a document
  "Formato no admitido. Usa {}.": "対応していない形式です。{}を使用してください。",
  "Formato no admitido: {}. Usa {}.": "対応していない形式です：{}。{}を使用してください。",
  "El archivo supera los {} MB.": "ファイルサイズが{} MBを超えています。",
  "El archivo no contiene texto. ¿Es un documento escaneado?":
    "ファイルにテキストが含まれていません。スキャンした文書ではありませんか？",
  "El texto no está en japonés. AS-TRA solo traduce del japonés.":
    "日本語の文書ではありません。AS-TRAが翻訳できるのは日本語の文書だけです。",
  "No hay conexión con Ollama. ¿Está abierto?":
    "Ollamaに接続できません。起動しているか確認してください。",
  "El proceso se ha interrumpido. Lo que ya estaba hecho se ha guardado.":
    "処理が中断されました。完了した分は保存されています。",
  "No se ha podido procesar el archivo. Puede estar dañado o protegido.":
    "ファイルを処理できませんでした。破損しているか、保護されている可能性があります。",
  "Este texto no existe o se ha borrado.": "この文書は存在しないか、削除されています。",
  "El texto todavía no está traducido.": "この文書はまだ翻訳されていません。",
  "Los términos de este texto ya no se pueden cambiar.": "この文書の用語はもう変更できません。",
  "Este texto no tiene nada pendiente.": "この文書に未完了の処理はありません。",
  "El archivo está en uso. Inténtalo en unos segundos.":
    "ファイルは使用中です。数秒後にもう一度お試しください。",
  "«{}» no se puede fijar en este texto.": "この文書では「{}」を固定できません。",
  "Falta la traducción de «{}».": "「{}」の訳語が入力されていません。",

  // Connection
  "El servicio de traducción no responde.": "翻訳サービスが応答していません。",
  "Petición no permitida.": "許可されていないリクエストです。",
  "Esta dirección no existe.": "このアドレスは存在しません。",
  "Ha ocurrido un error inesperado.": "予期しないエラーが発生しました。",
  "No hay conexión con el servidor.": "サーバーに接続できません。",
  "El servidor no responde correctamente.": "サーバーから正しい応答がありません。",
};
