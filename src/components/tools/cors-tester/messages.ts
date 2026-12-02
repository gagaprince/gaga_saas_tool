import type { Locale } from "@/i18n/config";

/** 工具级多语言文案：zh-CN/en/ja/ko 手工维护，zh-TW 由 scripts/i18n-zh-tw.mjs 自动生成 */
export interface CorsTesterMessages {
  targetTitle: string;
  urlLabel: string;
  methodLabel: string;
  withCredentials: string;
  testing: string;
  startTest: string;
  resultTitle: string;
  okMessage: string;
  httpErrorMessage: string;
  networkErrorMessage: string;
  networkErrorGeneric: string;
  allowOriginMissing: string;
  snippetTitle: string;
  snippetLabel: string;
  guideTitle: string;
  guide1: string;
  guide2: string;
  guide3: string;
  guide4: string;
}

const zhCN: CorsTesterMessages = {
  targetTitle: "测试目标",
  urlLabel: "目标 URL",
  methodLabel: "方法",
  withCredentials: "携带 Cookie",
  testing: "测试中…",
  startTest: "发起测试",
  resultTitle: "测试结果",
  okMessage: "请求成功，目标站点允许当前页面跨域访问",
  httpErrorMessage: "请求到达服务器但返回 HTTP {status}，这是业务错误而非 CORS 拦截",
  networkErrorMessage: "请求失败：{detail}。若目标确实在线，通常是缺少 CORS 响应头被浏览器拦截，或网络/DNS 不可达",
  networkErrorGeneric: "请求失败，可能是 CORS 限制或网络问题",
  allowOriginMissing: "响应中未检测到 Access-Control-Allow-Origin（简单请求可能仍可读取）",
  snippetTitle: "可复制的 fetch 代码",
  snippetLabel: "随参数实时生成",
  guideTitle: "CORS 原理速查",
  guide1: "· CORS 是浏览器的同源策略，Postman / 服务端请求不受限制，拦截只发生在浏览器页面中。",
  guide2: "· 服务端通过 Access-Control-Allow-Origin 声明允许的来源，带 Cookie 时不能使用通配符 *。",
  guide3: "· 自定义头或 PUT/DELETE 会触发 OPTIONS 预检请求，服务端需正确响应 Access-Control-Allow-Methods/Headers。",
  guide4: "· 本工具从当前页面发起真实请求，结果反映你浏览器中的实际跨域表现。",
};

const en: CorsTesterMessages = {
  targetTitle: "Test target",
  urlLabel: "Target URL",
  methodLabel: "Method",
  withCredentials: "Send cookies",
  testing: "Testing…",
  startTest: "Run test",
  resultTitle: "Test result",
  okMessage: "The request succeeded; the target allows cross-origin access from this page",
  httpErrorMessage: "The request reached the server but returned HTTP {status}; this is a business error, not a CORS block",
  networkErrorMessage: "Request failed: {detail}. If the target is online, the browser likely blocked it for missing CORS headers, or the network/DNS is unreachable",
  networkErrorGeneric: "Request failed, possibly due to CORS restrictions or a network issue",
  allowOriginMissing: "No Access-Control-Allow-Origin header detected in the response (simple requests may still be readable)",
  snippetTitle: "Copyable fetch snippet",
  snippetLabel: "Generated live from the current options",
  guideTitle: "CORS cheat sheet",
  guide1: "· CORS is the browser's same-origin policy; Postman / server-side requests are unrestricted, and blocking only happens in browser pages.",
  guide2: "· Servers declare allowed origins via Access-Control-Allow-Origin; a wildcard * cannot be used together with cookies.",
  guide3: "· Custom headers or PUT/DELETE trigger an OPTIONS preflight; the server must answer Access-Control-Allow-Methods/Headers correctly.",
  guide4: "· This tool sends a real request from the current page, so the result reflects your browser's actual cross-origin behavior.",
};

const ja: CorsTesterMessages = {
  targetTitle: "テスト対象",
  urlLabel: "対象 URL",
  methodLabel: "メソッド",
  withCredentials: "Cookie を送信",
  testing: "テスト中…",
  startTest: "テスト実行",
  resultTitle: "テスト結果",
  okMessage: "リクエスト成功。対象サイトは現在のページからのオリジン間アクセスを許可しています",
  httpErrorMessage: "リクエストはサーバーに到達しましたが HTTP {status} が返りました。CORS ブロックではなく業務エラーです",
  networkErrorMessage: "リクエスト失敗：{detail}。対象がオンラインなら、CORS ヘッダー不足でブラウザにブロックされたか、ネットワーク/DNS に到達できない可能性があります",
  networkErrorGeneric: "リクエスト失敗。CORS 制限またはネットワーク問題の可能性があります",
  allowOriginMissing: "レスポンスに Access-Control-Allow-Origin が見つかりません（単純リクエストは読み取れる場合があります）",
  snippetTitle: "コピー用 fetch コード",
  snippetLabel: "パラメータからリアルタイム生成",
  guideTitle: "CORS 早わかり",
  guide1: "・CORS はブラウザの同一オリジンポリシーです。Postman / サーバー側リクエストには制限がなく、ブロックはブラウザページでのみ発生します。",
  guide2: "・サーバーは Access-Control-Allow-Origin で許可オリジンを宣言します。Cookie 付きではワイルドカード * は使えません。",
  guide3: "・カスタムヘッダーや PUT/DELETE は OPTIONS プリフライトを発生させ、サーバーは Access-Control-Allow-Methods/Headers を正しく返す必要があります。",
  guide4: "・このツールは現在のページから実リクエストを送るため、結果はあなたのブラウザでの実際のオリジン間挙動を反映します。",
};

