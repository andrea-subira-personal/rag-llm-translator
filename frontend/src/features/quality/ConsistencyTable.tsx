import type { QualityViewData } from "@as-tra/bff/contract";

interface Props {
  consistency: NonNullable<QualityViewData["consistency"]>;
}

export default function ConsistencyTable({ consistency }: Props) {
  const { analysed, terms } = consistency;

  if (analysed === 0) {
    return (
      <section>
        <h3>Términos con varias traducciones</h3>
        <p className="muted">Ningún término se repite lo suficiente para compararlo.</p>
      </section>
    );
  }

  return (
    <section>
      <h3>Términos con varias traducciones</h3>
      <p className="muted">
        {terms.length} de {analysed} términos repetidos analizados. Es orientativo: puede ser
        correcto según el contexto o un error del análisis.
      </p>
      {terms.length > 0 && (
        <div className="panel scroll">
          <table>
            <thead>
              <tr>
                <th>Término</th>
                <th>Traducciones encontradas</th>
              </tr>
            </thead>
            <tbody>
              {terms.map((usage) => (
                <tr key={usage.term}>
                  <td lang="ja">{usage.term}</td>
                  <td>
                    {usage.variants.map((variant) => (
                      <p key={variant.text}>
                        {variant.text}{" "}
                        <small>
                          ×{variant.count}, {variant.locations}
                        </small>
                      </p>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
