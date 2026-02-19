import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { FxInputs, FxResults } from '@/lib/fxCalculator';

interface ExplainRequest {
  inputs: FxInputs;
  results: FxResults;
}

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ExplainRequest;
    const { inputs, results } = body;

    const userMessage = `
以下のFX取引条件と計算結果を分析してください。

【取引条件】
- 通貨ペア: ${inputs.currencyPair}
- 取引数量: ${inputs.lotSize} lot
- レバレッジ: ${inputs.leverage}倍
- 現在レート: ${inputs.currentRate}
- 口座残高: ${inputs.accountBalance.toLocaleString()}円
- ロスカット水準: ${inputs.lossCutLevel}%
- スワップ: ${inputs.swapPerDay}円/日

【計算結果】
- 必要証拠金: ${Math.round(results.requiredMargin).toLocaleString()}円
- 現在の証拠金維持率: ${results.marginRatio.toFixed(1)}%
- ロスカットレート: ${results.lossCutRate.toFixed(3)}
- 許容損失額: ${Math.round(results.allowableLoss).toLocaleString()}円
- 許容変動幅: ${results.allowablePips.toFixed(1)} pips
- ロスカットまでのレート変動: ${results.rateBuffer.toFixed(3)}
${results.daysUntilLossCut !== null ? `- スワップのみでのロスカット日数: ${Math.round(results.daysUntilLossCut)}日` : ''}
    `.trim();

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      system: `あなたはFX取引のリスク管理の専門家です。
ユーザーの取引条件と計算結果を受け取り、以下を日本語で簡潔に説明してください：

1. 現在のポジションのリスク評価（2〜3文）
2. ロスカットまでの具体的な状況説明（2〜3文）
3. リスク管理のアドバイス（2〜3文）

専門用語は使いつつも、初心者にも分かりやすい言葉で説明してください。
回答はマークダウンなしのプレーンテキストで、300文字以内にしてください。`,
      messages: [
        {
          role: 'user',
          content: userMessage,
        },
      ],
    });

    const textContent = message.content.find((c) => c.type === 'text');
    const explanation = textContent ? textContent.text : 'AI解説を取得できませんでした。';

    return NextResponse.json({ explanation });
  } catch (error) {
    console.error('Claude API error:', error);
    return NextResponse.json(
      { error: 'AI解説の取得に失敗しました。APIキーを確認してください。' },
      { status: 500 }
    );
  }
}
