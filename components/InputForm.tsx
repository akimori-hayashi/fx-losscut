'use client';

import { FxInputs, CurrencyPair, CURRENCY_PAIRS, LEVERAGE_OPTIONS } from '@/lib/fxCalculator';

interface InputFormProps {
  inputs: FxInputs;
  onChange: (inputs: FxInputs) => void;
}

interface FieldProps {
  label: string;
  children: React.ReactNode;
  hint?: string;
}

function Field({ label, children, hint }: FieldProps) {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-slate-300">{label}</label>
      {children}
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

const inputClass =
  'w-full bg-navy-800 border border-navy-600 text-slate-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-transparent transition-colors placeholder-slate-600';

const selectClass =
  'w-full bg-navy-800 border border-navy-600 text-slate-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-transparent transition-colors cursor-pointer';

export default function InputForm({ inputs, onChange }: InputFormProps) {
  const update = <K extends keyof FxInputs>(key: K, value: FxInputs[K]) => {
    onChange({ ...inputs, [key]: value });
  };

  return (
    <div className="bg-navy-900/60 backdrop-blur-sm border border-navy-700 rounded-xl p-6 space-y-5">
      <h2 className="text-lg font-semibold text-gold-400 border-b border-navy-700 pb-3">
        取引条件を入力
      </h2>

      <Field label="通貨ペア">
        <select
          className={selectClass}
          value={inputs.currencyPair}
          onChange={(e) => update('currencyPair', e.target.value as CurrencyPair)}
        >
          {CURRENCY_PAIRS.map((pair) => (
            <option key={pair} value={pair}>
              {pair}
            </option>
          ))}
        </select>
      </Field>

      <Field label="取引数量（lot）" hint="0.01〜100 lot（1lot = 100,000通貨）">
        <input
          type="number"
          className={inputClass}
          value={inputs.lotSize}
          min={0.01}
          max={100}
          step={0.01}
          onChange={(e) => update('lotSize', parseFloat(e.target.value) || 0)}
        />
      </Field>

      <Field label="レバレッジ">
        <select
          className={selectClass}
          value={inputs.leverage}
          onChange={(e) => update('leverage', parseInt(e.target.value, 10))}
        >
          {LEVERAGE_OPTIONS.map((lev) => (
            <option key={lev} value={lev}>
              {lev}倍
            </option>
          ))}
        </select>
      </Field>

      <Field
        label="現在レート"
        hint={
          inputs.currencyPair.endsWith('/JPY')
            ? '例: 150.00（円）'
            : '例: 1.0850（ドル）'
        }
      >
        <input
          type="number"
          className={inputClass}
          value={inputs.currentRate}
          min={0.0001}
          step={0.001}
          onChange={(e) => update('currentRate', parseFloat(e.target.value) || 0)}
        />
      </Field>

      <Field label="口座残高（円）">
        <input
          type="number"
          className={inputClass}
          value={inputs.accountBalance}
          min={1}
          step={1000}
          onChange={(e) => update('accountBalance', parseFloat(e.target.value) || 0)}
        />
      </Field>

      <Field
        label="ロスカット水準（%）"
        hint="証拠金維持率がこの値を下回るとロスカット"
      >
        <input
          type="number"
          className={inputClass}
          value={inputs.lossCutLevel}
          min={0}
          max={100}
          step={1}
          onChange={(e) => update('lossCutLevel', parseFloat(e.target.value) || 0)}
        />
      </Field>

      <Field
        label="スワップ（円/日）"
        hint="マイナスの場合は毎日損失（オプション）"
      >
        <input
          type="number"
          className={inputClass}
          value={inputs.swapPerDay}
          step={1}
          onChange={(e) => update('swapPerDay', parseFloat(e.target.value) || 0)}
        />
      </Field>
    </div>
  );
}
