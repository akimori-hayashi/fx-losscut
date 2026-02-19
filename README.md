# FX証拠金・ロスカット計算ツール

FX取引における必要証拠金・ロスカットレートをリアルタイムで計算するWebアプリです。
Claude AI（claude-sonnet-4-6）によるリスク解説機能付き。

## 機能

- **リアルタイム計算**: 入力値変更時に自動計算（debounce 300ms）
- **証拠金計算**: 必要証拠金・証拠金維持率を表示
- **ロスカット計算**: ロスカットレート・許容損失額・許容pipsを表示
- **スワップ考慮**: マイナススワップ時のロスカット日数を計算
- **AI解説**: Claude APIによるリスク評価コメント
- **共有機能**: 計算条件をURLでシェア
- **レスポンシブ対応**: スマートフォン・タブレット対応

## ローカル起動手順

### 1. 依存パッケージのインストール

```bash
npm install
```

### 2. 環境変数の設定

```bash
cp .env.local.example .env.local
```

`.env.local` を編集して Anthropic API キーを設定してください：

```
ANTHROPIC_API_KEY=your_api_key_here
```

APIキーは [Anthropic Console](https://console.anthropic.com/) から取得できます。

### 3. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開いてください。

## Vercelデプロイ手順

### 1. GitHubリポジトリにプッシュ

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### 2. Vercelへのインポート

1. [Vercel](https://vercel.com/) にログイン
2. 「New Project」→「Import Git Repository」でリポジトリを選択
3. 「Deploy」をクリック

### 3. 環境変数の設定

Vercelのプロジェクト設定 → 「Environment Variables」で以下を追加：

| Key | Value |
|-----|-------|
| `ANTHROPIC_API_KEY` | `sk-ant-...（あなたのAPIキー）` |

設定後「Redeploy」して完了です。

## 計算式

### 必要証拠金（円）

```
必要証拠金 = (取引数量 × 100,000 × 現在レート) ÷ レバレッジ
```

### ロスカットレート

証拠金維持率がロスカット水準（%）になる為替レート：

```
ロスカットレート = 現在レート - (口座残高 - 必要証拠金 × ロスカット水準÷100) ÷ (取引数量 × 100,000)
```

### 許容損失額（円）

```
許容損失額 = 口座残高 - 必要証拠金 × ロスカット水準÷100
```

### 許容変動幅（pips）

```
# JPY系通貨ペア（USD/JPY, EUR/JPY, GBP/JPY）
許容pips = (許容損失額 ÷ 取引ユニット) × 100

# 非JPY系通貨ペア（EUR/USD, GBP/USD）
許容pips = (許容損失額 ÷ (取引ユニット × 現在レート)) × 10,000
```

### 証拠金維持率（%）

```
証拠金維持率 = (口座残高 ÷ 必要証拠金) × 100
```

### スワップ考慮ロスカット日数

```
ロスカット日数 = 許容損失額 ÷ |スワップ円/日|  ※ スワップがマイナスの場合のみ
```

## 技術スタック

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **AI**: Anthropic Claude API (claude-sonnet-4-6)
- **Deploy**: Vercel

## 注意事項

この計算ツールの結果は参考値です。実際の証拠金・ロスカット条件はご利用の証券会社の規定をご確認ください。
