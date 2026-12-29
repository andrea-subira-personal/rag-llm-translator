import type { QualityViewData } from "@as-tra/bff/contract";

export default function TermResults({ results }: { results: QualityViewData["terms"] }) {
  const { found, respected, failed } = results;

  return (
    <section>
      <h3>Términos exigidos</h3>
      {found === 0 ? (
        <p className="muted">
          En este texto no aparece ningún término fijado ni del glosario general.
        </p>
      ) : (
        <p>
          Se han respetado en <strong>{respected}</strong> de <strong>{found}</strong> apariciones (
          {Math.floor((100 * respected) / found)} %).
        </p>
      )}
      {failed.length > 0 && (
        <div className="panel scroll">
          <table>
            <thead>
              <tr>
                <th>Término</th>
                <th>Debería ser</th>
                <th>Respetado</th>
                <th>Dónde falla</th>
              </tr>
            </thead>
            <tbody>
              {failed.map((term) => (
                <tr key={term.term}>
                  <td lang="ja">{term.term}</td>
                  <td>{term.meaning}</td>
                  <td>
                    {term.respected} de {term.found}
                  </td>
                  <td className="muted">{term.locations}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
