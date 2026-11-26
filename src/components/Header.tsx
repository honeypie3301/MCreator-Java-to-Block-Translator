import React from 'react';
import { Blocks, Download, Copy, Check, RotateCcw, Layers, BookOpen } from 'lucide-react';
import { MCreatorElementType, NeoForgeVersion } from '../types';
import { CustomDropdown } from './CustomDropdown';

interface HeaderProps {
  elementType: MCreatorElementType;
  onChangeElementType: (type: MCreatorElementType) => void;
  neoForgeVersion: NeoForgeVersion;
  onChangeNeoForgeVersion: (ver: NeoForgeVersion) => void;
  onReset: () => void;
  onExportFile: () => void;
  onCopyXml: () => void;
  onOpenBlockLibrary: () => void;
  copied: boolean;
  hasResult: boolean;
  isTranslating: boolean;
  fileExtension: string;
}

export const Header: React.FC<HeaderProps> = ({
  elementType,
  onChangeElementType,
  neoForgeVersion,
  onChangeNeoForgeVersion,
  onReset,
  onExportFile,
  onCopyXml,
  onOpenBlockLibrary,
  copied,
  hasResult,
  isTranslating,
  fileExtension,
}) => {
  return (
    <header className="border-b border-[#2A2622] bg-[#161412] px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-40 text-[#F5F2EB] text-xs min-w-0">
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="w-7 h-7 rounded-md bg-[#2A241F] border border-[#52463C] flex items-center justify-center shrink-0">
          <Blocks className="w-4 h-4 text-[#CEB098]" />
        </div>
        <h1 className="text-sm font-semibold tracking-tight text-[#FAF6F0] whitespace-nowrap shrink-0">
          MCreator Block Translator
        </h1>
      </div>

      <div className="flex items-center flex-wrap gap-2 min-w-0 justify-end">
        <CustomDropdown<MCreatorElementType>
          value={elementType}
          onChange={onChangeElementType}
          icon={<Layers className="w-3.5 h-3.5 text-[#CEB098]" />}
          align="left"
          options={[
            { value: 'procedure', label: 'Procedure (.ptpl)', description: 'Event listener & procedural logic' },
            { value: 'ai_task', label: 'Entity AI Goals (.aitpl)', description: 'Extracts registerGoals() from Entity Java' },
            { value: 'command', label: 'Command (.cmdtpl)', description: 'Chat & console command listener' },
            { value: 'feature', label: 'Feature (.ftpl)', description: 'Worldgen feature placement' },
          ]}
        />

        <CustomDropdown<NeoForgeVersion>
          value={neoForgeVersion}
          onChange={onChangeNeoForgeVersion}
          prefix="NeoForge"
          mono
          align="right"
          options={[
            { value: '1.21.1', label: '1.21.1', description: 'Standard NeoForge 1.21.1 LTS syntax' },
            { value: '26.1.2', label: '26.1.2', description: 'MCreator 2026.1 modern syntax' },
          ]}
        />

        <button
          type="button"
          onClick={onOpenBlockLibrary}
          className="h-8 px-3 text-xs font-medium rounded-md text-[#CEB098] hover:text-[#FAF6F0] bg-[#24201D] hover:bg-[#2E2925] border border-[#524438] transition-colors duration-150 flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CEB098]"
          title="Browse MCreator procedure block registry"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#CEB098]" />
          <span>Block Registry</span>
        </button>

        {hasResult && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onCopyXml}
              className="h-8 px-3 text-xs font-medium rounded-md bg-[#24201D] hover:bg-[#2E2925] text-[#FAF6F0] border border-[#423A33] transition-colors duration-150 flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CEB098]"
              title="Copy MCreator Blockly XML"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#CEB098]" /> : <Copy className="w-3.5 h-3.5 text-[#A39B8E]" />}
              <span>{copied ? 'Copied' : 'Copy XML'}</span>
            </button>

            <button
              type="button"
              onClick={onExportFile}
              className="h-8 px-3.5 text-xs font-semibold rounded-md bg-[#CEB098] hover:bg-[#E2D2C3] active:bg-[#B89980] text-[#121110] transition-colors duration-150 flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E2D2C3]"
              title={`Download ${fileExtension} template for MCreator`}
            >
              <Download className="w-3.5 h-3.5 text-[#121110]" />
              <span>Export {fileExtension}</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={onReset}
          disabled={isTranslating}
          className="h-8 w-8 inline-flex items-center justify-center rounded-md bg-[#1F1C19] hover:bg-[#2A2622] text-[#A39B8E] hover:text-[#FAF6F0] border border-[#3B342E] transition-colors duration-150 disabled:opacity-40 cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CEB098]"
          title="Clear Code Input"
          aria-label="Clear Code Input"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};
