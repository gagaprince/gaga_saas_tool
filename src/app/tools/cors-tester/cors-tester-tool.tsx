"use client";

import { useState } from "react";
import { ActionButton, CopyButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";

interface TestOutcome {
  ok: boolean;
  status?: number;
  message: string;
  headers?: string;
}

export default function CorsTesterTool() {
  const [url, setUrl] = useState("https://httpbin.org/get");
  const [method, setMethod] = useState("GET");
  const [credentials, setCredentials] = useState(false);
  const [outcome, setOutcome] = useState<TestOutcome | null>(null);
  const [testing, setTesting] = useState(false);

  const snippet = `fetch("${url || "https://example.com/api"}", {
  method: "${method}",
  credentials: "${credentials ? "include" : "same-origin"}",
})
  .then((res) => {
    if (!res.ok) throw new Error("HTTP " + res.status);
    return res.text();
  })
  .then(console.log)
  .catch(console.error);`;

  const runTest = async () => {
    if (!url.trim()) return;
    setTesting(true);
    setOutcome(null);
    try {
      const response = await fetch(url, {
        method,
        credentials: credentials ? "include" : "same-origin",
      });
      const allowOrigin = response.headers.get("access-control-allow-origin");
      setOutcome({
        ok: response.ok,
        status: response.status,
        message: response.ok
          ? "请求成功，目标站点允许当前页面跨域访问"
          : `请求到达服务器但返回 HTTP ${response.status}，这是业务错误而非 CORS 拦截`,
        headers: allowOrigin
          ? `Access-Control-Allow-Origin: ${allowOrigin}`
          : "响应中未检测到 Access-Control-Allow-Origin（简单请求可能仍可读取）",
      });
    } catch (err) {
      setOutcome({
        ok: false,
        message:
          err instanceof Error
            ? `请求失败：${err.message}。若目标确实在线，通常是缺少 CORS 响应头被浏览器拦截，或网络/DNS 不可达`
            : "请求失败，可能是 CORS 限制或网络问题",
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel title="测试目标">
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex flex-1 flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            目标 URL
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://api.example.com/data"
              className="rounded-md border border-zinc-200 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            方法
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="rounded-md border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
            >
              {["GET", "POST", "PUT", "DELETE", "OPTIONS", "HEAD"].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 pb-2 text-sm text-zinc-600 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={credentials}
              onChange={(e) => setCredentials(e.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            携带 Cookie
          </label>
          <ActionButton variant="primary" disabled={testing} onClick={runTest}>
            {testing ? "测试中…" : "发起测试"}
          </ActionButton>
        </div>
      </Panel>

      {outcome && (
        <Panel title="测试结果">
          <p
            className={`rounded-md border px-3 py-2 text-sm ${
              outcome.ok
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                : "border-red-200 bg-red-50 text-red-600 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400"
            }`}
          >
            {outcome.status ? `HTTP ${outcome.status} ｜ ` : ""}
            {outcome.message}
          </p>
          {outcome.headers && (
            <p className="font-mono text-xs text-zinc-500">{outcome.headers}</p>
          )}
        </Panel>
      )}

      <Panel title="可复制的 fetch 代码" actions={<CopyButton text={snippet} />}>
        <ToolTextarea
          label="随参数实时生成"
          value={snippet}
          readOnly
          onChange={() => undefined}
          className="min-h-44 font-mono"
        />
      </Panel>

      <Panel title="CORS 原理速查">
        <ul className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
          <li>· CORS 是浏览器的同源策略，Postman / 服务端请求不受限制，拦截只发生在浏览器页面中。</li>
          <li>· 服务端通过 <code className="font-mono">Access-Control-Allow-Origin</code> 声明允许的来源，带 Cookie 时不能使用通配符 *。</li>
          <li>· 自定义头或 PUT/DELETE 会触发 OPTIONS 预检请求，服务端需正确响应 <code className="font-mono">Access-Control-Allow-Methods/Headers</code>。</li>
          <li>· 本工具从当前页面发起真实请求，结果反映你浏览器中的实际跨域表现。</li>
        </ul>
      </Panel>
    </div>
  );
}
