/**
 * 计算、校验、生活商务类工具的纯函数与静态数据，全部在浏览器本地运行。
 */

export function formatNumber(value: number, fractionDigits = 2, locale: string = "zh-CN"): string {
  if (!Number.isFinite(value)) return "—";
  return value.toLocaleString(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: fractionDigits,
  });
}

/* ---------------- 百分比 ---------------- */

/** 求 base 的 percent%（percent 传 30 表示 30%） */
export function percentOf(percent: number, base: number): number {
  return (base * percent) / 100;
}

/** part 占 whole 的百分比 */
export function whatPercent(part: number, whole: number): number | null {
  if (whole === 0) return null;
  return (part / whole) * 100;
}

/** 从 from 到 to 的变化幅度（百分比，正数为增长，负数为下降） */
export function percentChange(from: number, to: number): number | null {
  if (from === 0) return null;
  return ((to - from) / from) * 100;
}

/* ---------------- 日期 ---------------- */

const DAY_MS = 24 * 60 * 60 * 1000;

export function parseDateInput(value: string): Date | null {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** 两个日期相差的整天数（end - start，可为负） */
export function dateDiffDays(start: Date, end: Date): number {
  return Math.round((end.getTime() - start.getTime()) / DAY_MS);
}

/** 日期加减天数 */
export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getTime());
  next.setDate(next.getDate() + days);
  return next;
}

