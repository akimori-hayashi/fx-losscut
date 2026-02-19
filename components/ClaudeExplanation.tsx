'use client';

interface ClaudeExplanationProps {
  explanation: string;
}

export default function ClaudeExplanation({ explanation }: ClaudeExplanationProps) {
  return (
    <div className="bg-navy-900/60 backdrop-blur-sm border border-gold-700/50 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">🤖</span>
        <h3 className="text-sm font-semibold text-gold-400">Claude AI による解説</h3>
      </div>
      <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
        {explanation}
      </p>
    </div>
  );
}
