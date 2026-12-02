/**
 * PDF 处理：基于 pdf-lib 的合并、拆分与二维码 PDF，依赖全部动态 import。
 */

export async function getPdfPageCount(file: File): Promise<number> {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.load(await file.arrayBuffer());
  return doc.getPageCount();
}

export async function mergePdf(files: File[]): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const merged = await PDFDocument.create();
  for (const file of files) {
    const source = await PDFDocument.load(await file.arrayBuffer());
    const pages = await merged.copyPages(source, source.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
  }
  const bytes = await merged.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}

/** 解析 "1-3, 5, 8-10" 形式的页码范围，页码从 1 开始，自动去重排序并裁剪到总页数 */
export type PdfRangeErrorCode =
  | "empty"
  | "invalidToken"
  | "startAtOne"
  | "reversed"
  | "outOfRange";

export type PdfRangeError = {
  code: PdfRangeErrorCode;
  token?: string;
  page?: number;
  totalPages?: number;
};

export function parsePageRanges(
  input: string,
  totalPages: number,
): { ranges: [number, number][]; error: PdfRangeError | null } {
  const ranges: [number, number][] = [];
  const tokens = input
    .split(/[,，;；]/)
    .map((token) => token.trim())
    .filter(Boolean);
  if (tokens.length === 0) {
    return { ranges, error: { code: "empty" } };
  }
  for (const token of tokens) {
    const match = token.match(/^(\d+)(?:\s*[-–~]\s*(\d+))?$/);
    if (!match) return { ranges: [], error: { code: "invalidToken", token } };
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;
    if (start < 1 || end < 1) return { ranges: [], error: { code: "startAtOne" } };
    if (end < start) return { ranges: [], error: { code: "reversed", token } };
    if (start > totalPages) {
      return {
        ranges: [],
        error: { code: "outOfRange", page: start, totalPages },
      };
    }
    ranges.push([start, Math.min(end, totalPages)]);
  }
  return { ranges, error: null };
}

export async function splitPdf(
  file: File,
  ranges: [number, number][],
): Promise<Blob[]> {
  const { PDFDocument } = await import("pdf-lib");
  const source = await PDFDocument.load(await file.arrayBuffer());
  const outputs: Blob[] = [];
  for (const [start, end] of ranges) {
    const doc = await PDFDocument.create();
    const indices = source.getPageIndices().slice(start - 1, end);
    const pages = await doc.copyPages(source, indices);
    pages.forEach((page) => doc.addPage(page));
    const bytes = await doc.save();
    outputs.push(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }));
  }
  return outputs;
}

export type QrPageSize = "a4" | "square";

export async function createQrPdf(
  text: string,
  pageSize: QrPageSize,
  marginRatio = 0.12,
): Promise<Blob> {
  const [{ PDFDocument }, QRCode] = await Promise.all([
    import("pdf-lib"),
    import("qrcode"),
  ]);
  const dataUrl = await QRCode.toDataURL(text, {
    width: 1200,
    margin: 2,
    errorCorrectionLevel: "M",
  });
  const doc = await PDFDocument.create();
  const page =
    pageSize === "a4"
      ? doc.addPage([595.28, 841.89])
      : doc.addPage([420, 420]);
  const { width, height } = page.getSize();
  const side = Math.min(width, height) * (1 - marginRatio * 2);
  const image = await doc.embedPng(dataUrl);
  page.drawImage(image, {
    x: (width - side) / 2,
    y: (height - side) / 2,
    width: side,
    height: side,
  });
  const bytes = await doc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
