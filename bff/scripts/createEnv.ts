import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";

// npm runs the scripts of a workspace inside its folder
const ENV_PATH = "../.env";

if (existsSync(ENV_PATH)) {
  console.log("El archivo .env ya existe. No se ha cambiado.");
} else {
  writeFileSync(ENV_PATH, `INTERNAL_API_KEY=${randomBytes(32).toString("base64url")}\n`);
  console.log("Se ha creado el archivo .env.");
}
