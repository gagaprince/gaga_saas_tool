"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadImage } from "./image";

export interface SourceImage {
  file: File | null;
  img: HTMLImageElement | null;
  url: string;
  width: number;
  height: number;
  load: (files: File[]) => Promise<void>;
  reset: () => void;
}

/** 单图源：管理 File、HTMLImageElement 与预览 ObjectURL 的生命周期 */
export function useSourceImage(): SourceImage {
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (!url.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(url);
  }, [url]);

  const load = useCallback(async (files: File[]) => {
    const next = files[0];
    if (!next) return;
    const image = await loadImage(next);
    setFile(next);
    setImg(image);
    setUrl(image.src);
  }, []);

  const reset = useCallback(() => {
    setFile(null);
    setImg(null);
    setUrl("");
  }, []);

  return {
    file,
    img,
    url,
    width: img?.naturalWidth ?? 0,
    height: img?.naturalHeight ?? 0,
    load,
    reset,
  };
}

export interface GeneratedImage {
  blob: Blob;
  url: string;
}

/** 生成图：异步构建 Blob 并自动回收上一次的 ObjectURL */
export function useGeneratedImage(
  enabled: boolean,
  build: () => Promise<Blob>,
  deps: unknown[],
): GeneratedImage | null {
  const [result, setResult] = useState<GeneratedImage | null>(null);
  const urlRef = useRef("");

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    build()
      .then((blob) => {
        if (cancelled) return;
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        const objectUrl = URL.createObjectURL(blob);
        urlRef.current = objectUrl;
        setResult({ blob, url: objectUrl });
      })
      .catch(() => {
        if (!cancelled) setResult(null);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    return () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  return result;
}
