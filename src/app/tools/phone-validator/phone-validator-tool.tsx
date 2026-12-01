"use client";

import { useMemo, useState } from "react";
import { ErrorText, Field, Panel, StatGrid, inputClass } from "@/components/ui/tool-ui";
import { validatePhone } from "@/lib/calc";

export default function PhoneValidatorTool() {
  const [phone, setPhone] = useState("");
  const result = useMemo(() => (phone.trim() ? validatePhone(phone) : null), [phone]);

  const formatted = phone.trim().replace(/[\s-]/g, "");

  return (
    <div className="flex flex-col gap-5">
      <Panel title="手机号">
        <Field label="输入中国大陆手机号（11 位）">
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            maxLength={13}
            placeholder="例如 13800138000"
            className={`${inputClass} w-full max-w-md font-mono tracking-wider`}
          />
        </Field>
      </Panel>
      {result && !result.valid && <ErrorText message="格式不合法：需为 1 开头、第二位 3–9 的 11 位数字" />}
      {result?.valid && (
        <Panel title="校验通过">
          <StatGrid
            items={[
              { label: "校验结果", value: "合法号码段" },
              { label: "推测运营商", value: result.carrier ?? "—" },
              { label: "号段（前 3 位）", value: formatted.slice(0, 3) },
              { label: "标准格式", value: `${formatted.slice(0, 3)} ${formatted.slice(3, 7)} ${formatted.slice(7)}` },
            ]}
          />
          <p className="text-xs text-zinc-400">
            运营商根据号段前缀推测，携号转网后可能与实际不符；本工具只做格式校验，不会发送短信或拨打号码。
          </p>
        </Panel>
      )}
    </div>
  );
}
