import type { Texts } from "./es";
import { locationInEnglish, messageInEnglish } from "./serverMessages";

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export const en: Texts = {
  locale: "en-GB",
  siteTitle: "AS-TRA · Japanese → Spanish translator",
  of: "of",
  loading: "Loading…",
  term: "Term",
  times: "Count",
  andMore: (visible, hidden) => `${visible} and ${hidden} more`,
  fromServer: messageInEnglish,
  location: locationInEnglish,

  site: {
    menu: "Main",
    license: "Code under the MIT licence",
    dayTheme: "Day theme",
    nightTheme: "Night theme",
    title: "Technical Japanese to Spanish, all on your computer",
    summary:
      "It translates manuals and work documents, checks figures and terms, and tells you where to start reviewing.",
    upload: "Upload a document",
  },
  upload: {
    uploading: "Uploading…",
    title: "Upload the text you want to translate",
    hint: "Choose a file or drag it here: PDF with text, Word, Excel or TXT, up to 50 MB",
    reviewTerms: "Review the terms before translating (recommended for long texts)",
  },
  documents: {
    title: "Processed texts",
    itemName: "Texts",
    result: (segments, flagged) =>
      `${plural(segments, "segment", "segments")}, ${flagged} with warnings`,
    termsReady: "The glossary is ready. The terms still need your review.",
    reviewTerms: "Review terms",
    all: "All texts",
    sections: "Sections of the text",
  },
  tabs: {
    traduccion: "Translation",
    original: "Original text",
    glosario: "Glossary",
    memoria: "Translation memory",
    calidad: "Quality",
  },
  actions: {
    word: "Download Word",
    reviewSheet: "Review sheet (Excel)",
    print: "Print",
  },
  remove: {
    button: "Delete processed text",
    dialog: "Confirm deletion",
    question: (filename) => `Delete “${filename}”?`,
    explanation:
      "The original file, the translation, the glossary and the memory of this text will be deleted. This cannot be undone.",
    cancel: "Cancel",
    confirm: "Delete",
    deleting: "Deleting…",
  },
  progress: {
    label: "Progress",
    queued: "Queued…",
    stages: {
      "": "Starting",
      preparing: "Preparing the document",
      glossary: "Creating the glossary",
      translation: "Translating",
      quality: "Checking consistency",
    },
    words: (done, total) => `${done} of ${plural(total, "word", "words")}`,
    segments: (done, total) => `${done} of ${plural(total, "segment", "segments")}`,
  },
  failure: {
    alreadyTranslated: (segments) => `Segments already translated: ${segments}`,
    resume: "Continue",
    retry: "Try again",
  },
  pages: {
    label: "Pagination",
    itemName: "Entries",
    perPage: (itemName) => `${itemName} per page`,
    previous: "Previous",
    next: "Next",
  },
  translation: {
    warning: (text) => `Warning: ${text}`,
    note: (text) => `Note: ${text}`,
  },
  glossary: {
    empty: "No relevant vocabulary was found in this text.",
    summary: (words) =>
      `${plural(words, "word", "words")} from this text, in order of appearance. Fixed words were required in the translation; the others are for reference, and their meaning in Spanish is suggested by the model.`,
    word: "Word",
    reading: "Reading",
    meaning: "Meaning (Spanish)",
    where: "Where",
    noMeaning: "No meaning",
    fixed: "Fixed",
  },
  terms: {
    title: "Review the terms before translating",
    explanation:
      "Tick the ones that must always be translated the same way, and correct their Spanish translation if needed. Fix technical terms rather than everyday words. Verbs are in their dictionary form: write their translation in the infinitive. The most repeated terms come first.",
    fix: "Fix",
    fixTerm: (term) => `Fix ${term}`,
    translation: "Translation (Spanish)",
    translationOf: (term) => `Translation of ${term}`,
    inGeneralGlossary: "Already in your general glossary",
    showMore: (hidden) => `Show more (${hidden})`,
    saved: "Changes saved. You can continue later.",
    save: "Save and continue later",
    translate: (fixed) =>
      fixed === 0
        ? "Translate without fixed terms"
        : `Translate with ${plural(fixed, "fixed term", "fixed terms")}`,
  },
  memory: {
    summary: "Original and translation of this text. They do not affect other texts.",
  },
  quality: {
    summary: "Shows where to start reviewing. It does not guarantee that the rest is correct.",
    segments: "Segments to review",
    noSegments: "No segment has warnings or doubts.",
    levels: {
      high: "Review first",
      medium: "Terms not respected",
      low: "Doubts of the model",
    },
    required: "Required terms",
    noneRequired: "This text contains no fixed terms and none from the general glossary.",
    respectedIn: "Respected in",
    occurrences: (percent) => `occurrences (${percent}%).`,
    shouldBe: "Should be",
    respected: "Respected",
    whereItFails: "Where it fails",
    variants: "Terms with several translations",
    nothingToCompare: "No term is repeated often enough to compare it.",
    analysed: (withVariants, analysed) =>
      `${withVariants} of ${plural(analysed, "repeated term", "repeated terms")} analysed. This is only a guide: it may be correct in context, or a mistake of the analysis.`,
    translationsFound: "Translations found",
    notAnalysed: "This text has not been analysed yet.",
    analyse: "Analyse",
  },
};
