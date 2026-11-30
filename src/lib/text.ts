export interface TextStats {
  totalChars: number;
  charsNoSpaces: number;
  chineseChars: number;
  englishWords: number;
  numbers: number;
  punctuation: number;
  lines: number;
  paragraphs: number;
}

const HAN_RE = /[一-鿿]/g;
const EN_WORD_RE = /[a-zA-Z]+(?:['-][a-zA-Z]+)*/g;
const NUMBER_RE = /\d+(?:\.\d+)?/g;

export function analyzeText(text: string): TextStats {
  const chineseChars = text.match(HAN_RE)?.length ?? 0;
  const englishWords = text.match(EN_WORD_RE)?.length ?? 0;
  const numbers = text.match(NUMBER_RE)?.length ?? 0;
  const charsNoSpaces = text.replace(/\s/g, "").length;
  const punctuation = (text.match(/[，。！？；：、""''（）《》【】…—,.!?;:'"()\[\]{}\-/_]/g) ?? []).length;
  const lines = text.length === 0 ? 0 : text.split(/\r?\n/).length;
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length;

  return {
    totalChars: text.length,
    charsNoSpaces,
    chineseChars,
    englishWords,
    numbers,
    punctuation,
    lines,
    paragraphs,
  };
}

export function shuffleArray<T>(input: T[]): T[] {
  const result = [...input];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export type DiffLineType = "added" | "removed" | "same";

export interface DiffLine {
  type: DiffLineType;
  text: string;
  leftNo: number | null;
  rightNo: number | null;
}

export function diffLines(left: string, right: string): DiffLine[] {
  const a = left.split(/\r?\n/);
  const b = right.split(/\r?\n/);
  const dp: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      dp[i][j] =
        a[i] === b[j]
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  let leftNo = 0;
  let rightNo = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      leftNo += 1;
      rightNo += 1;
      result.push({ type: "same", text: a[i], leftNo, rightNo });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      leftNo += 1;
      result.push({ type: "removed", text: a[i], leftNo, rightNo: null });
      i += 1;
    } else {
      rightNo += 1;
      result.push({ type: "added", text: b[j], leftNo: null, rightNo });
      j += 1;
    }
  }
  while (i < a.length) {
    leftNo += 1;
    result.push({ type: "removed", text: a[i], leftNo, rightNo: null });
    i += 1;
  }
  while (j < b.length) {
    rightNo += 1;
    result.push({ type: "added", text: b[j], leftNo: null, rightNo });
    j += 1;
  }
  return result;
}

export interface KeywordCount {
  keyword: string;
  count: number;
  density: number;
}

const STOP_WORDS = new Set([
  "的", "了", "是", "在", "和", "与", "或", "也", "都", "就", "还",
  "有", "我", "你", "他", "她", "它", "们", "这", "那", "个", "把",
  "被", "让", "给", "对", "为", "到", "从", "向", "于", "及", "等",
]);

export function keywordDensity(text: string, limit = 30): KeywordCount[] {
  const counts = new Map<string, number>();
  let total = 0;

  const english = text.toLowerCase().match(/[a-z0-9][a-z09.'-]*/g) ?? [];
  for (const word of english) {
    if (word.length < 2) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
    total += 1;
  }

  const segments = text.match(/[一-鿿]+/g) ?? [];
  for (const segment of segments) {
    for (let i = 0; i < segment.length - 1; i++) {
      const gram = segment.slice(i, i + 2);
      if (STOP_WORDS.has(gram[0]) && STOP_WORDS.has(gram[1])) continue;
      counts.set(gram, (counts.get(gram) ?? 0) + 1);
      total += 1;
    }
  }

  return [...counts.entries()]
    .map(([keyword, count]) => ({
      keyword,
      count,
      density: total === 0 ? 0 : count / total,
    }))
    .filter((item) => item.count >= 2)
    .sort((a, b) => b.count - a.count || a.keyword.localeCompare(b.keyword))
    .slice(0, limit);
}
