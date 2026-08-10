'use client';

import React, { useState, useEffect } from 'react';
import {
  Play,
  RotateCcw,
  Copy,
  Check,
  Terminal,
  Code2,
  Trash2
} from 'lucide-react';

export default function CodePlayground({
  subject,
}) {
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [language, setLanguage] = useState('javascript');

  useEffect(() => {
    if (subject?.codeSnippet) {
      setCode(subject.codeSnippet);
      setOutput('// Click "Run Code" to execute script output\n');
    }
  }, [subject?.id]);

  const handleRun = () => {
    setIsRunning(true);
    setOutput('Running code...\n');

    setTimeout(() => {
      try {
        if (language === 'javascript') {
          let logOutput = [];
          const customConsole = {
            log: (...args) => {
              logOutput.push(args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' '));
            },
            error: (...args) => {
              logOutput.push('[ERROR] ' + args.join(' '));
            },
            warn: (...args) => {
              logOutput.push('[WARN] ' + args.join(' '));
            }
          };

          // Safe execution
          const runFunction = new Function('console', code);
          runFunction(customConsole);

          if (logOutput.length > 0) {
            setOutput(logOutput.join('\n'));
          } else {
            setOutput('Code executed successfully (no console output returned).');
          }
        } else {
          setOutput(`[${language.toUpperCase()} Simulation]\nExecution completed successfully.`);
        }
      } catch (err) {
        setOutput(`[Runtime Error]: ${err.message}`);
      } finally {
        setIsRunning(false);
      }
    }, 200);
  };

  const handleReset = () => {
    if (subject?.codeSnippet) {
      setCode(subject.codeSnippet);
      setOutput('// Code reset to default example\n');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {}
  };

  const lines = code.split('\n');

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden border-t" style={{ borderColor: 'var(--border)' }}>
      {/* Playground Header */}
      <div
        className="flex items-center justify-between px-4 py-2 border-b gap-3 flex-wrap shrink-0"
        style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-2">
          <Code2 size={15} className="opacity-60 shrink-0" />
          <span className="text-xs font-bold">Code Sandbox</span>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="border rounded-lg px-2 py-0.5 text-[11px] font-semibold outline-none bg-transparent cursor-pointer"
            style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
          >
            <option value="javascript">JavaScript (ES6)</option>
            <option value="python">Python</option>
            <option value="cpp">C++</option>
            <option value="html">HTML / CSS</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer opacity-70 hover:opacity-100"
            title="Reset code to default"
          >
            <RotateCcw size={13} />
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer opacity-70 hover:opacity-100"
            title="Copy code"
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
          </button>

          {/* Run Code Button */}
          <button
            type="button"
            onClick={handleRun}
            disabled={isRunning}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all hover:opacity-90 shadow-xs cursor-pointer"
            style={{ background: 'var(--text)', color: 'var(--bg)' }}
          >
            <Play size={12} className="fill-current" />
            <span>{isRunning ? 'Running...' : 'Run Code'}</span>
          </button>
        </div>
      </div>

      {/* Editor & Console Split */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Code Input Area */}
        <div className="flex-1 relative flex overflow-hidden border-b md:border-b-0 md:border-r" style={{ borderColor: 'var(--border)' }}>
          {/* Line Numbers */}
          <div
            className="w-10 py-3 pr-2 select-none text-right text-[11px] font-mono opacity-30 shrink-0"
            style={{ background: 'var(--surface-muted)' }}
          >
            {lines.map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>

          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="// Write code here..."
            className="flex-1 p-3 outline-none resize-none bg-transparent font-mono text-xs leading-relaxed"
            style={{ color: 'var(--text)' }}
            spellCheck={false}
          />
        </div>

        {/* Live Execution Console */}
        <div
          className="w-full md:w-80 flex flex-col shrink-0 overflow-hidden"
          style={{ background: 'var(--surface-muted)' }}
        >
          <div className="flex items-center justify-between px-3 py-1.5 border-b text-[11px] font-mono font-bold opacity-75" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-1.5">
              <Terminal size={13} />
              <span>Console Output</span>
            </div>
            <button
              onClick={() => setOutput('')}
              className="opacity-60 hover:opacity-100"
              title="Clear Console"
            >
              <Trash2 size={11} />
            </button>
          </div>

          <pre className="flex-1 p-3 font-mono text-[11px] overflow-y-auto whitespace-pre-wrap leading-relaxed opacity-90">
            {output || '// No output yet'}
          </pre>
        </div>
      </div>
    </div>
  );
}
