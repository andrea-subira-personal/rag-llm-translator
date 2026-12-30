import type { ReviewDocument, VocabularyEntry } from "@as-tra/bff/contract";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { saveTerms, translateWithTerms } from "../../services/glossaryService";
import TermReview from "./TermReview";

vi.mock("../../services/glossaryService");

function entry(
  term: string,
  meaning: string,
  count: number,
  verbForms: string[] | null = null,
): VocabularyEntry {
  return {
    term,
    meaning,
    count,
    is_noun: verbForms === null,
    verb_forms: verbForms ?? [],
    reading: "",
    locations: [],
    origin: "modelo",
    fixed: false,
  };
}

const reviewDocument: ReviewDocument = {
  id: "a",
  filename: "manual.pdf",
  created_at: "",
  status: "review",
  stage: "",
  done: 0,
  total: 0,
  error: "",
  glossary: [
    entry("軸", "eje", 2),
    entry("軸受", "cojinete", 5),
    entry("切る", "cortar", 3, ["切っ"]),
    entry("高い", "alto", 9, []),
  ],
};

const onStarted = vi.fn();

beforeEach(() => {
  onStarted.mockReset();
  render(<TermReview document={reviewDocument} onStarted={onStarted} />);
});
afterEach(cleanup);

it("only offers nouns and verbs, starting with the most repeated", () => {
  const labels = screen.getAllByRole("checkbox").map((box) => box.getAttribute("aria-label"));
  expect(labels).toEqual(["Fijar 軸受", "Fijar 切る", "Fijar 軸"]);
});

it("fixes a corrected term and sends only the fixed ones", async () => {
  const user = userEvent.setup();
  const input = screen.getByRole("textbox", { name: "Traducción de 軸受" });
  await user.clear(input);
  await user.type(input, "rodamiento");
  await user.click(screen.getByRole("button", { name: "Traducir con 1 término fijado" }));

  expect(translateWithTerms).toHaveBeenCalledWith("a", { 軸受: "rodamiento" });
  expect(onStarted).toHaveBeenCalledOnce();
});

it("shows the error and does not continue if the terms are refused", async () => {
  vi.mocked(translateWithTerms).mockRejectedValueOnce(new Error("Falta la traducción."));
  await userEvent.click(screen.getByRole("button", { name: "Traducir sin fijar términos" }));

  expect(screen.getByRole("alert").textContent).toBe("Falta la traducción.");
  expect(onStarted).not.toHaveBeenCalled();
});

it("saves a draft without starting the translation", async () => {
  await userEvent.click(screen.getByRole("button", { name: "Guardar y seguir luego" }));

  expect(saveTerms).toHaveBeenCalledWith("a", {});
  expect(screen.getByRole("status").textContent).toContain("Cambios guardados");
  expect(onStarted).not.toHaveBeenCalled();
});
