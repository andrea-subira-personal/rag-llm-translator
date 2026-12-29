/** Data that the BFF and the UI exchange. It is the only file of the BFF that the UI can import. */

import type { components } from "./types/api.ts";

type Schemas = components["schemas"];

export type DocumentSummary = Schemas["DocumentSummary"];
export type UnfinishedDocument = Schemas["UnfinishedDocument"];
export type ReviewDocument = Schemas["ReviewDocument"];
export type FinishedDocument = Schemas["FinishedDocument"];
export type VocabularyEntry = Schemas["VocabularyEntry"];
export type Translation = Schemas["Translation"];
export type TermReviewRequest = Schemas["TermReview"];
export type QualityReport = Schemas["QualityReport"];
export type Stage = DocumentSummary["stage"];
export type Level = Schemas["SegmentToReview"]["level"];

/** The contents only arrive once they are ready, so `status` tells which fields exist. */
export type DocumentDetail = UnfinishedDocument | ReviewDocument | FinishedDocument;

export interface SegmentToReview {
  index: number;
  level: Level;
  reasons: string[];
  location: string;
  original: string;
  text: string;
}

export interface FailedTerm {
  term: string;
  meaning: string;
  found: number;
  respected: number;
  locations: string;
}

export interface TermWithVariants {
  term: string;
  variants: { text: string; count: number; locations: string }[];
}

export interface QualityViewData {
  segments: SegmentToReview[];
  terms: { found: number; respected: number; failed: FailedTerm[] };
  /** null: not analysed yet */
  consistency: { analysed: number; terms: TermWithVariants[] } | null;
}
