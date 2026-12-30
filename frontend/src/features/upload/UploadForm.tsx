import { useState } from "react";
import { useTexts } from "../../i18n/language";
import { errorMessage } from "../../services/httpClient";
import { uploadDocument } from "../../services/uploadService";
import ErrorMessage from "../../shared/components/ErrorMessage";
import DropZone from "./DropZone";
import "./upload.css";

export default function UploadForm({ onUploaded }: { onUploaded: () => void }) {
  const texts = useTexts().upload;

  const [uploading, setUploading] = useState(false);
  const [reviewTerms, setReviewTerms] = useState(true);
  const [error, setError] = useState("");

  async function upload(file: File) {
    setError("");
    setUploading(true);
    try {
      await uploadDocument(file, reviewTerms);
      onUploaded();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setUploading(false);
    }
  }

  return (
    <>
      {error && <ErrorMessage text={error} />}
      <DropZone uploading={uploading} onFile={upload} />
      <label className="option">
        <input
          type="checkbox"
          checked={reviewTerms}
          onChange={(event) => setReviewTerms(event.target.checked)}
        />
        {texts.reviewTerms}
      </label>
    </>
  );
}
