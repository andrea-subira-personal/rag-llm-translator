import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import ThemeToggle from "./ThemeToggle";

const systemIsDark = (matches: boolean) =>
  vi.stubGlobal("matchMedia", () => ({ matches }) as MediaQueryList);
const current = () => document.documentElement.dataset.theme;

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("starts with the theme of the system", () => {
  systemIsDark(false);
  render(<ThemeToggle />);
  expect(current()).toBe("light");
});

it("changes the theme and remembers it", async () => {
  systemIsDark(true);
  render(<ThemeToggle />);
  await userEvent.click(screen.getByRole("button", { name: "Tema de día" }));
  expect(current()).toBe("light");

  cleanup();
  render(<ThemeToggle />);
  expect(current()).toBe("light");
  expect(screen.getByRole("button", { name: "Tema de noche" })).toBeTruthy();
});
