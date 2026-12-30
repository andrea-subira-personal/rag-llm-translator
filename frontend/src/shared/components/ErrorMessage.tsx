import { useTexts } from "../../i18n/language";

export default function ErrorMessage({ text }: { text: string }) {
  const { fromServer } = useTexts();

  return (
    <p className="error" role="alert">
      {fromServer(text)}
    </p>
  );
}
