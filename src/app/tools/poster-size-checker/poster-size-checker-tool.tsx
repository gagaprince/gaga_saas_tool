"use client";

import { Panel } from "@/components/ui/tool-ui";
import {
  FileMeta,
  ImageDropzone,
} from "@/components/ui/image-ui";
import { formatBytes } from "@/lib/image";
import { useSourceImage } from "@/lib/use-source-image";

const SPECS = [
  { name: "淘宝 / 京东主图", width: 800, height: 800, note: "正方形，边长 ≥ 800px" },
  { name: "天猫详情页宽图", width: 790, height: 0, note: "宽度 ≥ 790px，高度不限" },
  { name: "抖音 / 视频号竖版封面", width: 1080, height: 1920, note: "9:16 竖版" },
  { name: "微信公众号头条封面", width: 900, height: 383, note: "约 2.35:1" },
  { name: "小红书竖版配图", width: 1080, height: 1440, note: "3:4 竖版" },
  { name: "Instagram 方图", width: 1080, height: 1080, note: "1:1 方图" },
  { name: "A4 印刷尺寸（300 DPI）", width: 2480, height: 3508, note: "印刷清晰度参考" },
];

export default function PosterSizeCheckerTool() {
  const source = useSourceImage();

  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} hint="上传海报或商品主图，自动校验常见平台尺寸" />;
  }

  const { width, height } = source;
  const ratio = width / height;

  const check = (spec: (typeof SPECS)[number]): boolean => {
    if (spec.height === 0) return width >= spec.width;
    return width >= spec.width && height >= spec.height;
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel title="图片信息">
        <FileMeta
          name={source.file.name}
          width={width}
          height={height}
          size={source.file.size}
        />
        <p className="text-sm text-zinc-600 dark:text-zinc-300">
          宽高比 1 : {(height / width).toFixed(3)}（{ratio.toFixed(3)}），文件 {formatBytes(source.file.size)}
        </p>
      </Panel>

      <Panel title="平台规格校验（实际尺寸 ≥ 规格即视为通过）">
        <div className="overflow-auto rounded-md border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-zinc-50 text-left text-zinc-500 dark:bg-zinc-950/60 dark:text-zinc-400">
                <th className="px-4 py-2 font-medium">用途</th>
                <th className="px-4 py-2 font-medium">要求尺寸</th>
                <th className="px-4 py-2 font-medium">说明</th>
                <th className="px-4 py-2 font-medium">结果</th>
              </tr>
            </thead>
            <tbody>
              {SPECS.map((spec) => {
                const passed = check(spec);
                return (
                  <tr key={spec.name} className="border-t border-zinc-100 dark:border-zinc-800">
                    <td className="px-4 py-2 text-zinc-800 dark:text-zinc-200">{spec.name}</td>
                    <td className="px-4 py-2 font-mono text-zinc-600 dark:text-zinc-300">
                      {spec.width} × {spec.height === 0 ? "不限" : spec.height}
                    </td>
                    <td className="px-4 py-2 text-xs text-zinc-400">{spec.note}</td>
                    <td className="px-4 py-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          passed
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                            : "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400"
                        }`}
                      >
                        {passed ? "✓ 通过" : "✗ 不满足"}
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
