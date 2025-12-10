import React from 'react';
import { Icons } from './Icon';

interface CodePanelProps {
  code: string | undefined;
}

const CodePanel: React.FC<CodePanelProps> = ({ code }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    if (code) {
      navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!code) {
    return (
      <div className="h-full bg-omni-800 rounded-xl border border-slate-700 p-6 flex flex-col items-center justify-center text-slate-500 shadow-xl">
        <Icons.Code2 size={48} className="mb-4 opacity-20" />
        <h3 className="text-lg font-medium mb-2">No Code Generated Yet</h3>
        <p className="text-sm text-center max-w-xs">
          When the AI detects a coding task or you ask for a solution, the code will appear here automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-omni-900 rounded-xl border border-slate-700 shadow-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 bg-[#0d1117]">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <div className="w-3 h-3 rounded-full bg-yellow-500" />
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="ml-2 text-sm text-slate-400 font-mono">generated_solution.tsx</span>
        </div>
        <button 
          onClick={handleCopy}
          className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition-colors"
        >
          {copied ? <Icons.CheckCircle size={14} className="text-green-400" /> : <Icons.Copy size={14} />}
          {copied ? 'Copied!' : 'Copy Code'}
        </button>
      </div>
      <div className="flex-1 overflow-auto p-4 bg-[#0d1117]">
        <pre className="font-mono text-sm text-slate-300 leading-relaxed">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
};

export default CodePanel;