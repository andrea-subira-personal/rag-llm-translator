import { type DragEvent, useState } from "react";
import { ACCEPTED_FORMATS } from "../../services/uploadService";

/** The banner also opens the file picker of this input. */
export const FILE_INPUT_ID = "document-file";

interface Props {
  uploading: boolean;
  onFile: (file: File) => void;
}

export default function DropZone({ uploading, onFile }: Props) {
  const [dragging, setDragging] = useState(false);

  function send(files: FileList | null) {
    const file = files?.[0];
    if (file && !uploading) onFile(file);
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    send(event.dataTransfer.files);
  }

  return (
    <label
      className={dragging ? "drop over" : "drop"}
      onDragOver={(event) => {
        event.preventDefault(); // without this, the browser opens the file instead of dropping it
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <input
        id={FILE_INPUT_ID}
        type="file"
        accept={ACCEPTED_FORMATS}
        disabled={uploading}
        onChange={(event) => {
          send(event.target.files);
          event.target.value = ""; // allows choosing the same file again
        }}
      />
      <strong>{uploading ? "Subiendo…" : "Sube el texto que quieres traducir"}</strong>
      <span>
        Elige un archivo o arrástralo aquí: PDF con texto, Word, Excel o TXT, máximo 50 MB
      </span>
    </label>
  );
}
