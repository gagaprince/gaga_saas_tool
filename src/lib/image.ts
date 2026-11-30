/**
 * 图片处理共享库：全部基于浏览器 Canvas / File API，无网络请求。
 */

export type OutputFormat = "png" | "jpeg" | "webp" | "avif";

export const FORMAT_OPTIONS: { value: OutputFormat; label: string; mime: string }[] = [
  { value: "png", label: "PNG", mime: "image/png" },
  { value: "jpeg", label: "JPG", mime: "image/jpeg" },
  { value: "webp", label: "WebP", mime: "image/webp" },
  { value: "avif", label: "AVIF", mime: "image/avif" },
];

export function mimeOf(format: OutputFormat): string {
  return FORMAT_OPTIONS.find((item) => item.value === format)?.mime ?? "image/png";
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function outputFilename(filename: string, suffix: string, ext: string): string {
  const base = filename.replace(/\.[^.]+$/, "") || "image";
  return `${base}${suffix}.${ext}`;
}

export function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("图片加载失败，请确认文件未损坏"));
    };
    img.src = url;
  });
}

export function revokeImage(img: HTMLImageElement | null): void {
  if (img?.src.startsWith("blob:")) URL.revokeObjectURL(img.src);
}

export function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("图片导出失败"))),
      mime,
      quality,
    );
  });
}

const encodeSupportCache = new Map<string, boolean>();

/** 当前浏览器是否支持把 canvas 编码为指定 MIME 类型 */
export function isEncodeSupported(mime: string): boolean {
  const cached = encodeSupportCache.get(mime);
  if (cached !== undefined) return cached;
  const canvas = createCanvas(2, 2);
  let supported = false;
  try {
    supported = canvas.toDataURL(mime).startsWith(`data:${mime}`);
  } catch {
    supported = false;
  }
  encodeSupportCache.set(mime, supported);
  return supported;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function fileToDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("文件读取失败"));
    reader.readAsDataURL(file);
  });
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [head, base64] = dataUrl.split(",");
  const mime = head.match(/data:(.*?);/)?.[1] ?? "image/png";
  const binary = atob(base64 ?? "");
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new Blob([bytes], { type: mime });
}

/* ---------------- 纯色背景移除（四角泛洪） ---------------- */

export function removeSolidBackground(
  source: HTMLCanvasElement,
  tolerance: number,
): HTMLCanvasElement {
  const ctx = source.getContext("2d");
  if (!ctx) return source;
  const { width, height } = source;
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const visited = new Uint8Array(width * height);
  const queue: number[] = [];
  const corners = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1],
  ];

  const seed = (x: number, y: number) => {
    const index = y * width + x;
    if (visited[index]) return;
    visited[index] = 1;
    queue.push(index);
  };
  corners.forEach(([x, y]) => seed(x, y));

  const ref = [data[0], data[1], data[2]];
  while (queue.length > 0) {
    const index = queue.pop() as number;
    const offset = index * 4;
    const dr = data[offset] - ref[0];
    const dg = data[offset + 1] - ref[1];
    const db = data[offset + 2] - ref[2];
    if (Math.sqrt(dr * dr + dg * dg + db * db) > tolerance) continue;
    data[offset + 3] = 0;
    const x = index % width;
    const y = (index / width) | 0;
    if (x > 0) seed(x - 1, y);
    if (x < width - 1) seed(x + 1, y);
    if (y > 0) seed(x, y - 1);
    if (y < height - 1) seed(x, y + 1);
  }

  const output = createCanvas(width, height);
  output.getContext("2d")?.putImageData(imageData, 0, 0);
  return output;
}

/* ---------------- 主色调提取（4-bit 桶量化） ---------------- */

export interface PaletteColor {
  hex: string;
  rgb: [number, number, number];
  ratio: number;
}

