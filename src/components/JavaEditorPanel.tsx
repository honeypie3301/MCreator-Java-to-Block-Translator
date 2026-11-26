import React, { useMemo, useRef, useEffect, useState, useCallback } from 'react';
import { Play, Trash2, Code2, AlertCircle } from 'lucide-react';
import { MCreatorElementType } from '../types';

interface JavaEditorPanelProps {
  code: string;
  onChangeCode: (newCode: string) => void;
  targetEvent?: string;
  onChangeTargetEvent?: (event: string) => void;
  onTranslate: () => void;
  isTranslating: boolean;
  elementType: MCreatorElementType;
  error?: string | null;
  selectedLineNumber?: number | null;
  onSelectLine?: (lineNumber: number) => void;
}

const LINE_HEIGHT = 20;

export const JavaEditorPanel: React.FC<JavaEditorPanelProps> = ({
  code,
  onChangeCode,
  onTranslate,
  isTranslating,
  error,
  selectedLineNumber,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [scrollTop, setScrollTop] = useState<number>(0);
  const [viewportHeight, setViewportHeight] = useState<number>(400);

  const rafRef = useRef<number | null>(null);

  const totalLines = useMemo(() => {
    if (!code) return 1;
    let lines = 1;
    const len = code.length;
    for (let i = 0; i < len; i++) {
      if (code.charCodeAt(i) === 10) lines++;
    }
    return lines;
  }, [code]);

  const charCount = code.length;

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setViewportHeight(entry.contentRect.height);
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!selectedLineNumber || !textareaRef.current) return;
    const targetTop = Math.max(0, (selectedLineNumber - 3) * LINE_HEIGHT);
    textareaRef.current.scrollTop = targetTop;
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = targetTop;
    }
    setScrollTop(targetTop);
  }, [selectedLineNumber]);

  const handleScroll = useCallback(() => {
    if (textareaRef.current) {
      const top = textareaRef.current.scrollTop;
      if (lineNumbersRef.current) {
        lineNumbersRef.current.scrollTop = top;
      }
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(() => {
          setScrollTop(top);
          rafRef.current = null;
        });
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onTranslate();
    }
  };

  const buffer = 15;
  const startLineIdx = Math.max(0, Math.floor(scrollTop / LINE_HEIGHT) - buffer);
  const visibleCount = Math.ceil(viewportHeight / LINE_HEIGHT) + buffer * 2;
  const endLineIdx = Math.min(totalLines, startLineIdx + visibleCount);

  const visibleLines = useMemo(() => {
    const lines: number[] = [];
    for (let i = startLineIdx; i < endLineIdx; i++) {
      lines.push(i + 1);
    }
    return lines;
  }, [startLineIdx, endLineIdx]);

  return (
    <div className="flex flex-col h-full bg-[#181614] border border-[#2E2925] rounded-lg overflow-hidden">
      <div className="bg-[#121110] px-3.5 py-2.5 border-b border-[#2E2925] flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <Code2 className="w-3.5 h-3.5 text-[#CEB098] shrink-0" />
          <span className="font-semibold text-[#FAF6F0] whitespace-nowrap">Java Source</span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums text-[#A39B8E] shrink-0">
          <span>{totalLines.toLocaleString()} lines</span>
          <span aria-hidden="true" className="text-[#5C554D]">·</span>
          <span>{charCount.toLocaleString()} chars</span>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative flex-1 bg-[#0F0E0D] font-mono text-xs flex overflow-hidden select-text"
      >
        <div
          ref={lineNumbersRef}
          className="select-none bg-[#141210] border-r border-[#24201D] text-[#5C554D] text-right font-mono tabular-nums text-[11px] overflow-hidden shrink-0 z-10 pointer-events-auto"
          style={{ width: totalLines > 9999 ? '4rem' : totalLines > 999 ? '3.25rem' : '2.75rem' }}
        >
          <div
            style={{
              height: `${totalLines * LINE_HEIGHT + 20}px`,
              position: 'relative',
            }}
          >
            {visibleLines.map((lineNum) => {
              const isHighlighted = selectedLineNumber === lineNum;
              return (
                <div
                  key={lineNum}
                  className={`px-2 leading-[20px] absolute w-full left-0 transition-colors ${
                    isHighlighted ? 'text-[#CEB098] bg-[#28231F] font-semibold' : 'hover:text-[#FAF6F0]'
                  }`}
                  style={{
                    top: `${(lineNum - 1) * LINE_HEIGHT + 10}px`,
                    height: `${LINE_HEIGHT}px`,
                  }}
                >
                  {lineNum}
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative flex-1 h-full overflow-hidden">
          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => onChangeCode(e.target.value)}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            wrap="off"
            aria-label="Java source code input"
            placeholder="// Paste NeoForge 1.21.1+ Java code here...
// Supports @SubscribeEvent listeners, conditionals, loops, math, entity, item, and world actions."
            className="w-full h-full px-3 py-2.5 bg-transparent text-[#FAF6F0] placeholder-[#5C554D] resize-none outline-none font-mono text-xs selection:bg-[#CEB098]/30 overflow-auto"
            style={{
              lineHeight: `${LINE_HEIGHT}px`,
              whiteSpace: 'pre',
              tabSize: 4,
            }}
            spellCheck={false}
          />
        </div>
      </div>

      {error && (
        <div className="bg-[#2A1816] border-t border-[#5C2B25] px-3.5 py-2 flex items-start gap-2 text-xs text-[#E8A59E]">
          <AlertCircle className="w-4 h-4 shrink-0 text-[#E8A59E] mt-0.5" />
          <div className="flex-1 font-mono text-[11px] leading-snug">{error}</div>
        </div>
      )}

      <div className="bg-[#121110] px-3.5 py-2.5 border-t border-[#2E2925] flex items-center justify-between gap-3 text-xs">
        <div className="hidden sm:flex items-center gap-2 text-[11px] text-[#A39B8E] shrink-0">
          <kbd className="px-1.5 py-0.5 bg-[#24201D] border border-[#3B342E] rounded text-[#FAF6F0] font-mono text-[10px]">
            Ctrl + Enter
          </kbd>
          <span>to convert</span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end ml-auto">
          <button
            type="button"
            onClick={() => onChangeCode('')}
            disabled={!code || isTranslating}
            className="h-8 px-3 text-xs font-medium text-[#A39B8E] hover:text-[#FAF6F0] hover:bg-[#24201D] border border-[#2E2925] rounded-md transition-colors duration-150 flex items-center gap-1.5 disabled:opacity-40 cursor-pointer shrink-0 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CEB098]"
            title="Clear Code"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>

          <button
            type="button"
            onClick={onTranslate}
            disabled={!code.trim() || isTranslating}
            className="h-8 px-4 text-xs font-semibold text-[#121110] bg-[#CEB098] hover:bg-[#E2D2C3] active:bg-[#B89980] rounded-md transition-colors duration-150 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer flex-1 sm:flex-none justify-center whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E2D2C3]"
          >
            {isTranslating ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-[#121110]/30 border-t-[#121110] rounded-full animate-spin shrink-0" />
                <span>Converting...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                <span>Convert Code to Blocks</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
