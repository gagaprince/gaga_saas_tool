import type { Locale } from "@/i18n/config";
import type { IdRejectCode } from "@/lib/calc";

/** 工具级多语言文案：zh-CN/en/ja/ko 手工维护，zh-TW 由 scripts/i18n-zh-tw.mjs 自动生成 */
export interface IdValidatorMessages {
  inputTitle: string;
  inputLabel: string;
  placeholder: string;
  reason: Record<IdRejectCode, string>;
  genericError: string;
  resultTitle: string;
  resultLabel: string;
  validValue: string;
  provinceLabel: string;
  birthdayLabel: string;
  genderLabel: string;
  male: string;
  female: string;
  ageLabel: string;
  note: string;
  province: Record<string, string>;
}

const provinceZh: Record<string, string> = {
  "11": "北京", "12": "天津", "13": "河北", "14": "山西", "15": "内蒙古",
  "21": "辽宁", "22": "吉林", "23": "黑龙江", "31": "上海", "32": "江苏",
  "33": "浙江", "34": "安徽", "35": "福建", "36": "江西", "37": "山东",
  "41": "河南", "42": "湖北", "43": "湖南", "44": "广东", "45": "广西",
  "46": "海南", "50": "重庆", "51": "四川", "52": "贵州", "53": "云南",
  "54": "西藏", "61": "陕西", "62": "甘肃", "63": "青海", "64": "宁夏",
  "65": "新疆", "71": "台湾", "81": "香港", "82": "澳门",
};

const zhCN: IdValidatorMessages = {
  inputTitle: "身份证号",
  inputLabel: "输入 18 位身份证号（仅做格式与校验位验证，不查询真实身份）",
  placeholder: "例如 11010519491231002X",
  reason: {
    format: "格式不符：需为 18 位（最后一位可为 X）",
    province: "前两位地区码不存在",
    birthday: "出生日期不合法",
    checksum: "校验位不正确，号码可能有误",
  },
  genericError: "校验未通过",
  resultTitle: "校验通过，可解析信息",
  resultLabel: "校验结果",
  validValue: "合法",
  provinceLabel: "签发地区",
  birthdayLabel: "出生日期",
  genderLabel: "性别",
  male: "男",
  female: "女",
  ageLabel: "周岁",
  note: "校验基于 GB 11643 校验位算法与地区码表，仅判断号码结构是否合法，不代表真实存在或身份信息核验，号码也不会离开浏览器。",
  province: provinceZh,
};

const en: IdValidatorMessages = {
  inputTitle: "ID card number",
  inputLabel: "Enter an 18-digit Chinese ID card number (format and checksum only; no real identity lookup)",
  placeholder: "e.g. 11010519491231002X",
  reason: {
    format: "Bad format: it must be 18 digits (the last may be X)",
    province: "The leading two-digit region code does not exist",
    birthday: "The birth date is invalid",
    checksum: "Incorrect check digit; the number may be wrong",
  },
  genericError: "Validation failed",
  resultTitle: "Validation passed; parsed information",
  resultLabel: "Validation result",
  validValue: "Valid",
  provinceLabel: "Issuing region",
  birthdayLabel: "Birth date",
  genderLabel: "Gender",
  male: "Male",
  female: "Female",
  ageLabel: "Age",
  note: "Validation uses the GB 11643 check-digit algorithm and region code table. It only checks whether the number structure is valid, not whether it really exists or belongs to a real person, and the number never leaves the browser.",
  province: {
    "11": "Beijing", "12": "Tianjin", "13": "Hebei", "14": "Shanxi", "15": "Inner Mongolia",
    "21": "Liaoning", "22": "Jilin", "23": "Heilongjiang", "31": "Shanghai", "32": "Jiangsu",
    "33": "Zhejiang", "34": "Anhui", "35": "Fujian", "36": "Jiangxi", "37": "Shandong",
    "41": "Henan", "42": "Hubei", "43": "Hunan", "44": "Guangdong", "45": "Guangxi",
    "46": "Hainan", "50": "Chongqing", "51": "Sichuan", "52": "Guizhou", "53": "Yunnan",
    "54": "Tibet", "61": "Shaanxi", "62": "Gansu", "63": "Qinghai", "64": "Ningxia",
    "65": "Xinjiang", "71": "Taiwan", "81": "Hong Kong", "82": "Macau",
  },
};

