"use client";

import { useEffect, useMemo, useState } from "react";
import { ActionButton, ErrorText, Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { downloadText } from "@/lib/file";
import { useI18n } from "@/i18n/locale-provider";
import { qrcodeGeneratorMessages } from "./messages";

type ContentType = "text" | "url" | "wifi" | "mail" | "tel";
type ErrorLevel = "L" | "M" | "Q" | "H";


export default function QrcodeGeneratorTool() {
  const { locale } = useI18n();
  const m = qrcodeGeneratorMessages[locale];
  const tabs: { id: ContentType; name: string }[] = [
    { id: "text", name: m.tabText },
    { id: "url", name: m.tabUrl },
    { id: "wifi", name: m.tabWifi },
    { id: "mail", name: m.tabMail },
    { id: "tel", name: m.tabTel },
  ];
  const [type, setType] = useState<ContentType>("url");
  const [text, setText] = useState("https://example.com");
  const [ssid, setSsid] = useState("MyWiFi");
  const [password, setPassword] = useState("");
  const [encryption, setEncryption] = useState("WPA");
  const [mail, setMail] = useState("hello@example.com");
  const [subject, setSubject] = useState("");
  const [tel, setTel] = useState("13800138000");
  const [size, setSize] = useState(320);
  const [level, setLevel] = useState<ErrorLevel>("M");
  const [dark, setDark] = useState("#000000");
  const [light, setLight] = useState("#ffffff");
  const [dataUrl, setDataUrl] = useState("");
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");

  const content = useMemo(() => {
    switch (type) {
      case "url":
      case "text":
        return text;
      case "wifi":
        return `WIFI:T:${encryption};S:${ssid};P:${password};H:false;;`;
      case "mail":
        return `mailto:${mail}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
      case "tel":
        return `tel:${tel}`;
    }
  }, [type, text, ssid, password, encryption, mail, subject, tel]);

  useEffect(() => {
    if (!content.trim()) return;
    let cancelled = false;
    const options = { width: size, margin: 2, errorCorrectionLevel: level, color: { dark, light } };
    import("qrcode")
      .then((mod) =>
        Promise.all([
          mod.default.toDataURL(content, options),
          mod.default.toString(content, { ...options, type: "svg" }),
        ]),
      )
      .then(([png, svgText]) => {
        if (cancelled) return;
        setDataUrl(png);
        setSvg(svgText);
        setError("");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setDataUrl("");
        setSvg("");
        setError(err instanceof Error ? err.message : m.errorFallback);
      });
    return () => {
      cancelled = true;
    };
  }, [content, size, level, dark, light]);

  const safeDataUrl = content.trim() ? dataUrl : "";
  const safeSvg = content.trim() ? svg : "";
  const safeError = content.trim() ? error : "";

  const downloadSvg = () => {
    if (!safeSvg) return;
    downloadText(safeSvg, "qrcode.svg");
  };

  const downloadPng = () => {
    if (!safeDataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = "qrcode.png";
    link.click();
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel title={m.contentTitle}>
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setType(tab.id)}
              className={`rounded-md border px-3.5 py-1.5 text-sm transition-colors ${
                type === tab.id
                  ? "border-brand bg-brand text-white"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-brand/50 hover:text-brand dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              {tab.name}
            </button>
          ))}
        </div>

        {(type === "text" || type === "url") && (
          <Field label={type === "url" ? m.urlLabel : m.anyTextLabel}>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              spellCheck={false}
              className="min-h-28 w-full resize-y rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm outline-none focus:border-brand/50 focus:bg-white dark:border-zinc-700 dark:bg-zinc-950/50 dark:text-zinc-100"
            />
          </Field>
        )}
        {type === "wifi" && (
          <div className="flex flex-col gap-3">
            <Field label={m.ssidLabel}><input value={ssid} onChange={(e) => setSsid(e.target.value)} className={inputClass} /></Field>
            <Field label={m.passwordLabel}><input value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} /></Field>
            <Field label={m.encryptionLabel}>
              <select value={encryption} onChange={(e) => setEncryption(e.target.value)} className={inputClass}>
                <option>WPA</option>
                <option>WEP</option>
                <option value="nopass">{m.noPassword}</option>
              </select>
            </Field>
          </div>
        )}
        {type === "mail" && (
          <div className="flex flex-col gap-3">
            <Field label={m.mailLabel}><input value={mail} onChange={(e) => setMail(e.target.value)} className={inputClass} /></Field>
            <Field label={m.subjectLabel}><input value={subject} onChange={(e) => setSubject(e.target.value)} className={inputClass} /></Field>
          </div>
        )}
        {type === "tel" && (
          <Field label={m.telLabel}><input value={tel} onChange={(e) => setTel(e.target.value)} className={inputClass} /></Field>
        )}

        <div className="flex flex-wrap items-end gap-4">
          <Field label={m.sizeLabel}>
            <select value={size} onChange={(e) => setSize(Number(e.target.value))} className={inputClass}>
              {[192, 256, 320, 512].map((value) => <option key={value} value={value}>{value}px</option>)}
            </select>
          </Field>
          <Field label={m.levelLabel}>
            <select value={level} onChange={(e) => setLevel(e.target.value as ErrorLevel)} className={inputClass}>
              <option value="L">L（7%）</option>
              <option value="M">M（15%）</option>
              <option value="Q">Q（25%）</option>
              <option value="H">H（30%）</option>
            </select>
          </Field>
          <Field label={m.darkLabel}><input type="color" value={dark} onChange={(e) => setDark(e.target.value)} className="h-9 w-16 cursor-pointer rounded border border-zinc-200 dark:border-zinc-700" /></Field>
          <Field label={m.lightLabel}><input type="color" value={light} onChange={(e) => setLight(e.target.value)} className="h-9 w-16 cursor-pointer rounded border border-zinc-200 dark:border-zinc-700" /></Field>
        </div>
        {safeError && <ErrorText message={safeError} />}
      </Panel>

      <Panel title={m.previewTitle}>
        <div className="flex min-h-64 items-center justify-center rounded-md border border-dashed border-zinc-200 p-4 dark:border-zinc-700">
          {safeDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={safeDataUrl} alt={m.qrcodeAlt} width={size} height={size} className="h-auto w-full max-w-72 rounded bg-white" />
          ) : (
            <p className="text-sm text-zinc-400">{m.emptyHint}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <ActionButton variant="primary" onClick={downloadPng} disabled={!safeDataUrl}>{m.downloadPng}</ActionButton>
          <ActionButton onClick={downloadSvg} disabled={!safeSvg}>{m.downloadSvg}</ActionButton>
        </div>
        <p className="text-xs text-zinc-400">{m.note}</p>
      </Panel>
    </div>
  );
}
