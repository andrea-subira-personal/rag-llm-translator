import type { VocabularyEntry } from "@as-tra/bff/contract";
import type { Texts } from "../../i18n/es";
import { useTexts } from "../../i18n/language";
import Paginated from "../../shared/components/Paginated";
import "./glossary.css";

const VISIBLE_LOCATIONS = 3;

function describeLocations(locations: string[], texts: Texts): string {
  const visible = locations.slice(0, VISIBLE_LOCATIONS).map(texts.location).join(", ");
  const hidden = locations.length - VISIBLE_LOCATIONS;
  return hidden > 0 ? texts.andMore(visible, hidden) : visible;
}

export default function GlossaryView({ glossary }: { glossary: VocabularyEntry[] }) {
  const texts = useTexts();
  const t = texts.glossary;

  if (glossary.length === 0) {
    return <p className="muted">{t.empty}</p>;
  }

  return (
    <>
      <p className="muted">{t.summary(glossary.length)}</p>
      <Paginated items={glossary}>
        {(visible) => (
          <div className="panel scroll">
            <table>
              <thead>
                <tr>
                  <th>{t.word}</th>
                  <th>{t.reading}</th>
                  <th>{t.meaning}</th>
                  <th>{texts.times}</th>
                  <th>{t.where}</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((entry) => (
                  <tr key={entry.term}>
                    <td lang="ja" className="term">
                      {entry.term}
                    </td>
                    <td lang="ja">{entry.reading}</td>
                    <td>
                      {entry.meaning || t.noMeaning}
                      {entry.fixed && <strong className="fixed">{t.fixed}</strong>}
                    </td>
                    <td>{entry.count}</td>
                    <td className="muted">{describeLocations(entry.locations, texts)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Paginated>
    </>
  );
}
