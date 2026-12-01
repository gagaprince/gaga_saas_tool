"use client";

import { useEffect, useMemo, useState } from "react";
import { ErrorText, Field, Panel, StatGrid, inputClass } from "@/components/ui/tool-ui";
import { validateIdCard } from "@/lib/calc";

export default function IdValidatorTool() {
  const [id, setId] = useState("");
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setNow(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const result = useMemo(
    () => (id.trim() && now !== null ? validateIdCard(id, now) : null),
    [id, now],
  );

  return (
    <div className="flex flex-col gap-5">
      <Panel title="身份证号">
        <Field label="输入 18 位身份证号（仅做格式与校验位验证，不查询真实身份）">
          <input
            value={id}
            onChange={(e) => setId(e.target.value)}
            maxLength={18}
            placeholder="例如 11010519491231002X"
            className={`${inputClass} w-full max-w-md font-mono tracking-wider`}
          />
        </Field>
      </Panel>
      {result && !result.valid && <ErrorText message={result.reason ?? "校验未通过"} />}
      {result?.valid && (
        <Panel title="校验通过，可解析信息">
          <StatGrid
            items={[
              { label: "校验结果", value: "合法" },
              { label: "签发地区", value: result.province ?? "—" },
              { label: "出生日期", value: result.birthday ?? "—" },
              { label: "性别", value: result.gender ?? "—" },
              { label: "周岁", value: result.age ?? "—" },
            ]}
          />
          <p className="text-xs text-zinc-400">
            校验基于 GB 11643 校验位算法与地区码表，仅判断号码结构是否合法，不代表真实存在或身份信息核验，号码也不会离开浏览器。
          </p>
        </Panel>
      )}
    </div>
  );
}
