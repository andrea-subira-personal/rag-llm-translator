import type { QualityReport, QualityViewData, Translation } from "../contract.ts";

const VISIBLE_LOCATIONS = 4;

/** Places of the original where some segments are, without repeating them: "p. 1, p. 3 y 2 más". */
export function describeLocations(indexes: number[], translations: Translation[]): string {
  const locations = [...new Set(indexes.map((index) => translations[index]?.segment.location))];
  const visible = locations.slice(0, VISIBLE_LOCATIONS).join(", ");
  const hidden = locations.length - VISIBLE_LOCATIONS;
  return hidden > 0 ? `${visible} y ${hidden} más` : visible;
}

/** The API refers to segments by their position. The screen needs their text and location. */
export function toQualityView(report: QualityReport, translations: Translation[]): QualityViewData {
  const sum = (field: "found" | "respected") =>
    report.terms.reduce((total, term) => total + term[field], 0);

  return {
    segments: report.to_review.flatMap(({ index, level, reasons }) => {
      const translation = translations[index];
      if (!translation) return [];
      const { segment, text } = translation;
      return { index, level, reasons, location: segment.location, original: segment.text, text };
    }),
    terms: {
      found: sum("found"),
      respected: sum("respected"),
      failed: report.terms
        .filter((term) => term.failed.length > 0)
        .map(({ term, meaning, found, respected, failed }) => ({
          term,
          meaning,
          found,
          respected,
          locations: describeLocations(failed, translations),
        })),
    },
    consistency: report.consistency && {
      analysed: report.consistency.analysed,
      terms: report.consistency.terms.map(({ term, variants }) => ({
        term,
        variants: variants.map(({ text, segments }) => ({
          text,
          count: segments.length,
          locations: describeLocations(segments, translations),
        })),
      })),
    },
  };
}