const ko: CorsTesterMessages = {
  targetTitle: "테스트 대상",
  urlLabel: "대상 URL",
  methodLabel: "메서드",
  withCredentials: "Cookie 포함",
  testing: "테스트 중…",
  startTest: "테스트 실행",
  resultTitle: "테스트 결과",
  okMessage: "요청 성공. 대상 사이트가 현재 페이지의 교차 출처 접근을 허용합니다",
  httpErrorMessage: "요청이 서버에 도달했지만 HTTP {status}가 반환되었습니다. CORS 차단이 아닌 비즈니스 오류입니다",
  networkErrorMessage: "요청 실패: {detail}. 대상이 온라인이라면 CORS 응답 헤더 누락으로 브라우저가 차단했거나 네트워크/DNS에 도달할 수 없을 가능성이 있습니다",
  networkErrorGeneric: "요청 실패. CORS 제한 또는 네트워크 문제일 수 있습니다",
  allowOriginMissing: "응답에서 Access-Control-Allow-Origin이 감지되지 않았습니다(단순 요청은 여전히 읽을 수 있음)",
  snippetTitle: "복사 가능한 fetch 코드",
  snippetLabel: "현재 옵션으로 실시간 생성",
  guideTitle: "CORS 핵심 정리",
  guide1: "· CORS는 브라우저의 동일 출처 정책입니다. Postman/서버 측 요청은 제한되지 않으며 차단은 브라우저 페이지에서만 발생합니다.",
  guide2: "· 서버는 Access-Control-Allow-Origin으로 허용 출처를 선언하며 Cookie를 포함할 때는 와일드카드 *를 사용할 수 없습니다.",
  guide3: "· 사용자 정의 헤더나 PUT/DELETE는 OPTIONS 사전 요청을 트리거하며 서버는 Access-Control-Allow-Methods/Headers를 올바르게 응답해야 합니다.",
  guide4: "· 이 도구는 현재 페이지에서 실제 요청을 보내므로 결과는 브라우저의 실제 교차 출처 동작을 반영합니다.",
};

// __AUTO_ZH_TW_START__ (auto-generated by scripts/i18n-zh-tw.mjs — do not edit)
const zhTW: CorsTesterMessages = {
  "targetTitle": "測試目標",
  "urlLabel": "目標 URL",
  "methodLabel": "方法",
  "withCredentials": "攜帶 Cookie",
  "testing": "測試中…",
  "startTest": "發起測試",
  "resultTitle": "測試結果",
  "okMessage": "請求成功，目標站點允許當前頁面跨域訪問",
  "httpErrorMessage": "請求到達服務器但返回 HTTP {status}，這是業務錯誤而非 CORS 攔截",
  "networkErrorMessage": "請求失敗：{detail}。若目標確實在線，通常是缺少 CORS 響應頭被瀏覽器攔截，或網絡/DNS 不可達",
  "networkErrorGeneric": "請求失敗，可能是 CORS 限制或網絡問題",
  "allowOriginMissing": "響應中未檢測到 Access-Control-Allow-Origin（簡單請求可能仍可讀取）",
  "snippetTitle": "可複製的 fetch 代碼",
  "snippetLabel": "隨參數實時生成",
  "guideTitle": "CORS 原理速查",
  "guide1": "· CORS 是瀏覽器的同源策略，Postman / 服務端請求不受限制，攔截只發生在瀏覽器頁面中。",
  "guide2": "· 服務端通過 Access-Control-Allow-Origin 聲明允許的來源，帶 Cookie 時不能使用通配符 *。",
  "guide3": "· 自定義頭或 PUT/DELETE 會觸發 OPTIONS 預檢請求，服務端需正確響應 Access-Control-Allow-Methods/Headers。",
  "guide4": "· 本工具從當前頁面發起真實請求，結果反映你瀏覽器中的實際跨域表現。"
};
// __AUTO_ZH_TW_END__

export const corsTesterMessages: Record<Locale, CorsTesterMessages> = {
  "zh-CN": zhCN,
  "zh-TW": zhTW,
  en,
  ja,
  ko,
};
