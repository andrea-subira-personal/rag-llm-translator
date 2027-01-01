import type { Texts } from "./es";
import { locationInJapanese, messageInJapanese } from "./serverMessages";

export const ja: Texts = {
  locale: "ja-JP",
  siteTitle: "AS-TRA · 日本語→スペイン語 翻訳ツール",
  of: "/",
  loading: "読み込み中…",
  term: "用語",
  times: "出現回数",
  andMore: (visible, hidden) => `${visible} ほか${hidden}件`,
  fromServer: messageInJapanese,
  location: locationInJapanese,

  site: {
    menu: "メインメニュー",
    license: "ソースコードはMITライセンスで公開",
    dayTheme: "ライトテーマ",
    nightTheme: "ダークテーマ",
    title: "技術文書を日本語からスペイン語へ。すべて自分のPCの中で。",
    summary:
      "マニュアルや業務文書を翻訳し、数値と用語をチェックして、どこから見直せばよいかをお知らせします。",
    upload: "文書をアップロード",
  },
  upload: {
    uploading: "アップロード中…",
    title: "翻訳したい文書をアップロード",
    hint: "ファイルを選択するか、ここにドラッグしてください：テキスト付きPDF、Word、Excel、TXT（50 MBまで）",
    reviewTerms: "翻訳前に用語を確認する（長い文書におすすめ）",
  },
  documents: {
    title: "処理済みの文書",
    itemName: "文書",
    result: (segments, flagged) => `${segments}セグメント、うち警告あり${flagged}件`,
    termsReady: "用語集ができました。用語の確認がまだ済んでいません。",
    reviewTerms: "用語を確認",
    all: "すべての文書",
    sections: "文書のセクション",
  },
  tabs: {
    traduccion: "翻訳",
    original: "原文",
    glosario: "用語集",
    memoria: "翻訳メモリ",
    calidad: "品質",
  },
  actions: {
    word: "Wordをダウンロード",
    reviewSheet: "レビュー用シート（Excel）",
    print: "印刷",
  },
  remove: {
    button: "処理済みの文書を削除",
    dialog: "削除の確認",
    question: (filename) => `「${filename}」を削除しますか？`,
    explanation:
      "この文書の元ファイル、翻訳、用語集、翻訳メモリが削除されます。この操作は取り消せません。",
    cancel: "キャンセル",
    confirm: "削除",
    deleting: "削除中…",
  },
  progress: {
    label: "進捗",
    queued: "順番待ち…",
    stages: {
      "": "開始中",
      preparing: "文書を準備中",
      glossary: "用語集を作成中",
      translation: "翻訳中",
      quality: "訳語の一貫性を確認中",
    },
    words: (done, total) => `${done} / ${total}語`,
    segments: (done, total) => `${done} / ${total}セグメント`,
  },
  failure: {
    alreadyTranslated: (segments) => `翻訳済みのセグメント：${segments}`,
    resume: "続行",
    retry: "再試行",
  },
  pages: {
    label: "ページ送り",
    itemName: "項目",
    perPage: (itemName) => `1ページあたりの${itemName}数`,
    previous: "前へ",
    next: "次へ",
  },
  translation: {
    warning: (text) => `警告：${text}`,
    note: (text) => `注：${text}`,
  },
  glossary: {
    empty: "この文書には該当する語彙が見つかりませんでした。",
    summary: (words) =>
      `この文書に出てくる${words}語を出現順に表示しています。固定した用語は翻訳時に必ず使うよう指定されています。それ以外は参考用で、スペイン語の意味はモデルが提案したものです。`,
    word: "単語",
    reading: "読み",
    meaning: "意味（スペイン語）",
    where: "出現箇所",
    noMeaning: "意味なし",
    fixed: "固定",
  },
  terms: {
    title: "翻訳前に用語を確認",
    explanation:
      "常に同じ訳にしたい用語にチェックを入れ、必要に応じてスペイン語訳を修正してください。日常的な単語ではなく、専門用語を固定するのがおすすめです。動詞は辞書形で表示されるので、訳はスペイン語の不定詞で入力してください。出現回数の多い順に並んでいます。",
    fix: "固定",
    fixTerm: (term) => `「${term}」を固定`,
    translation: "訳語（スペイン語）",
    translationOf: (term) => `「${term}」の訳語`,
    inGeneralGlossary: "共通の用語集に登録済み",
    showMore: (hidden) => `さらに表示（残り${hidden}件）`,
    saved: "変更を保存しました。あとで続きから再開できます。",
    save: "保存してあとで続ける",
    translate: (fixed) => (fixed === 0 ? "用語を固定せずに翻訳" : `${fixed}件の用語を固定して翻訳`),
  },
  memory: {
    summary: "この文書の原文と訳文です。ほかの文書には影響しません。",
  },
  quality: {
    summary:
      "どこから見直せばよいかの目安です。それ以外の部分が正しいことを保証するものではありません。",
    segments: "見直しが必要なセグメント",
    noSegments: "警告や不明点のあるセグメントはありません。",
    levels: {
      high: "優先して確認",
      medium: "指定した訳語の不使用",
      low: "モデルが判断に迷った箇所",
    },
    required: "指定した用語",
    noneRequired: "この文書には、固定した用語も共通の用語集の用語も出てきません。",
    respectedIn: "指定どおりに訳された箇所：",
    occurrences: (percent) => `（${percent}%）`,
    shouldBe: "指定の訳語",
    respected: "使用状況",
    whereItFails: "使われていない箇所",
    variants: "複数の訳がある用語",
    nothingToCompare: "比較できるほど繰り返し出てくる用語はありません。",
    analysed: (withVariants, analysed) =>
      `繰り返し出てくる用語${analysed}件を分析し、${withVariants}件で訳が分かれていました。あくまで目安です。文脈によっては正しい場合や、分析の誤りの場合もあります。`,
    translationsFound: "見つかった訳",
    notAnalysed: "この文書はまだ分析されていません。",
    analyse: "分析する",
  },
};
