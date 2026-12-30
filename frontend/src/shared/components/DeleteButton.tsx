import { useRef, useState } from "react";
import { useTexts } from "../../i18n/language";
import { deleteDocument } from "../../services/documentService";
import { ApiError, errorMessage } from "../../services/httpClient";
import ErrorMessage from "./ErrorMessage";

interface Props {
  document: { id: string; filename: string };
  onDeleted: () => void;
}

export default function DeleteButton({ document, onDeleted }: Props) {
  const { remove } = useTexts();

  const dialog = useRef<HTMLDialogElement>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  function open() {
    setError("");
    dialog.current?.showModal();
  }

  async function confirm() {
    setDeleting(true);
    setError("");
    try {
      await deleteDocument(document.id);
    } catch (cause) {
      // 404: it was already deleted, for example in another tab
      if (!(cause instanceof ApiError && cause.status === 404)) {
        setError(errorMessage(cause));
        setDeleting(false);
        return;
      }
    }
    dialog.current?.close();
    onDeleted();
  }

  return (
    <>
      <button className="danger" onClick={open}>
        {remove.button}
      </button>
      <dialog ref={dialog} aria-label={remove.dialog}>
        <h2>{remove.question(document.filename)}</h2>
        <p>{remove.explanation}</p>
        {error && <ErrorMessage text={error} />}
        <div className="actions">
          <button className="secondary" autoFocus onClick={() => dialog.current?.close()}>
            {remove.cancel}
          </button>
          <button className="danger" disabled={deleting} onClick={confirm}>
            {deleting ? remove.deleting : remove.confirm}
          </button>
        </div>
      </dialog>
    </>
  );
}
