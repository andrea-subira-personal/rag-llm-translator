import { useRef, useState } from "react";
import { deleteDocument } from "../../services/documentService";
import { ApiError, errorMessage } from "../../services/httpClient";
import ErrorMessage from "./ErrorMessage";

interface Props {
  document: { id: string; filename: string };
  onDeleted: () => void;
}

export default function DeleteButton({ document, onDeleted }: Props) {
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
        Borrar texto procesado
      </button>
      <dialog ref={dialog} aria-label="Confirmar borrado">
        <h2>¿Borrar «{document.filename}»?</h2>
        <p>
          Se eliminarán el archivo original, la traducción, el glosario y la memoria de este texto.
          No se puede deshacer.
        </p>
        {error && <ErrorMessage text={error} />}
        <div className="actions">
          <button className="secondary" autoFocus onClick={() => dialog.current?.close()}>
            Cancelar
          </button>
          <button className="danger" disabled={deleting} onClick={confirm}>
            {deleting ? "Borrando…" : "Borrar"}
          </button>
        </div>
      </dialog>
    </>
  );
}
