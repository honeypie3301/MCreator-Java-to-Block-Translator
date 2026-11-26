import React from 'react';
import { FileCode, ArrowRight } from 'lucide-react';
import { TranslationBreakdownItem } from '../types';

interface BreakdownTableProps {
  breakdown: TranslationBreakdownItem[];
  selectedLineNumber?: number | null;
  selectedBlockId?: string | null;
  onSelect?: (lineNumber?: number, blockId?: string) => void;
}

export const BreakdownTable: React.FC<BreakdownTableProps> = ({
  breakdown,
  selectedLineNumber,
  selectedBlockId,
  onSelect,
}) => {
  if (!breakdown || breakdown.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 bg-[#181614] border border-[#2E2925] rounded-lg text-[#8C857B] text-xs space-y-1.5">
        <p className="font-medium text-[#FAF6F0]">No line mappings generated yet</p>
        <p className="text-[11px] text-[#8C857B]">
          Convert Java statements to inspect line-by-line AST block mappings.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#181614] border border-[#2E2925] rounded-lg overflow-hidden text-xs">
      <div className="bg-[#121110] px-3.5 py-2.5 border-b border-[#2E2925] flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <FileCode className="w-3.5 h-3.5 text-[#CEB098] shrink-0" />
          <span className="font-semibold text-[#FAF6F0] truncate">Line AST Mapping</span>
          <span className="text-[#5C554D]" aria-hidden="true">·</span>
          <span className="text-[11px] font-mono tabular-nums text-[#A39B8E] shrink-0">
            {breakdown.length} statements
          </span>
        </div>
        <span className="text-[11px] text-[#A39B8E] shrink-0 hidden sm:inline">
          Click a row to jump to block in Visual Canvas
        </span>
      </div>

      <div className="overflow-x-auto max-h-[560px]">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 z-10 bg-[#141210]">
            <tr className="text-[#8C857B] border-b border-[#2E2925] text-[11px]">
              <th className="py-2 px-3 font-medium w-14 text-right">Line</th>
              <th className="py-2 px-3 font-medium w-2/5">Java Source Statement</th>
              <th className="py-2 px-3 font-medium w-1/4">MCreator Block</th>
              <th className="py-2 px-3 font-medium">Conversion Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#24201D] text-xs">
            {breakdown.map((item, index) => {
              const isSelected =
                (selectedLineNumber !== undefined && selectedLineNumber !== null && item.lineNumber === selectedLineNumber) ||
                (selectedBlockId !== undefined && selectedBlockId !== null && item.blockId === selectedBlockId);

              return (
                <tr
                  key={index}
                  onClick={() => onSelect?.(item.lineNumber, item.blockId)}
                  className={`transition-colors duration-100 cursor-pointer ${
                    isSelected
                      ? 'bg-[#28231F] text-[#FAF6F0]'
                      : 'hover:bg-[#1F1C19] text-[#FAF6F0]'
                  }`}
                >
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[11px] text-[#8C857B]">
                    {item.lineNumber ? (
                      <span className={isSelected ? 'text-[#CEB098] font-semibold' : 'text-[#A39B8E]'}>
                        L{item.lineNumber}
                      </span>
                    ) : (
                      <span className="text-[#5C554D]">—</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-[#FAF6F0] font-mono text-[11px] whitespace-pre-wrap break-all">
                    {item.javaLine}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-[#CEB098] font-medium">
                    <div className="flex items-center gap-1.5">
                      <ArrowRight className="w-3 h-3 text-[#8C857B] shrink-0" />
                      <span className="break-all">{item.mcreatorBlock}</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-[#A39B8E] leading-relaxed">
                    {item.explanation}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