export function extractPalette(
  source: HTMLImageElement | HTMLCanvasElement,
  maxColors = 8,
): PaletteColor[] {
  const sample = createCanvas(96, 96);
  const ctx = sample.getContext("2d");
  if (!ctx) return [];
  ctx.drawImage(source, 0, 0, 96, 96);
  const { data } = ctx.getImageData(0, 0, 96, 96);
  const buckets = new Map<number, { r: number; g: number; b: number; count: number }>();
  let validPixels = 0;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const key = (data[i] & 0xf0) << 8 | (data[i + 1] & 0xf0) | ((data[i + 2] & 0xf0) >> 4);
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.r += data[i];
      bucket.g += data[i + 1];
      bucket.b += data[i + 2];
      bucket.count += 1;
    } else {
      buckets.set(key, { r: data[i], g: data[i + 1], b: data[i + 2], count: 1 });
    }
    validPixels += 1;
  }

  return [...buckets.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, maxColors)
    .map((bucket) => {
      const r = Math.round(bucket.r / bucket.count);
      const g = Math.round(bucket.g / bucket.count);
      const b = Math.round(bucket.b / bucket.count);
      return {
        rgb: [r, g, b] as [number, number, number],
        hex: `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`,
        ratio: validPixels ? bucket.count / validPixels : 0,
      };
    });
}

/* ---------------- EXIF 解析（JPEG APP1 / TIFF） ---------------- */

export interface ExifInfo {
  orientation?: string;
  make?: string;
  model?: string;
  dateTime?: string;
  software?: string;
  exposureTime?: string;
  fNumber?: string;
  iso?: number;
  focalLength?: string;
  width?: number;
  height?: number;
  gps?: { latitude: number; longitude: number; altitude?: number };
}

const ORIENTATION_LABELS: Record<number, string> = {
  1: "正常（无旋转）",
  2: "水平镜像",
  3: "旋转 180°",
  4: "垂直镜像",
  5: "顺时针 270° + 水平镜像",
  6: "顺时针 90°",
  7: "顺时针 90° + 水平镜像",
  8: "顺时针 270°",
};

const TYPE_SIZE: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4 };

interface IfdEntry {
  tag: number;
  type: number;
  count: number;
  valueOffset: number;
  pos: number;
}

