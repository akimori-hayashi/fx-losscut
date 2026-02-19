export type CurrencyPair = 'USD/JPY' | 'EUR/JPY' | 'GBP/JPY' | 'EUR/USD' | 'GBP/USD';

export interface FxInputs {
  currencyPair: CurrencyPair;
  lotSize: number;
  leverage: number;
  currentRate: number;
  accountBalance: number;
  lossCutLevel: number;
  swapPerDay: number;
}

export interface FxResults {
  requiredMargin: number;
  marginRatio: number;
  lossCutRate: number;
  allowableLoss: number;
  allowablePips: number;
  rateBuffer: number;
  daysUntilLossCut: number | null;
  isJpyPair: boolean;
}

// JPY建て通貨ペアかどうか判定
function isJpyPair(pair: CurrencyPair): boolean {
  return pair.endsWith('/JPY');
}

export function calculateFx(inputs: FxInputs): FxResults {
  const {
    currencyPair,
    lotSize,
    leverage,
    currentRate,
    accountBalance,
    lossCutLevel,
    swapPerDay,
  } = inputs;

  const jpyPair = isJpyPair(currencyPair);
  const units = lotSize * 100000;

  // 必要証拠金（円）
  // JPYペア: units * rate / leverage
  // クロス円でない場合（EUR/USD等）: units * rate / leverage * jpyRate
  // ここでは currentRate をそのまま使い、非JPYペアは currentRate を USD/JPY換算レートとみなす
  // 仕様に従い currentRate を掛ける
  const requiredMargin = jpyPair
    ? (units * currentRate) / leverage
    : (units / leverage) * currentRate; // クロスドル系: lot * 100000 / leverage * rate(USD/JPY)

  // 現在の証拠金維持率（%）
  const marginRatio = (accountBalance / requiredMargin) * 100;

  // ロスカットライン（レート）
  // 証拠金維持率 = (口座残高 / 必要証拠金) * 100 = lossCutLevel になるレート
  // JPYペア: lossCutRate = currentRate - ((accountBalance - requiredMargin * lossCutLevel / 100) / units)
  // 非JPYペア: 同様の計算（レートは外貨建て）
  const lossCutRate = jpyPair
    ? currentRate - (accountBalance - (requiredMargin * lossCutLevel) / 100) / units
    : currentRate - (accountBalance - (requiredMargin * lossCutLevel) / 100) / (units * currentRate) * currentRate;

  // 許容損失額（円）
  const allowableLoss = accountBalance - (requiredMargin * lossCutLevel) / 100;

  // 許容pips
  // JPYペア: 1pip = 0.01円, なのでpips = rateBuffer / 0.01 = rateBuffer * 100
  // 非JPYペア: 1pip = 0.0001, pips = rateBuffer / 0.0001 = rateBuffer * 10000
  const rateBuffer = currentRate - lossCutRate;
  const allowablePips = jpyPair
    ? (allowableLoss / units) * 100  // JPY系: * 100 (pip = 0.01)
    : (allowableLoss / (units * currentRate)) * 10000; // 非JPY系

  // ロスカットまでのレート変動幅
  // (already computed as rateBuffer)

  // スワップ考慮ロスカット日数（swapPerDay < 0 の場合のみ）
  let daysUntilLossCut: number | null = null;
  if (swapPerDay < 0 && allowableLoss > 0) {
    daysUntilLossCut = allowableLoss / Math.abs(swapPerDay);
  }

  return {
    requiredMargin,
    marginRatio,
    lossCutRate,
    allowableLoss,
    allowablePips,
    rateBuffer,
    daysUntilLossCut,
    isJpyPair: jpyPair,
  };
}

export function getRiskLevel(marginRatio: number): {
  label: string;
  color: string;
  bgColor: string;
} {
  if (marginRatio >= 500) {
    return { label: '余裕あり', color: 'text-emerald-400', bgColor: 'bg-emerald-900/30 border-emerald-700' };
  } else if (marginRatio >= 200) {
    return { label: '適正水準', color: 'text-green-400', bgColor: 'bg-green-900/30 border-green-700' };
  } else if (marginRatio >= 100) {
    return { label: '注意が必要', color: 'text-yellow-400', bgColor: 'bg-yellow-900/30 border-yellow-700' };
  } else {
    return { label: '危険水準', color: 'text-red-400', bgColor: 'bg-red-900/30 border-red-700' };
  }
}

export function getMarginRatioColor(marginRatio: number): string {
  if (marginRatio >= 200) return 'text-green-400';
  if (marginRatio >= 100) return 'text-yellow-400';
  return 'text-red-400';
}

export const CURRENCY_PAIRS: CurrencyPair[] = [
  'USD/JPY',
  'EUR/JPY',
  'GBP/JPY',
  'EUR/USD',
  'GBP/USD',
];

export const LEVERAGE_OPTIONS = [1, 2, 5, 10, 25, 50, 100, 200, 500];
