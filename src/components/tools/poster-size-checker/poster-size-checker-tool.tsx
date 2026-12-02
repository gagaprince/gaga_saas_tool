"use client";

import { Panel } from "@/components/ui/tool-ui";
import {
  FileMeta,
  ImageDropzone,
} from "@/components/ui/image-ui";
import { formatBytes } from "@/lib/image";
import { useSourceImage } from "@/lib/use-source-image";
import { formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";
import { posterSizeCheckerMessages } from "./messages";

const SPEC_DIMENSIONS = [
  { width: 800, height: 800 },
  { width: 790, height: 0 },
  { width: 1080, height: 1920 },
  { width: 900, height: 383 },
  { width: 1080, height: 1440 },
  { width: 1080, height: 1080 },
  { width: 2480, height: 3508 },
];

export default function PosterSizeCheckerTool() {
  const { locale } = useI18n();
  const m = posterSizeCheckerMessages[locale];
  const source = useSourceImage();

  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} hint={m.dropzoneHint} />;
  }

  const { width, height } = source;
  const ratio = width / height;

  const check = (spec: (typeof SPEC_DIMENSIONS)[number]): boolean => {
    if (spec.height === 0) return width >= spec.width;
    return width >= spec.width && height >= spec.height;
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.infoTitle}>
        <FileMeta
          name={source.file.name}
          width={width}
          height={height}
          size={source.file.size}
        />
        <p className="text-sm text-zinc-600 dark:text-zinc-300">
          {formatMessage(m.ratioInfo, {
            ratio: (height / width).toFixed(3),
            value: ratio.toFixed(3),
            size: formatBytes(source.file.size),
          })}
        </p>
      </Panel>

      <Panel title={m.specTitle}>
        <div className="overflow-auto rounded-md border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-zinc-50 text-left text-zinc-500 dark:bg-zinc-950/60 dark:text-zinc-400">
                <th className="px-4 py-2 font-medium">{m.colUsage}</th>
                <th className="px-4 py-2 font-medium">{m.colSize}</th>
                <th className="px-4 py-2 font-medium">{m.colNote}</th>
                <th className="px-4 py-2 font-medium">{m.colResult}</th>
              </tr>
            </thead>
            <tbody>
              {SPEC_DIMENSIONS.map((spec, index) => {
                const passed = check(spec);
                return (
                  <tr key={m.specNames[index]} className="border-t border-zinc-100 dark:border-zinc-800">
                    <td className="px-4 py-2 text-zinc-800 dark:text-zinc-200">{m.specNames[index]}</td>
                    <td className="px-4 py-2 font-mono text-zinc-600 dark:text-zinc-300">
                      {spec.width} × {spec.height === 0 ? m.anySize : spec.height}
                    </td>
                    <td className="px-4 py-2 text-xs text-zinc-400">{m.specNotes[index]}</td>
                    <td className="px-4 py-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          passed
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                            : "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400"
                        }`}
                      >
                        {passed ? m.passed : m.failed}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
