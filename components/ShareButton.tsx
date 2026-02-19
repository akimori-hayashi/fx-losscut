'use client';

import { useState } from 'react';
import { FxInputs } from '@/lib/fxCalculator';

interface ShareButtonProps {
  inputs: FxInputs;
}

export default function ShareButton({ inputs }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const params = btoa(JSON.stringify(inputs));
    const shareUrl = `${window.location.origin}?data=${params}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // フォールバック: テキストエリアを使ってコピー
      const textArea = document.createElement('textarea');
      textArea.value = shareUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      onClick={handleShare}
      className="flex items-center gap-2 px-4 py-2 bg-navy-800 hover:bg-navy-700 border border-navy-600 hover:border-gold-600 text-slate-300 hover:text-gold-400 rounded-lg text-sm transition-all duration-200"
    >
      {copied ? (
        <>
          <span>✓</span>
          コピーしました！
        </>
      ) : (
        <>
          <span>🔗</span>
          リンクをコピー
        </>
      )}
    </button>
  );
}