export function formatDateInput(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export interface AgeInfo {
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  zodiac: ZodiacKey;
  constellation: ConstellationKey;
  daysToNextBirthday: number;
}

export type ZodiacKey =
  | "rat" | "ox" | "tiger" | "rabbit" | "dragon" | "snake"
  | "horse" | "goat" | "monkey" | "rooster" | "dog" | "pig";

const ZODIAC: ZodiacKey[] = [
  "rat", "ox", "tiger", "rabbit", "dragon", "snake",
  "horse", "goat", "monkey", "rooster", "dog", "pig",
];

export function getZodiac(year: number): ZodiacKey {
  return ZODIAC[((year - 4) % 12 + 12) % 12];
}

export type ConstellationKey =
  | "capricorn" | "aquarius" | "pisces" | "aries"
  | "taurus" | "gemini" | "cancer" | "leo"
  | "virgo" | "libra" | "scorpio" | "sagittarius";

/** 按公历月日计算星座，返回与语言无关的键名 */
export function getConstellation(month: number, day: number): ConstellationKey {
  const table: [number, number, ConstellationKey][] = [
    [1, 20, "capricorn"], [2, 19, "aquarius"], [3, 21, "pisces"], [4, 20, "aries"],
    [5, 21, "taurus"], [6, 22, "gemini"], [7, 23, "cancer"], [8, 23, "leo"],
    [9, 23, "virgo"], [10, 24, "libra"], [11, 23, "scorpio"], [12, 22, "sagittarius"],
    [12, 32, "capricorn"],
  ];
  for (const [m, boundary, name] of table) {
    if (month === m && day < boundary) return name;
  }
  return "capricorn";
}

export function calcAge(birthday: Date, now: Date): AgeInfo | null {
  if (birthday.getTime() > now.getTime()) return null;
  let years = now.getFullYear() - birthday.getFullYear();
  let months = now.getMonth() - birthday.getMonth();
  let days = now.getDate() - birthday.getDate();
  if (days < 0) {
    months -= 1;
    const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  const totalMonths = years * 12 + months;

  const nextBirthday = new Date(now.getFullYear(), birthday.getMonth(), birthday.getDate());
  if (nextBirthday.getTime() < now.getTime()) {
    nextBirthday.setFullYear(now.getFullYear() + 1);
  }

  return {
    years,
    months,
    days,
    totalMonths,
    zodiac: getZodiac(birthday.getFullYear()),
    constellation: getConstellation(birthday.getMonth() + 1, birthday.getDate()),
    daysToNextBirthday: Math.round((nextBirthday.getTime() - now.getTime()) / DAY_MS),
  };
}

/* ---------------- 房贷 ---------------- */

export interface MortgageResult {
  monthlyFirst: number;
  monthlyLast: number;
  totalPayment: number;
  totalInterest: number;
}

/** 等额本息：每月还款额固定 */
export function equalPaymentLoan(principal: number, annualRatePercent: number, years: number): MortgageResult {
  const months = years * 12;
  const rate = annualRatePercent / 100 / 12;
  const monthly =
    rate === 0
      ? principal / months
      : (principal * rate * Math.pow(1 + rate, months)) / (Math.pow(1 + rate, months) - 1);
  const totalPayment = monthly * months;
  return {
    monthlyFirst: monthly,
    monthlyLast: monthly,
    totalPayment,
    totalInterest: totalPayment - principal,
  };
}

/** 等额本金：每月本金固定，利息逐月递减 */
export function equalPrincipalLoan(principal: number, annualRatePercent: number, years: number): MortgageResult {
  const months = years * 12;
  const rate = annualRatePercent / 100 / 12;
  const monthlyPrincipal = principal / months;
  const monthlyFirst = monthlyPrincipal + principal * rate;
  const monthlyLast = monthlyPrincipal + monthlyPrincipal * rate;
  const totalInterest = (principal * rate * (months + 1)) / 2;
  return {
    monthlyFirst,
    monthlyLast,
    totalPayment: principal + totalInterest,
    totalInterest,
  };
}

/* ---------------- 个税（年度综合所得简易估算） ---------------- */

const ANNUAL_TAX_BRACKETS: { upTo: number; rate: number; deduction: number }[] = [
  { upTo: 36000, rate: 0.03, deduction: 0 },
  { upTo: 144000, rate: 0.1, deduction: 2520 },
  { upTo: 300000, rate: 0.2, deduction: 16920 },
  { upTo: 420000, rate: 0.25, deduction: 31920 },
  { upTo: 660000, rate: 0.3, deduction: 52920 },
  { upTo: 960000, rate: 0.35, deduction: 85920 },
  { upTo: Number.POSITIVE_INFINITY, rate: 0.45, deduction: 181920 },
];

export interface IncomeTaxResult {
  taxable: number;
  rate: number;
  deduction: number;
  annualTax: number;
  monthlyTax: number;
  annualAfterTax: number;
  monthlyAfterTax: number;
}

/**
 * 年度综合所得个税估算
 * @param annualGross 年度税前总收入
 * @param annualDeduction 年度扣除合计（起征点 6 万 + 社保公积金 + 专项附加等）
 */
export function calcIncomeTax(annualGross: number, annualDeduction: number): IncomeTaxResult {
  const taxable = Math.max(0, annualGross - annualDeduction);
  const bracket = ANNUAL_TAX_BRACKETS.find((item) => taxable <= item.upTo) ?? ANNUAL_TAX_BRACKETS[0];
  const annualTax = Math.max(0, taxable * bracket.rate - bracket.deduction);
  return {
    taxable,
    rate: bracket.rate,
    deduction: bracket.deduction,
    annualTax,
    monthlyTax: annualTax / 12,
    annualAfterTax: annualGross - annualTax,
    monthlyAfterTax: (annualGross - annualTax) / 12,
  };
}

/* ---------------- 汇率（内置参考汇率，可手动修改） ---------------- */

/** 1 单位外币折合多少人民币，仅作参考，实时汇率需服务端行情接口 */
export const REFERENCE_RATES: Record<string, { name: string; rate: number }> = {
  CNY: { name: "人民币", rate: 1 },
  USD: { name: "美元", rate: 7.1 },
  EUR: { name: "欧元", rate: 7.7 },
  GBP: { name: "英镑", rate: 9.05 },
  JPY: { name: "日元", rate: 0.047 },
  HKD: { name: "港币", rate: 0.91 },
  KRW: { name: "韩元", rate: 0.0052 },
  AUD: { name: "澳元", rate: 4.7 },
  CAD: { name: "加元", rate: 5.2 },
  SGD: { name: "新加坡元", rate: 5.3 },
  THB: { name: "泰铢", rate: 0.21 },
  RUB: { name: "卢布", rate: 0.075 },
  TWD: { name: "新台币", rate: 0.22 },
};

export function convertCurrency(amount: number, fromRate: number, toRate: number): number {
  return (amount * fromRate) / toRate;
}

/* ---------------- 单位换算 ---------------- */

export interface UnitDef {
  id: string;
  name: string;
  /** 折合多少基准单位 */
  factor: number;
}

export const UNIT_GROUPS: { id: string; name: string; base: string; units: UnitDef[] }[] = [
  {
    id: "length",
    name: "长度",
    base: "米",
    units: [
      { id: "km", name: "千米", factor: 1000 },
      { id: "m", name: "米", factor: 1 },
      { id: "dm", name: "分米", factor: 0.1 },
      { id: "cm", name: "厘米", factor: 0.01 },
      { id: "mm", name: "毫米", factor: 0.001 },
      { id: "li", name: "里", factor: 500 },
      { id: "chi", name: "尺", factor: 1 / 3 },
      { id: "inch", name: "英寸", factor: 0.0254 },
      { id: "foot", name: "英尺", factor: 0.3048 },
      { id: "yard", name: "码", factor: 0.9144 },
      { id: "mile", name: "英里", factor: 1609.344 },
      { id: "nmi", name: "海里", factor: 1852 },
    ],
  },
  {
    id: "weight",
    name: "重量",
    base: "千克",
    units: [
      { id: "t", name: "吨", factor: 1000 },
      { id: "kg", name: "千克", factor: 1 },
      { id: "g", name: "克", factor: 0.001 },
      { id: "mg", name: "毫克", factor: 0.000001 },
      { id: "jin", name: "斤", factor: 0.5 },
      { id: "lb", name: "磅", factor: 0.45359237 },
      { id: "oz", name: "盎司", factor: 0.028349523125 },
      { id: "ct", name: "克拉", factor: 0.0002 },
    ],
  },
  {
    id: "area",
    name: "面积",
    base: "平方米",
    units: [
      { id: "km2", name: "平方千米", factor: 1_000_000 },
      { id: "ha", name: "公顷", factor: 10_000 },
      { id: "mu", name: "亩", factor: 10_000 / 15 },
      { id: "m2", name: "平方米", factor: 1 },
      { id: "cm2", name: "平方厘米", factor: 0.0001 },
      { id: "sqchi", name: "平方尺", factor: 1 / 9 },
      { id: "sqft", name: "平方英尺", factor: 0.09290304 },
      { id: "acre", name: "英亩", factor: 4046.8564224 },
    ],
  },
];

export function convertUnit(value: number, fromFactor: number, toFactor: number): number {
  return (value * fromFactor) / toFactor;
}

/* ---------------- 面积计算 ---------------- */

export function rectangleArea(width: number, height: number): number {
  return width * height;
}

export function triangleArea(base: number, height: number): number {
  return (base * height) / 2;
}

export function circleArea(radius: number): number {
  return Math.PI * radius * radius;
}

export function trapezoidArea(top: number, bottom: number, height: number): number {
  return ((top + bottom) * height) / 2;
}

/* ---------------- 折扣与比例 ---------------- */

/** 中文折扣（8.5 折 = 原价的 85%） */
export function discountPrice(original: number, discount: number): { price: number; saved: number } | null {
  if (discount < 0 || discount > 10) return null;
  const price = original * (discount / 10);
  return { price, saved: original - price };
}

/** 解比例 a : b = c : x，求 x */
export function solveProportion(a: number, b: number, c: number): number | null {
  if (a === 0) return null;
  return (b * c) / a;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/** 化简整数比，返回化简后的两项与公约数 */
export function simplifyRatio(a: number, b: number): { a: number; b: number; divisor: number } | null {
  if (!Number.isInteger(a) || !Number.isInteger(b) || a <= 0 || b <= 0) return null;
  const divisor = gcd(a, b);
  return { a: a / divisor, b: b / divisor, divisor };
}

/* ---------------- 身份证校验 ---------------- */

const ID_WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
const ID_CHECK_CODES = ["1", "0", "X", "9", "8", "7", "6", "5", "4", "3", "2"];

export const ID_PROVINCE_CODES = [
  "11", "12", "13", "14", "15", "21", "22", "23", "31", "32",
  "33", "34", "35", "36", "37", "41", "42", "43", "44", "45",
  "46", "50", "51", "52", "53", "54", "61", "62", "63", "64",
  "65", "71", "81", "82",
] as const;

export type IdRejectCode = "format" | "province" | "birthday" | "checksum";

export interface IdCardInfo {
  valid: boolean;
  reasonCode?: IdRejectCode;
  provinceCode?: string;
  birthday?: string;
  gender?: "male" | "female";
  age?: number;
}

export function validateIdCard(raw: string, now: number): IdCardInfo {
  const id = raw.trim().toUpperCase();
  if (!/^\d{17}[\dX]$/.test(id)) {
    return { valid: false, reasonCode: "format" };
  }
  const provinceCode = id.slice(0, 2);
  if (!ID_PROVINCE_CODES.includes(provinceCode as (typeof ID_PROVINCE_CODES)[number])) {
    return { valid: false, reasonCode: "province" };
  }

  const year = Number(id.slice(6, 10));
  const month = Number(id.slice(10, 12));
  const day = Number(id.slice(12, 14));
  const birthday = new Date(year, month - 1, day);
  if (
    birthday.getFullYear() !== year ||
    birthday.getMonth() !== month - 1 ||
    birthday.getDate() !== day ||
    birthday.getTime() > now
  ) {
    return { valid: false, reasonCode: "birthday" };
  }

  const sum = ID_WEIGHTS.reduce((acc, weight, index) => acc + Number(id[index]) * weight, 0);
  if (ID_CHECK_CODES[sum % 11] !== id[17]) {
    return { valid: false, reasonCode: "checksum" };
  }

  const age = calcAge(birthday, new Date(now));
  return {
    valid: true,
    provinceCode,
    birthday: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    gender: Number(id[16]) % 2 === 1 ? "male" : "female",
    age: age?.years,
  };
}

/* ---------------- 手机号校验 ---------------- */

const CM_PREFIXES = new Set(["134", "135", "136", "137", "138", "139", "147", "148", "150", "151", "152", "157", "158", "159", "172", "178", "182", "183", "184", "187", "188", "195", "197", "198"]);
const CU_PREFIXES = new Set(["130", "131", "132", "145", "146", "155", "156", "166", "167", "171", "175", "176", "185", "186", "196"]);
const CT_PREFIXES = new Set(["133", "149", "153", "162", "173", "174", "177", "180", "181", "189", "190", "191", "193", "199"]);
const CBN_PREFIXES = new Set(["192"]);

export type PhoneCarrier = "mobile" | "unicom" | "telecom" | "broadnet" | "mvno";

export interface PhoneInfo {
  valid: boolean;
  carrier?: PhoneCarrier;
}

export function validatePhone(raw: string): PhoneInfo {
  const phone = raw.trim().replace(/[\s-]/g, "");
  if (!/^1[3-9]\d{9}$/.test(phone)) return { valid: false };
  const prefix = phone.slice(0, 3);
  const carrier: PhoneCarrier = CM_PREFIXES.has(prefix)
    ? "mobile"
    : CU_PREFIXES.has(prefix)
      ? "unicom"
      : CT_PREFIXES.has(prefix)
        ? "telecom"
        : CBN_PREFIXES.has(prefix)
          ? "broadnet"
          : "mvno";
  return { valid: true, carrier };
}

/* ---------------- 随机抽签 ---------------- */

/** 基于 crypto 的 Fisher-Yates 洗牌，返回前 pickCount 项 */
export function pickRandom(items: string[], pickCount: number, allowRepeat: boolean): string[] {
  if (items.length === 0) return [];
  if (allowRepeat) {
    const values = new Uint32Array(pickCount);
    crypto.getRandomValues(values);
    return [...values].map((value) => items[value % items.length]);
  }
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const values = new Uint32Array(1);
    crypto.getRandomValues(values);
    const j = values[0] % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(pickCount, pool.length));
}
