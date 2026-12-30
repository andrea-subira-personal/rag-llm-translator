import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Paginated from "./Paginated";

const numbers = (count: number) => Array.from({ length: count }, (_, index) => index + 1);

function show(count: number) {
  render(
    <Paginated items={numbers(count)}>
      {(visible, start) => (
        <p data-testid="list">
          {start}: {visible.join(" ")}
        </p>
      )}
    </Paginated>,
  );
}

const status = () => screen.getByRole("status").textContent;
const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const choose = (size: string) => userEvent.selectOptions(screen.getByRole("combobox"), size);

beforeEach(() => {
  localStorage.clear();
  Element.prototype.scrollIntoView = vi.fn(); // jsdom does not have it
});
afterEach(cleanup);

it("moves between pages and stops at both ends", async () => {
  show(25);
  expect(status()).toBe("1–10 de 25");
  expect(button("Anterior").disabled).toBe(true);

  await userEvent.click(button("Siguiente"));
  await userEvent.click(button("Siguiente"));
  expect(status()).toBe("21–25 de 25");
  expect(screen.getByTestId("list").textContent).toBe("20: 21 22 23 24 25");
  expect(button("Siguiente").disabled).toBe(true);
});

it("offers 10, 20 or 50 and keeps the first visible item when the size changes", async () => {
  show(120);
  expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["10", "20", "50"]);
  await userEvent.click(button("Siguiente"));
  await userEvent.click(button("Siguiente"));
  await choose("20");
  expect(status()).toBe("21–40 de 120");
  await choose("50");
  expect(status()).toBe("1–50 de 120");
});

it("remembers the size for the next list", async () => {
  show(60);
  await choose("50");
  cleanup();
  show(60);
  expect(status()).toBe("1–50 de 60");
});

it("has no controls when everything fits in the smallest page", () => {
  show(10);
  expect(screen.queryByRole("group")).toBeNull();
});

it("goes back a page when the last one becomes empty", async () => {
  const list = (count: number) => (
    <Paginated items={numbers(count)}>{(visible) => <p>{visible.join(" ")}</p>}</Paginated>
  );
  const { rerender } = render(list(21));
  await userEvent.click(button("Siguiente"));
  await userEvent.click(button("Siguiente"));
  expect(status()).toBe("21–21 de 21");
  rerender(list(20));
  expect(status()).toBe("11–20 de 20");
});
