import React from 'react';
import { TranslationResult } from '../types';
import { ShieldCheck, Variable, Cpu, AlertTriangle, Layers, Database, ArrowUpRight } from 'lucide-react';

interface ProcedureSpecPanelProps {
  result: TranslationResult;
  onOpenBlockLibrary?: () => void;
}

export const ProcedureSpecPanel: React.FC<ProcedureSpecPanelProps> = ({
  result,
  onOpenBlockLibrary,
}) => {
  return (
    <div className="bg-[#181614] border border-[#2E2925] rounded-lg divide-y divide-[#2E2925] text-xs">
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#2E2925]">
        <section className="p-4 space-y-3">
          <div className="flex items-center gap-2 text-[#FAF6F0] font-semibold">
            <Cpu className="w-4 h-4 text-[#CEB098]" />
            <span>Element Specification</span>
          </div>
          <dl className="space-y-2 text-xs">
            <div className="flex justify-between items-start gap-3">
              <dt className="text-[#A39B8E] shrink-0">Element Name</dt>
              <dd
                className="text-[#FAF6F0] font-mono font-medium break-all text-right select-all"
                title={result.procedureName}
              >
                {result.procedureName}
              </dd>
            </div>
            <div className="flex justify-between items-center gap-3">
              <dt className="text-[#A39B8E]">Template Format</dt>
              <dd className="font-mono text-[#CEB098] font-medium">{result.fileExtension}</dd>
            </div>
            <div className="flex justify-between items-center gap-3">
              <dt className="text-[#A39B8E]">Root Trigger</dt>
              <dd className="font-mono text-[#FAF6F0]">{result.eventTrigger}</dd>
            </div>
            <div className="flex justify-between items-center gap-3">
              <dt className="text-[#A39B8E]">Target NeoForge</dt>
              <dd className="font-mono tabular-nums text-[#FAF6F0] font-medium">
                {result.targetNeoForgeVersion}
              </dd>
            </div>
            <div className="flex justify-between items-center gap-3">
              <dt className="text-[#A39B8E]">Matched Blocks</dt>
              <dd className="font-mono tabular-nums text-[#CEB098] font-medium">
                {result.matchedBlocksCount}
              </dd>
            </div>
          </dl>
        </section>

        <section className="p-4 space-y-3">
          <div className="flex items-center gap-2 text-[#FAF6F0] font-semibold">
            <Layers className="w-4 h-4 text-[#CEB098]" />
            <span>MCreator Dependencies</span>
          </div>
          <p className="text-[11px] text-[#A39B8E]">
            Provided automatically by MCreator procedure trigger context:
          </p>
          {result.dependencies.length > 0 ? (
            <div className="flex flex-wrap gap-x-3 gap-y-1.5 font-mono text-xs text-[#D8C4B6]">
              {result.dependencies.map((dep, idx) => (
                <span key={dep} className="inline-flex items-center gap-1.5">
                  <span className="text-[#CEB098]">{dep}</span>
                  {idx < result.dependencies.length - 1 && (
                    <span aria-hidden="true" className="text-[#5C554D]">·</span>
                  )}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-[#6E665C] italic text-xs">No dependencies required.</p>
          )}
        </section>
      </div>

      <section className="p-4 space-y-3">
        <div className="flex items-center gap-2 text-[#FAF6F0] font-semibold">
          <Variable className="w-4 h-4 text-[#CEB098]" />
          <span>Local Variables</span>
        </div>
        {result.variables.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#2E2925] text-[#8C857B] text-[11px]">
                  <th className="py-2 pr-4 font-medium">Variable Name</th>
                  <th className="py-2 pr-4 font-medium">Type</th>
                  <th className="py-2 font-medium">Initial Expression</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#24201D] text-[#FAF6F0] font-mono">
                {result.variables.map((v, i) => (
                  <tr key={i} className="hover:bg-[#1F1C19] transition-colors">
                    <td className="py-2 pr-4 font-medium text-[#CEB098]">{v.name}</td>
                    <td className="py-2 pr-4 text-[#D8C4B6]">{v.type}</td>
                    <td className="py-2 text-[#A39B8E]">{String(v.initialValue ?? 'None')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-[#6E665C] italic text-xs">No local procedure variables declared.</p>
        )}
      </section>

      {result.warnings && result.warnings.length > 0 && (
        <section className="p-4 space-y-2 bg-[#2A1D18]/60">
          <div className="flex items-center gap-2 text-amber-300 font-semibold">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Translation Warnings ({result.warnings.length})</span>
          </div>
          <ul className="list-disc pl-5 space-y-1 text-[11px] text-amber-200/90">
            {result.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-[#CEB098] font-semibold">
          <ShieldCheck className="w-4 h-4 text-[#CEB098]" />
          <span>NeoForge {result.targetNeoForgeVersion} Compatibility Notes</span>
        </div>
        <p className="text-xs text-[#FAF6F0] leading-relaxed">
          {result.neoForgeVersionNotes.compatibilityInfo}
        </p>
        <ul className="list-disc pl-5 space-y-1 text-[11px] text-[#A39B8E]">
          {result.neoForgeVersionNotes.syntaxDiffs.map((diff, i) => (
            <li key={i}>{diff}</li>
          ))}
        </ul>
      </section>

      <section className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-[#FAF6F0] font-semibold">
            <Database className="w-4 h-4 text-[#CEB098]" />
            <span>MCreator Block Registry</span>
          </div>
          <p className="text-[11px] text-[#A39B8E]">
            Browse all 1,114 registered MCreator procedure blocks, inputs, and NeoForge templates on demand.
          </p>
        </div>
        {onOpenBlockLibrary && (
          <button
            type="button"
            onClick={onOpenBlockLibrary}
            className="h-8 px-3.5 rounded-md bg-[#24201D] hover:bg-[#2E2925] text-[#CEB098] border border-[#524438] transition-colors duration-150 flex items-center gap-1.5 text-xs font-medium shrink-0 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CEB098]"
          >
            <span>Open Block Registry</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#CEB098]" />
          </button>
        )}
      </section>
    </div>
  );
};
