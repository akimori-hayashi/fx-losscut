'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import InputForm from '@/components/InputForm';
import ResultCard from '@/components/ResultCard';
import ClaudeExplanation from '@/components/ClaudeExplanation';
import ShareButton from '@/components/ShareButton';
import { calculateFx, FxInputs, FxResults } from '@/lib/fxCalculator';

const DEFAULT_INPUTS: FxInputs = {
  currencyPair: 'USD/JPY',
  lotSize: 1,
  leverage: 25,
  currentRate: 150.0,
  accountBalance: 500000,
  lossCutLevel: 50,
  swapPerDay: 0,
};

function FxCalculatorContent() {
  const searchParams = useSearchParams();
  const [inputs, setInputs] = useState<FxInputs>(DEFAULT_INPUTS);
  const [results, setResults] = useState<FxResults | null>(null);
  const [explanation, setExplanation] = useState<string>('');
  const [isLoadingExplanation, setIsLoadingExplanation] = useState(false);
  const [explanationError, setExplanationError] = useState<string>('');
  const [validationError, setValidationError] = useState<string>('');

  // URL パラメータからデータを復元
  useEffect(() => {
    const data = searchParams.get('data');
    if (data) {
      try {
        const decoded = JSON.parse(atob(data)) as FxInputs;
        setInputs(decoded);
      } catch {
        // 無効なデータは無視
      }
    }
  }, [searchParams]);

  // 計算実行（debounce付き）
  const calculate = useCallback((currentInputs: FxInputs) => {
    if (currentInputs.lotSize <= 0) {
      setValidationError('取引数量は0より大きい値を入力してください。');
      setResults(null);
      return;
    }
    if (currentInputs.currentRate <= 0) {
      setValidationError('現在レートは0より大きい値を入力してください。');
      setResults(null);
      return;
    }
    if (currentInputs.accountBalance <= 0) {
      setValidationError('口座残高は0より大きい値を入力してください。');
      setResults(null);
      return;
    }
    setValidationError('');
    const result = calculateFx(currentInputs);
    setResults(result);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      calculate(inputs);
    }, 300);
    return () => clearTimeout(timer);
  }, [inputs, calculate]);

  const handleGetExplanation = async () => {
    if (!results) return;
    setIsLoadingExplanation(true);
    setExplanationError('');
    setExplanation('');
    try {
      const res = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputs, results }),
      });
      if (!res.ok) {
        throw new Error(`APIエラー: ${res.status}`);
      }
      const data = (await res.json()) as { explanation: string };
      setExplanation(data.explanation);
    } catch (err) {
      setExplanationError(
        err instanceof Error ? err.message : 'AI解説の取得に失敗しました。'
      );
    } finally {
      setIsLoadingExplanation(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800">
      {/* ヘッダー */}
      <header className="bg-navy-950/80 backdrop-blur-sm border-b border-gold-600/30 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gold-400 tracking-wide">
              FX証拠金・ロスカット計算ツール
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              リアルタイム計算 + Claude AIリスク解説
            </p>
          </div>
          {results && (
            <ShareButton inputs={inputs} />
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {validationError && (
          <div className="mb-4 p-4 bg-red-900/40 border border-red-600 rounded-lg text-red-300 text-sm">
            {validationError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 入力フォーム */}
          <div>
            <InputForm inputs={inputs} onChange={setInputs} />
          </div>

          {/* 計算結果 */}
          <div className="space-y-6">
            {results ? (
              <>
                <ResultCard inputs={inputs} results={results} />
                <div className="flex flex-col gap-4">
                  <button
                    onClick={handleGetExplanation}
                    disabled={isLoadingExplanation}
                    className="w-full py-3 px-6 bg-gold-500 hover:bg-gold-400 disabled:bg-gold-800 disabled:cursor-not-allowed text-navy-950 font-semibold rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
                  >
                    {isLoadingExplanation ? (
                      <>
                        <span className="animate-spin inline-block w-4 h-4 border-2 border-navy-950 border-t-transparent rounded-full" />
                        AI解説を取得中...
                      </>
                    ) : (
                      <>
                        <span>🤖</span>
                        AIに解説してもらう
                      </>
                    )}
                  </button>

                  {explanationError && (
                    <div className="p-4 bg-red-900/40 border border-red-600 rounded-lg text-red-300 text-sm">
                      {explanationError}
                    </div>
                  )}

                  {explanation && (
                    <ClaudeExplanation explanation={explanation} />
                  )}
                </div>
              </>
            ) : (
              !validationError && (
                <div className="flex items-center justify-center h-64 text-slate-500">
                  入力値を確認しています...
                </div>
              )
            )}
          </div>
        </div>
      </main>

      <footer className="text-center py-8 text-slate-600 text-sm border-t border-navy-800 mt-8">
        <p>※ この計算結果は参考値です。実際の取引はご利用の証券会社の条件をご確認ください。</p>
      </footer>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 flex items-center justify-center">
        <div className="text-gold-400 text-lg">読み込み中...</div>
      </div>
    }>
      <FxCalculatorContent />
    </Suspense>
  );
}
