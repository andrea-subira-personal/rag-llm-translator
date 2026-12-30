import type { QualityViewData } from "@as-tra/bff/contract";
import { useTexts } from "../../i18n/language";

export default function TermResults({ results }: { results: QualityViewData["terms"] }) {
  const { found, respected, failed } = results;
  const { quality, term: termLabel, of, location } = useTexts();

  return (
    <section>
      <h3>{quality.required}</h3>
      {found === 0 ? (
        <p className="muted">{quality.noneRequired}</p>
      ) : (
        <p>
          {quality.respectedIn} <strong>{respected}</strong> {of} <strong>{found}</strong>{" "}
          {quality.occurrences(Math.floor((100 * respected) / found))}
        </p>
      )}
      {failed.length > 0 && (
        <div className="panel scroll">
          <table>
            <thead>
              <tr>
                <th>{termLabel}</th>
                <th>{quality.shouldBe}</th>
                <th>{quality.respected}</th>
                <th>{quality.whereItFails}</th>
              </tr>
            </thead>
            <tbody>
              {failed.map((term) => (
                <tr key={term.term}>
                  <td lang="ja">{term.term}</td>
                  <td>{term.meaning}</td>
                  <td>
                    {term.respected} {of} {term.found}
                  </td>
                  <td className="muted">{location(term.locations)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