const ja: IdValidatorMessages = {
  inputTitle: "ID カード番号",
  inputLabel: "18桁の中国 ID カード番号を入力（形式とチェックディジット検証のみ。実在確認は行いません）",
  placeholder: "例 11010519491231002X",
  reason: {
    format: "形式不一致：18桁必要です（最後の桁は X も可）",
    province: "先頭2桁の地域コードが存在しません",
    birthday: "生年月日が無効です",
    checksum: "チェックディジットが正しくなく、番号に誤りがある可能性があります",
  },
  genericError: "検証に合格しませんでした",
  resultTitle: "検証合格。解析できる情報",
  resultLabel: "検証結果",
  validValue: "有効",
  provinceLabel: "発行地域",
  birthdayLabel: "生年月日",
  genderLabel: "性別",
  male: "男性",
  female: "女性",
  ageLabel: "満年齢",
  note: "GB 11643 のチェックディジット算法と地域コード表に基づき、番号構造の妥当性のみを判定します。実在や本人確認を意味するものではなく、番号がブラウザの外に出ることもありません。",
  province: {
    "11": "北京", "12": "天津", "13": "河北省", "14": "山西省", "15": "内モンゴル",
    "21": "遼寧省", "22": "吉林省", "23": "黒竜江省", "31": "上海", "32": "江蘇省",
    "33": "浙江省", "34": "安徽省", "35": "福建省", "36": "江西省", "37": "山東省",
    "41": "河南省", "42": "湖北省", "43": "湖南省", "44": "広東省", "45": "広西",
    "46": "海南省", "50": "重慶", "51": "四川省", "52": "貴州省", "53": "雲南省",
    "54": "チベット", "61": "陝西省", "62": "甘粛省", "63": "青海省", "64": "寧夏",
    "65": "新疆", "71": "台湾", "81": "香港", "82": "マカオ",
  },
};

const ko: IdValidatorMessages = {
  inputTitle: "신분증 번호",
  inputLabel: "18자리 중국 신분증 번호를 입력하세요(형식 및 검증 숫자 확인만 수행하며 실제 신원을 조회하지 않습니다)",
  placeholder: "예: 11010519491231002X",
  reason: {
    format: "형식 불일치: 18자리여야 합니다(마지막 자리는 X 가능)",
    province: "앞 두 자리 지역 코드가 존재하지 않습니다",
    birthday: "생년월일이 유효하지 않습니다",
    checksum: "검증 숫자가 올바르지 않아 번호가 잘못되었을 수 있습니다",
  },
  genericError: "검증을 통과하지 못했습니다",
  resultTitle: "검증 통과, 해석 가능한 정보",
  resultLabel: "검증 결과",
  validValue: "유효",
  provinceLabel: "발급 지역",
  birthdayLabel: "생년월일",
  genderLabel: "성별",
  male: "남성",
  female: "여성",
  ageLabel: "만 나이",
  note: "GB 11643 검증 숫자 알고리즘과 지역 코드표를 기반으로 번호 구조가 합법적인지만 판단하며 실제 존재나 신원 정보를 확인하지 않고 번호가 브라우저를 벗어나지 않습니다.",
  province: {
    "11": "베이징", "12": "톈진", "13": "허베이", "14": "산시", "15": "내몽골",
    "21": "랴오닝", "22": "지린", "23": "헤이룽장", "31": "상하이", "32": "장쑤",
    "33": "저장", "34": "안후이", "35": "푸젠", "36": "장시", "37": "산둥",
    "41": "허난", "42": "후베이", "43": "후난", "44": "광둥", "45": "광시",
    "46": "하이난", "50": "충칭", "51": "쓰촨", "52": "구이저우", "53": "윈난",
    "54": "티베트", "61": "산시성", "62": "간쑤", "63": "칭하이", "64": "닝샤",
    "65": "신장", "71": "대만", "81": "홍콩", "82": "마카오",
  },
};

// __AUTO_ZH_TW_START__ (auto-generated by scripts/i18n-zh-tw.mjs — do not edit)
const zhTW: IdValidatorMessages = {
  "inputTitle": "身份證號",
  "inputLabel": "輸入 18 位身份證號（僅做格式與校驗位驗證，不查詢真實身份）",
  "placeholder": "例如 11010519491231002X",
  "reason": {
    "format": "格式不符：需為 18 位（最後一位可為 X）",
    "province": "前兩位地區碼不存在",
    "birthday": "出生日期不合法",
    "checksum": "校驗位不正確，號碼可能有誤"
  },
  "genericError": "校驗未通過",
  "resultTitle": "校驗通過，可解析信息",
  "resultLabel": "校驗結果",
  "validValue": "合法",
  "provinceLabel": "簽發地區",
  "birthdayLabel": "出生日期",
  "genderLabel": "性別",
  "male": "男",
  "female": "女",
  "ageLabel": "週歲",
  "note": "校驗基於 GB 11643 校驗位算法與地區碼錶，僅判斷號碼結構是否合法，不代表真實存在或身份信息核驗，號碼也不會離開瀏覽器。",
  "province": {
    "11": "北京",
    "12": "天津",
    "13": "河北",
    "14": "山西",
    "15": "內蒙古",
    "21": "遼寧",
    "22": "吉林",
    "23": "黑龍江",
    "31": "上海",
    "32": "江蘇",
    "33": "浙江",
    "34": "安徽",
    "35": "福建",
    "36": "江西",
    "37": "山東",
    "41": "河南",
    "42": "湖北",
    "43": "湖南",
    "44": "廣東",
    "45": "廣西",
    "46": "海南",
    "50": "重慶",
    "51": "四川",
    "52": "貴州",
    "53": "雲南",
    "54": "西藏",
    "61": "陝西",
    "62": "甘肅",
    "63": "青海",
    "64": "寧夏",
    "65": "新疆",
    "71": "臺灣",
    "81": "香港",
    "82": "澳門"
  }
};
// __AUTO_ZH_TW_END__

export const idValidatorMessages: Record<Locale, IdValidatorMessages> = {
  "zh-CN": zhCN,
  "zh-TW": zhTW,
  en,
  ja,
  ko,
};
