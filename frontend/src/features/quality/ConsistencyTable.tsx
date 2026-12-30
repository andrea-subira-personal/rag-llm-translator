import type { QualityViewData } from "@as-tra/bff/contract";
import { useTexts } from "../../i18n/language";

interface Props {
  consistency: NonNullable<QualityViewData["consistency"]>;
}

export default function ConsistencyTable({ consistency }: Props) {
  const { analysed, terms } = consistency;
  const { quality, term, location } = useTexts();

  if (analysed === 0) {
    return (
      <section>
        <h3>{quality.variants}</h3>
        <p className="muted">{quality.nothingToCompare}</p>
      </section>
    );
  }

  return (
    <section>
      <h3>{quality.variants}</h3>
      <p className="muted">{quality.analysed(terms.length, analysed)}</p>
      {terms.length > 0 && (
        <div className="panel scroll">
          <table>
            <thead>
              <tr>
                <th>{term}</th>
                <th>{quality.translationsFound}</th>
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
                          ×{variant.count}, {location(variant.locations)}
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
