import type { DocumentSummary } from "@as-tra/bff/contract";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import DocumentList from "./DocumentList";

function documents(newest: number): DocumentSummary[] {
  return Array.from({ length: newest }, (_, index) => ({
    id: String(newest - index),
    filename: `texto-${newest - index}.txt`,
    created_at: "2026-01-01T10:00:00",
    status: "done",
    can_resume: true,
    stage: "",
    done: 0,
    total: 0,
    error: "",
    words: 0,
    segments: 1,
    flagged: 0,
  }));
}

const titles = () => screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);

beforeEach(() => {
  localStorage.clear();
  Element.prototype.scrollIntoView = vi.fn(); // jsdom does not have it
});
afterEach(cleanup);

it("shows 5 texts per page and returns to the first one when a text is uploaded", async () => {
  const { rerender } = render(<DocumentList documents={documents(7)} onChanged={vi.fn()} />);
  expect(titles()).toHaveLength(5);

  await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
  expect(titles()).toEqual(["texto-2.txt", "texto-1.txt"]);

  rerender(<DocumentList documents={documents(8)} onChanged={vi.fn()} />);
  expect(titles()[0]).toBe("texto-8.txt");
});
