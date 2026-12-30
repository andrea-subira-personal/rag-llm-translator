import type { VocabularyEntry } from "@as-tra/bff/contract";
import Paginated from "../../shared/components/Paginated";
import "./glossary.css";

const VISIBLE_LOCATIONS = 3;

function describeLocations(locations: string[]): string {
  const visible = locations.slice(0, VISIBLE_LOCATIONS).join(", ");
  const hidden = locations.length - VISIBLE_LOCATIONS;
  return hidden > 0 ? `${visible} y ${hidden} más` : visible;
}

export default function GlossaryView({ glossary }: { glossary: VocabularyEntry[] }) {
  if (glossary.length === 0) {
    return <p className="muted">No se ha encontrado vocabulario relevante en este texto.</p>;
  }

  return (
    <>
      <p className="muted">
        {glossary.length} palabras de este texto, en orden de aparición. Las fijadas se han exigido
        al traducir; las demás son de consulta y su significado lo propone el modelo.
      </p>
      <Paginated items={glossary}>
        {(visible) => (
          <div className="panel scroll">
            <table>
              <thead>
                <tr>
                  <th>Palabra</th>
                  <th>Lectura</th>
                  <th>Significado</th>
                  <th>Veces</th>
                  <th>Dónde</th>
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
                      {entry.meaning || "Sin significado"}
                      {entry.fixed && <strong className="fixed">Fijado</strong>}
                    </td>
                    <td>{entry.count}</td>
                    <td className="muted">{describeLocations(entry.locations)}</td>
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
