import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import aboutEn from "../content/en/about.html?raw";
import nlpEn from "../content/en/nlp.html?raw";
import aboutEs from "../content/es/about.html?raw";
import nlpEs from "../content/es/nlp.html?raw";
import aboutJa from "../content/ja/about.html?raw";
import nlpJa from "../content/ja/nlp.html?raw";
import {
  locationInEnglish,
  locationInJapanese,
  messageInEnglish,
  messageInJapanese,
  SERVER_MESSAGES,
} from "./serverMessages";
import { SERVER_MESSAGES_JA } from "./serverMessagesJa";

function sources(folder: string): string {
  return readdirSync(folder, { recursive: true, encoding: "utf-8" })
    .filter((file) => /\.(py|ts)$/.test(file) && !file.includes("i18n"))
    .map((file) => readFileSync(join(folder, file), "utf-8"))
    .join("\n");
}

it("translates messages and keeps the parts that change", () => {
  expect(messageInEnglish("Faltan números del original: 5, 80")).toBe(
    "Numbers of the original are missing: 5, 80",
  );
  expect(messageInEnglish("Formato no admitido: .zip. Usa .pdf, .docx, .xlsx, .txt.")).toBe(
    "Format not supported: .zip. Use .pdf, .docx, .xlsx, .txt.",
  );
  expect(messageInEnglish("Se ha supuesto un sujeto.")).toBe("Se ha supuesto un sujeto.");

  expect(messageInJapanese("Faltan números del original: 5, 80")).toBe(
    "原文の数値が抜けています：5, 80",
  );
  expect(messageInJapanese("Unidad distinta de la original: kPa en lugar de MPa")).toBe(
    "単位が原文と異なります：kPa（原文はMPa）",
  );
  expect(messageInJapanese("Se ha supuesto un sujeto.")).toBe("Se ha supuesto un sujeto.");
});

it("keeps every part that changes in Japanese", () => {
  const parts = (text: string) => text.split("{}").length;
  for (const [spanish, japanese] of Object.entries(SERVER_MESSAGES_JA)) {
    expect(parts(japanese), spanish).toBe(parts(spanish));
  }
});

it("translates the places of the original", () => {
  expect(locationInEnglish("tabla 1, fila 2, párr. 3 y 2 más")).toBe(
    "table 1, row 2, para. 3 and 2 more",
  );
  expect(locationInEnglish("Lista, fila 4")).toBe("Lista, row 4");

  expect(locationInJapanese("tabla 1, fila 2, párr. 3 y 2 más")).toBe("表1の2行目, 段落3 ほか2件");
  expect(locationInJapanese("Lista, fila 4")).toBe("Lista, 4行目");
});

// If a message changes in the server, its translation here has to change too
it("only has messages that the application still uses", () => {
  const code = ["../backend", "../bff/src", "src"].map(sources).join("\n");
  const unused = Object.keys(SERVER_MESSAGES).filter(
    // The terms are joined to this warning in another line
    (message) =>
      message !== "No usa el glosario: {}" &&
      !message.split("{}").every((part) => code.includes(part)),
  );
  expect(unused).toEqual([]);
  expect(code).toContain('"No usa el glosario"');
});

it.each([
  ["about", "English", aboutEs, aboutEn],
  ["nlp", "English", nlpEs, nlpEn],
  ["about", "Japanese", aboutEs, aboutJa],
  ["nlp", "Japanese", nlpEs, nlpJa],
])(
  "has the same sections, links and figures as the Spanish text: %s in %s",
  (_page, _language, spanish, translated) => {
    const outline = (html: string) => {
      const page = new DOMParser().parseFromString(html, "text/html");
      return {
        elements: [...page.querySelectorAll("h1, h2, p, li, tr, figure, pre")].map(
          (e) => e.tagName,
        ),
        ids: [...page.querySelectorAll("[id]")].map((e) => e.id),
        links: [...page.querySelectorAll("a")].map((e) => e.getAttribute("href")),
        titles: [...page.querySelectorAll("cite")].map((e) => e.textContent?.replace(/\s+/g, " ")),
        values: [...page.querySelectorAll(".bar")].map((e) => e.getAttribute("style")),
      };
    };
    expect(outline(translated)).toEqual(outline(spanish));
  },
);
