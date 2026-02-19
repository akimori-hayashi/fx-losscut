'use client';

import { FxInputs, FxResults, getRiskLevel, getMarginRatioColor } from '@/lib/fxCalculator';

interface ResultCardProps {
  inputs: FxInputs;
  results: FxResults;
}

interface SectionProps {
  icon: string;
  title: string;
  children: React.ReactNode;
}

function Section({ icon, title, children }: SectionProps) {
  return (
    <div className="bg-navy-900/60 backdrop-blur-sm border border-navy-700 rounded-xl p-5 space-y-3">
      <h3 className="text-sm font-semibold text-slate-400 flex items-center gap-2">
        <span>{icon}</span>
        {title}
      </h3>
      {children}
    </div>
  );
}

interface DataRowProps {
  label: string;
  value: string;
  valueClass?: string;
  sub?: string;
}

function DataRow({ label, value, valueClass = 'text-slate-100', sub }: DataRowProps) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span className="text-sm text-slate-400 shrink-0">{label}</span>
      <div className="text-right">
        <span className={`font-semibold ${valueClass}`}>{value}</span>
        {sub && <span className="text-xs text-slate-500 ml-1">{sub}</span>}
      </div>
    </div>
  );
}

export default function ResultCard({ inputs, results }: ResultCardProps) {
  const risk = getRiskLevel(results.marginRatio);
  const marginColor = getMarginRatioColor(results.marginRatio);

  const fmt = (n: number) => Math.round(n).toLocaleString();

  return (
    <div className="space-y-4">
      {/* 証拠金情報 */}
      <Section icon="🔵" title="証拠金情報">
        <DataRow
          label="必要証拠金"
          value={`${fmt(results.requiredMargin)}円`}
        />
        <DataRow
          label="現在の証拠金維持率"
          value={`${results.marginRatio.toFixed(1)}%`}
          valueClass={marginColor}
        />
      </Section>

      {/* ロスカット情報 */}
      <Section icon="🔴" title="ロスカット情報">
        <DataRow
          label="ロスカットレート"
          value={results.lossCutRate.toFixed(
            inputs.currencyPair.endsWith('/JPY') ? 3 : 5
          )}
          sub={`（現在から ${results.rateBuffer.toFixed(
            inputs.currencyPair.endsWith('/JPY') ? 3 : 5
          )} 下落で発動）`}
        />
        <DataRow
          label="許容損失額"
          value={`${fmt(results.allowableLoss)}円`}
        />
        <DataRow
          label="許容変動幅"
          value={`${results.allowablePips.toFixed(1)} pips`}
        />
      </Section>

      {/* スワップ考慮（swapPerDay < 0 の場合のみ） */}
      {inputs.swapPerDay < 0 && results.daysUntilLossCut !== null && (
        <Section icon="📅" title="スワップ考慮">
          <DataRow
            label="スワップのみでのロスカット日数"
            value={`約${Math.round(results.daysUntilLossCut).toLocaleString()}日`}
            valueClass="text-yellow-400"
          />
          <p className="text-xs text-slate-500">
            ※ スワップのみの損失でロスカットに到達するまでの日数（相場変動は考慮しない）
          </p>
        </Section>
      )}

      {/* リスク判定 */}
      <div className={`border rounded-xl p-5 ${risk.bgColor}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">⚠️</span>
            <span className="text-sm font-semibold text-slate-300">リスク判定</span>
          </div>
          <span className={`text-xl font-bold ${risk.color}`}>{risk.label}</span>
        </div>
        <div className="mt-2">
          <div className="w-full bg-navy-800 rounded-full h-2 mt-2">
            <div
              className={`h-2 rounded-full transition-all duration-500 ${
                results.marginRatio >= 500
                  ? 'bg-emerald-400'
                  : results.marginRatio >= 200
                  ? 'bg-green-400'
                  : results.marginRatio >= 100
                  ? 'bg-yellow-400'
                  : 'bg-red-400'
              }`}
              style={{ width: `${Math.min(results.marginRatio / 10, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-slate-600 mt-1">
            <span>0%</span>
            <span>500%</span>
            <span>1000%+</span>
          </div>
        </div>
      </div>
    </div>
  );
}
