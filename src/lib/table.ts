/**
 * CSV / 表格处理纯函数库：RFC 4180 解析、分隔符探测、编码识别与表格统计。
 */

export const CSV_DELIMITERS = [",", ";", "\t", "|"] as const;
export type CsvDelimiter = (typeof CSV_DELIMITERS)[number] | string;

export const DELIMITER_LABEL: Record<string, string> = {
  ",": "逗号 ,",
  ";": "分号 ;",
  "\t": "制表符 Tab",
  "|": "竖线 |",
};

export function stripBom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

/** 根据首行各分隔符命中次数猜测分隔符，并列结构越明显得分越高 */
export function detectDelimiter(text: string): string {
  const firstLine = stripBom(text).split(/\r?\n/, 1)[0] ?? "";
  let best = ",";
  let bestScore = 0;
  for (const delimiter of CSV_DELIMITERS) {
    const score = firstLine.split(delimiter).length - 1;
    if (score > bestScore) {
      bestScore = score;
      best = delimiter;
    }
  }
  return best;
}

/** RFC 4180 风格解析：支持双引号包裹、转义引号 ""、字段内换行与回车 */
export function parseCsv(text: string, delimiter?: string): string[][] {
  const source = stripBom(text);
  const sep = delimiter ?? detectDelimiter(source);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  const pushField = () => {
    row.push(field);
    field = "";
  };
  const pushRow = () => {
    pushField();
    rows.push(row);
    row = [];
  };

  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (inQuotes) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === sep) {
      pushField();
    } else if (char === "\n") {
      pushRow();
    } else if (char === "\r") {
      if (source[i + 1] === "\n") i += 1;
      pushRow();
    } else {
      field += char;
    }
  }
  if (field.length > 0 || row.length > 0) pushRow();
  return rows;
}

function escapeField(value: string, delimiter: string): string {
  if (/[",\r\n]/.test(value) || value.includes(delimiter)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function serializeCsv(rows: string[][], delimiter = ","): string {
  return rows
    .map((row) => row.map((cell) => escapeField(cell ?? "", delimiter)).join(delimiter))
    .join("\r\n");
}

export interface TableModel {
  headers: string[];
  rows: string[][];
  /** 每行实际列数与表头列数不一致的行号（1 起，含表头偏移） */
  raggedRows: number[];
}

export function toTableModel(matrix: string[][]): TableModel {
  const columnCount = Math.max(0, ...matrix.map((row) => row.length));
  const [headerRow, ...body] = matrix;
  const headers = Array.from(
    { length: columnCount },
    (_, index) => headerRow?.[index] ?? `列 ${index + 1}`,
  );
  const rows = body.map((row) =>
    Array.from({ length: columnCount }, (_, index) => row[index] ?? ""),
  );
  const raggedRows = matrix
    .map((row, index) => (row.length !== columnCount ? index + 1 : -1))
    .filter((line) => line > 0);
  return { headers, rows, raggedRows };
}

/* ---------------- 编码识别 ---------------- */

export interface EncodingInfo {
  encoding: string;
  bom: string | null;
  note: string;
}

export function detectEncoding(buffer: ArrayBuffer): EncodingInfo {
  const bytes = new Uint8Array(buffer);
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return { encoding: "UTF-8", bom: "EF BB BF", note: "带 UTF-8 BOM，Excel 打开中文不乱码" };
  }
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return { encoding: "UTF-16 LE", bom: "FF FE", note: "Windows 系统导出的 Unicode 文本" };
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return { encoding: "UTF-16 BE", bom: "FE FF", note: "大端序 Unicode 文本" };
  }
  try {
    new TextDecoder("utf-8", { fatal: true }).decode(buffer);
    return { encoding: "UTF-8", bom: null, note: "无 BOM 的标准 UTF-8" };
  } catch {
    return {
      encoding: "GBK / GB18030",
      bom: null,
      note: "非 UTF-8 字节序列，按中文 Windows 默认编码判定，建议转成 UTF-8",
    };
  }
}

export function decodeBuffer(buffer: ArrayBuffer, info: EncodingInfo): string {
  const label = info.encoding.startsWith("UTF-16")
    ? info.encoding === "UTF-16 BE"
      ? "utf-16be"
      : "utf-16le"
    : info.encoding === "GBK / GB18030"
      ? "gbk"
      : "utf-8";
  return new TextDecoder(label).decode(buffer);
}

/* ---------------- JSON 扁平化与互转 ---------------- */

export function flattenObject(
  input: Record<string, unknown>,
  prefix = "",
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(input)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object") {
      if (Array.isArray(value) && value.every((item) => typeof item !== "object")) {
        result[path] = value.join(", ");
      } else if (Array.isArray(value) || typeof value === "object") {
        Object.assign(result, flattenObject(value as Record<string, unknown>, path));
      }
    } else {
      result[path] = value === null || value === undefined ? "" : String(value);
    }
  }
  return result;
}

export function jsonToRows(input: unknown): { headers: string[]; rows: string[][] } {
  const list = Array.isArray(input)
    ? input
    : Array.isArray((input as Record<string, unknown>)?.data)
      ? ((input as Record<string, unknown>).data as unknown[])
      : [input];
  const flatList = list.map((item) =>
    flattenObject((item ?? {}) as Record<string, unknown>),
  );
  const headers = [...new Set(flatList.flatMap((item) => Object.keys(item)))];
  const rows = flatList.map((item) => headers.map((header) => item[header] ?? ""));
  return { headers, rows };
}

export function rowsToJson(headers: string[], rows: string[][]): Record<string, string>[] {
  return rows.map((row) =>
    Object.fromEntries(headers.map((header, index) => [header, row[index] ?? ""])),
  );
}

/* ---------------- 列统计 ---------------- */

export interface ColumnStats {
  count: number;
  numericCount: number;
  sum: number;
  avg: number;
  min: number;
  max: number;
  median: number;
}

export function columnStats(values: string[]): ColumnStats {
  const numbers = values
    .filter((value) => value.trim() !== "")
    .map((value) => Number(value.trim().replace(/,/g, "")))
    .filter((value) => Number.isFinite(value));
  const sorted = [...numbers].sort((a, b) => a - b);
  const sum = numbers.reduce((acc, value) => acc + value, 0);
  const middle = Math.floor(sorted.length / 2);
  const median =
    sorted.length === 0
      ? 0
      : sorted.length % 2 === 0
        ? (sorted[middle - 1] + sorted[middle]) / 2
        : sorted[middle];
  return {
    count: values.filter((value) => value.trim() !== "").length,
    numericCount: numbers.length,
    sum,
    avg: numbers.length ? sum / numbers.length : 0,
    min: numbers.length ? sorted[0] : 0,
    max: numbers.length ? sorted[sorted.length - 1] : 0,
    median,
  };
}

export function shuffleRows<T>(rows: T[]): T[] {
  const result = [...rows];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
