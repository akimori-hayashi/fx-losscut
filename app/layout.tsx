import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FX証拠金・ロスカット計算ツール',
  description:
    'FX取引の必要証拠金・ロスカットレートをリアルタイムで計算。Claude AIによるリスク解説付き。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
