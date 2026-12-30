import { type ReactNode, useRef, useState } from "react";
import { useTexts } from "../../i18n/language";
import "./paginated.css";

export interface PageSizes {
  /** From smallest to largest. The first one is the default. */
  options: [number, ...number[]];
  /** Where the browser keeps the choice. Lists with the same key share it. */
  storageKey: string;
}

const ENTRY_SIZES: PageSizes = { options: [10, 20, 50], storageKey: "as-tra.pageSize" };

function savedSize({ options, storageKey }: PageSizes): number {
  const size = Number(localStorage.getItem(storageKey));
  return options.includes(size) ? size : options[0];
}

interface Props<T> {
  items: T[];
  sizes?: PageSizes;
  /** What the list contains, for the size selector. */
  itemName?: string;
  /** Draws the visible items. `start` is the position of the first one in the whole list. */
  children: (visible: T[], start: number) => ReactNode;
}

/** Shows a list in pages. The chosen size is kept in the browser. */
export default function Paginated<T>({ items, sizes = ENTRY_SIZES, itemName, children }: Props<T>) {
  const { pages, of } = useTexts();

  const top = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(() => savedSize(sizes));
  const [selectedPage, setPage] = useState(0);

  const pageCount = Math.ceil(items.length / size);
  // The list may have become shorter: deleting its last item can leave a page empty
  const page = Math.max(0, Math.min(selectedPage, pageCount - 1));
  const start = page * size;
  const end = Math.min(start + size, items.length);

  function changeSize(newSize: number) {
    localStorage.setItem(sizes.storageKey, String(newSize));
    setSize(newSize);
    setPage(Math.floor(start / newSize)); // the first visible item is still on the page
  }

  function goTo(newPage: number) {
    setPage(newPage);
    top.current?.scrollIntoView();
  }

  return (
    <div ref={top} className="paginated">
      {children(items.slice(start, end), start)}
      {items.length > sizes.options[0] && (
        <div className="pagination" role="group" aria-label={pages.label}>
          <label>
            {pages.perPage(itemName ?? pages.itemName)}
            <select value={size} onChange={(event) => changeSize(Number(event.target.value))}>
              {sizes.options.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <span className="muted" role="status">
            {start + 1}–{end} {of} {items.length}
          </span>
          <div className="actions">
            <button className="secondary" disabled={page === 0} onClick={() => goTo(page - 1)}>
              {pages.previous}
            </button>
            <button
              className="secondary"
              disabled={page >= pageCount - 1}
              onClick={() => goTo(page + 1)}
            >
              {pages.next}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