export async function parseExif(file: File): Promise<ExifInfo | null> {
  const buffer = await file.arrayBuffer();
  const view = new DataView(buffer);
  if (view.getUint16(0) !== 0xffd8) return null;

  let offset = 2;
  let app1Start = -1;
  while (offset + 4 < view.byteLength) {
    const marker = view.getUint16(offset);
    if (marker === 0xffe1) {
      app1Start = offset + 4;
      break;
    }
    if ((marker & 0xff00) !== 0xff00) break;
    offset += 2 + view.getUint16(offset + 2);
  }
  if (app1Start < 0) return null;
  if (view.getUint32(app1Start) !== 0x45786966) return null;

  const tiffStart = app1Start + 6;
  const littleEndian = view.getUint16(tiffStart) === 0x4949;
  const readU16 = (pos: number) => view.getUint16(pos, littleEndian);
  const readU32 = (pos: number) => view.getUint32(pos, littleEndian);

  const readEntry = (pos: number): IfdEntry => ({
    tag: readU16(pos),
    type: readU16(pos + 2),
    count: readU32(pos + 4),
    valueOffset: readU32(pos + 8),
    pos,
  });

  const entryValuePosition = (entry: IfdEntry): number => {
    const byteLength = (TYPE_SIZE[entry.type] ?? 1) * entry.count;
    return byteLength <= 4 ? entry.pos + 8 : tiffStart + entry.valueOffset;
  };

  const readRational = (pos: number): number => {
    const numerator = readU32(pos);
    const denominator = readU32(pos + 4) || 1;
    return numerator / denominator;
  };

  const readAscii = (entry: IfdEntry): string => {
    const pos = entryValuePosition(entry);
    const bytes: number[] = [];
    for (let i = 0; i < entry.count; i++) {
      const char = view.getUint8(pos + i);
      if (char === 0) break;
      bytes.push(char);
    }
    return new TextDecoder("utf-8").decode(Uint8Array.from(bytes));
  };

  const readNumber = (entry: IfdEntry): number => {
    const pos = entryValuePosition(entry);
    if (entry.type === 3) return readU16(pos);
    if (entry.type === 4 || entry.type === 9) return readU32(pos);
    if (entry.type === 5) return readRational(pos);
    return view.getUint8(pos);
  };

  const walkIfd = (start: number): Record<number, IfdEntry> => {
    const entries: Record<number, IfdEntry> = {};
    const count = readU16(start);
    for (let i = 0; i < count; i++) {
      const entry = readEntry(start + 2 + i * 12);
      entries[entry.tag] = entry;
    }
    return entries;
  };

  const ifd0 = walkIfd(tiffStart + readU32(tiffStart + 4));
  const info: ExifInfo = {};

  if (ifd0[0x010f]) info.make = readAscii(ifd0[0x010f]);
  if (ifd0[0x0110]) info.model = readAscii(ifd0[0x0110]);
  if (ifd0[0x0131]) info.software = readAscii(ifd0[0x0131]);
  if (ifd0[0x0112]) {
    info.orientation = ORIENTATION_LABELS[readNumber(ifd0[0x0112])];
  }
  if (ifd0[0x0132]) {
    info.dateTime = readAscii(ifd0[0x0132]).replace(/^(\d{4}):(\d{2}):(\d{2})/, "$1-$2-$3");
  }

  let exifIfd: Record<number, IfdEntry> = {};
  if (ifd0[0x8769]) {
    exifIfd = walkIfd(tiffStart + ifd0[0x8769].valueOffset);
  }
  if (exifIfd[0x829a]) {
    const seconds = readRational(entryValuePosition(exifIfd[0x829a]));
    info.exposureTime = seconds < 1 ? `1/${Math.round(1 / seconds)} 秒` : `${seconds} 秒`;
  }
  if (exifIfd[0x829d]) {
    info.fNumber = `f/${readRational(entryValuePosition(exifIfd[0x829d])).toFixed(1)}`;
  }
  if (exifIfd[0x8827]) info.iso = readNumber(exifIfd[0x8827]);
  if (exifIfd[0x920a]) {
    info.focalLength = `${readRational(entryValuePosition(exifIfd[0x920a])).toFixed(1)} mm`;
  }
  if (exifIfd[0xa002]) info.width = readNumber(exifIfd[0xa002]);
  if (exifIfd[0xa003]) info.height = readNumber(exifIfd[0xa003]);

  if (ifd0[0x8825]) {
    const gpsIfd = walkIfd(tiffStart + ifd0[0x8825].valueOffset);
    const dms = (entry: IfdEntry | undefined): number | null => {
      if (!entry) return null;
      const pos = entryValuePosition(entry);
      return readRational(pos) + readRational(pos + 8) / 60 + readRational(pos + 16) / 3600;
    };
    const lat = dms(gpsIfd[0x0002]);
    const lng = dms(gpsIfd[0x0004]);
    if (lat !== null && lng !== null) {
      const latRef = gpsIfd[0x0001] ? String.fromCharCode(view.getUint8(entryValuePosition(gpsIfd[0x0001]))) : "N";
      const lngRef = gpsIfd[0x0003] ? String.fromCharCode(view.getUint8(entryValuePosition(gpsIfd[0x0003]))) : "E";
      info.gps = {
        latitude: latRef === "S" ? -lat : lat,
        longitude: lngRef === "W" ? -lng : lng,
      };
      if (gpsIfd[0x0006]) {
        info.gps.altitude = readRational(entryValuePosition(gpsIfd[0x0006]));
      }
    }
  }

  return Object.keys(info).length > 0 ? info : null;
}
