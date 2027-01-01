import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import aboutHtml from "../content/es/about.html?raw";
import nlpHtml from "../content/es/nlp.html?raw";
import App from "./App";

vi.mock("../services/documentService", () => ({
  listDocuments: () => Promise.resolve([]),
  isActive: () => false,
}));

function open(hash: string) {
  window.location.hash = hash;
  render(<App />);
}

const currentLink = () =>
  within(screen.getByRole("navigation", { name: "Principal" })).getByRole("link", {
    current: "page",
  }).textContent;

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("matchMedia", () => ({ matches: false }) as MediaQueryList);
  window.scrollTo = vi.fn(); // jsdom does not have these two
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(cleanup);

it.each([
  ["#/", "Home", /Del japonés técnico/],
  ["#/about", "About Us", /About Us/],
  ["#/nlp/evaluar", "NLP-related considerations", /^Applied AI en NLP/],
])("shows %s with its menu entry marked", (hash, label, title) => {
  open(hash);
  expect(currentLink()).toBe(label);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(title);
});

it("has the current year and the two profiles in the footer", () => {
  open("#/about");
  const footer = within(screen.getByRole("contentinfo"));
  expect(footer.getByText(new RegExp(String(new Date().getFullYear())))).toBeTruthy();
  expect(footer.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
    "https://github.com/andrea-subira-personal",
    "https://www.linkedin.com/in/andreasubira",
  ]);
});

it("links every citation of the essay to a reference, and every reference is cited", () => {
  const essay = new DOMParser().parseFromString(nlpHtml + aboutHtml, "text/html");
  const targets = [...essay.querySelectorAll('a[href^="#/nlp/"]')].map((link) =>
    link.getAttribute("href")!.replace("#/nlp/", ""),
  );
  expect(targets.filter((id) => !essay.getElementById(id))).toEqual([]);

  const references = [...essay.querySelectorAll('[id^="ref-"]')].map((item) => item.id);
  expect(references.filter((id) => !targets.includes(id))).toEqual([]);
});

it("folds the banner outside the home page, and its button cannot be reached", () => {
  open("#/");
  expect(document.querySelector(".hero")!.hasAttribute("inert")).toBe(false);
  cleanup();
  open("#/about");
  expect(document.querySelector(".hero")!.hasAttribute("inert")).toBe(true);
});

it("names the theme button after the theme it changes to", () => {
  open("#/about");
  fireEvent.click(screen.getByRole("button", { name: "Tema de noche" }));
  expect(document.documentElement.dataset.theme).toBe("dark");
  expect(screen.getByRole("button", { name: "Tema de día" })).toBeTruthy();
});

it("changes every text to English, and remembers it", () => {
  open("#/nlp");
  fireEvent.click(screen.getByRole("button", { name: "View in English" }));
  expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/^Applied AI in NLP/);
  expect(screen.getByRole("button", { name: "Night theme" })).toBeTruthy();
  expect(document.documentElement.lang).toBe("en");
  expect(document.title).toContain("translator");

  cleanup();
  open("#/");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/^Technical Japanese/);
  fireEvent.click(screen.getByRole("button", { name: "Ver en español" }));
  expect(document.documentElement.lang).toBe("es");
});

it("changes every text to Japanese, and remembers it", () => {
  open("#/nlp");
  fireEvent.click(screen.getByRole("button", { name: "日本語で表示" }));
  expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("技術日本語");
  expect(screen.getByRole("button", { name: "ダークテーマ" })).toBeTruthy();
  expect(document.documentElement.lang).toBe("ja");

  cleanup();
  open("#/");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/^技術文書/);
});

it("has a button for each of the other languages", () => {
  open("#/about");
  const codes = () =>
    [...document.querySelectorAll(".round-buttons [lang]")].map((button) => button.textContent);
  expect(codes()).toEqual(["EN", "JA"]);
  fireEvent.click(screen.getByRole("button", { name: "日本語で表示" }));
  expect(codes()).toEqual(["ES", "EN"]);
});
