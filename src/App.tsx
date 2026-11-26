import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { Header } from './components/Header';
import { JavaEditorPanel } from './components/JavaEditorPanel';
import { VisualBlockCanvas } from './components/VisualBlockCanvas';
import { translateJavaToMCreator } from './lib/mcreatorConverter';
import { MCreatorElementType, NeoForgeVersion, TranslationResult } from './types';
import { Layers, FileCode, Cpu, ListCheck, Play, CheckCircle2, X, AlertCircle } from 'lucide-react';
import { CustomDropdown } from './components/CustomDropdown';

const BlockLibraryModal = lazy(() =>
  import('./components/BlockLibraryModal').then((m) => ({ default: m.BlockLibraryModal }))
);
const BlocklyXmlViewer = lazy(() =>
  import('./components/BlocklyXmlViewer').then((m) => ({ default: m.BlocklyXmlViewer }))
);
const ProcedureSpecPanel = lazy(() =>
  import('./components/ProcedureSpecPanel').then((m) => ({ default: m.ProcedureSpecPanel }))
);
const BreakdownTable = lazy(() =>
  import('./components/BreakdownTable').then((m) => ({ default: m.BreakdownTable }))
);

const DEFAULT_JAVA_INPUT = `package net.mcreator.thebackwoods.procedures;


public class SharpenedSplinterShardItemInInventoryTickProcedure {
\tpublic static void execute(LevelAccessor world, Entity entity) {
\t\tif (entity == null)
\t\t\treturn;
\t\tif (world.getLevelData().getGameTime() % 160 == 0) {
\t\t\tif (entity instanceof LivingEntity && !(entity instanceof LivingEntity _livEnt1 && _livEnt1.hasEffect(TheBackwoodsModMobEffects.INOCULATION_EFFECT))) {
\t\t\t\tentity.hurt(new DamageSource(world.holderOrThrow(DamageTypes.THORNS)), (float) 0.08);
\t\t\t}
\t\t}
\t}
}`;

export default function App() {
  const [code, setCode] = useState<string>(DEFAULT_JAVA_INPUT);
  const [lastConvertedCode, setLastConvertedCode] = useState<string>(DEFAULT_JAVA_INPUT);
  const [elementType, setElementType] = useState<MCreatorElementType>('procedure');
  const [neoForgeVersion, setNeoForgeVersion] = useState<NeoForgeVersion>('1.21.1');

  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [result, setResult] = useState<TranslationResult | null>(() => {
    try {
      return translateJavaToMCreator(DEFAULT_JAVA_INPUT, 'procedure', '1.21.1', 'auto');
    } catch {
      return null;
    }
  });
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [selectedMethod, setSelectedMethod] = useState<string | undefined>(
    () => result?.activeMethodName
  );
  const [isBlockLibraryOpen, setIsBlockLibraryOpen] = useState<boolean>(false);
  const [selectedLineNumber, setSelectedLineNumber] = useState<number | null>(null);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);

  const [showAlreadyConvertedToast, setShowAlreadyConvertedToast] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'visual' | 'xml' | 'spec' | 'breakdown'>('visual');

  const handleTranslate = (methodOverride?: string, force?: boolean) => {
    if (!code.trim()) return;

    const methodToUse = methodOverride !== undefined ? methodOverride : selectedMethod;
    if (
      !force &&
      result &&
      code.trim() === lastConvertedCode.trim() &&
      methodToUse === selectedMethod
    ) {
      setShowAlreadyConvertedToast(true);
      setTimeout(() => setShowAlreadyConvertedToast(false), 3500);
      return;
    }

    setIsTranslating(true);
    setError(null);
    setShowAlreadyConvertedToast(false);

    try {
      const res = translateJavaToMCreator(code, elementType, neoForgeVersion, 'auto', methodToUse);
      setResult(res);
      setLastConvertedCode(code);
      setSelectedLineNumber(null);
      setSelectedBlockId(null);
      if (res.activeMethodName) {
        setSelectedMethod(res.activeMethodName);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to convert Java code into MCreator Blockly XML.');
    } finally {
      setIsTranslating(false);
    }
  };

  const handleReset = () => {
    setCode('');
    setLastConvertedCode('');
    setResult(null);
    setError(null);
    setSelectedLineNumber(null);
    setSelectedBlockId(null);
  };

  const handleCopyXml = () => {
    if (!result?.blocklyXml) return;
    navigator.clipboard.writeText(result.blocklyXml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportFile = async () => {
    if (!result?.blocklyXml) return;
    const ext = result.fileExtension || '.ptpl';
    const filename = `${result.procedureName || 'MCreatorElement'}${ext}`;

    try {
      const pako = await import('pako');
      const xmlText = result.blocklyXml;
      const b64Text = btoa(unescape(encodeURIComponent(xmlText)));
      const compressedGzip = pako.gzip(b64Text);

      const blob = new Blob([compressedGzip], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export GZip template file:', err);
      const blob = new Blob([result.blocklyXml], { type: 'text/xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const isFirstMount = useRef(true);

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    if (code.trim()) {
      handleTranslate(undefined, true);
    }
  }, [elementType, neoForgeVersion]);

  const tabFallback = (
    <div className="h-full flex items-center justify-center text-xs text-[#A39B8E] py-12">
      Loading view...
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#121110] text-[#F5F2EB]">
      <Header
        elementType={elementType}
        onChangeElementType={setElementType}
        neoForgeVersion={neoForgeVersion}
        onChangeNeoForgeVersion={setNeoForgeVersion}
        onReset={handleReset}
        onExportFile={handleExportFile}
        onCopyXml={handleCopyXml}
        onOpenBlockLibrary={() => setIsBlockLibraryOpen(true)}
        copied={copied}
        hasResult={!!result}
        isTranslating={isTranslating}
        fileExtension={result?.fileExtension || '.ptpl'}
      />

      {isBlockLibraryOpen && (
        <Suspense fallback={null}>
          <BlockLibraryModal
            isOpen={isBlockLibraryOpen}
            onClose={() => setIsBlockLibraryOpen(false)}
          />
        </Suspense>
      )}

      {showAlreadyConvertedToast && (
        <div className="bg-[#1e2316] border-b border-emerald-600/50 px-4 py-2 flex items-center justify-between gap-2 text-emerald-200 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>
              <strong className="font-semibold">Already up to date.</strong> No changes detected in the Java source since the last conversion.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowAlreadyConvertedToast(false)}
            className="text-emerald-400 hover:text-emerald-100 p-0.5 rounded transition-colors cursor-pointer"
            aria-label="Dismiss notice"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {elementType === 'feature' && (
        <div className="bg-[#2a1d18] border-b border-amber-600/50 px-4 py-2 flex items-center justify-between gap-3 text-amber-200 text-xs flex-wrap sm:flex-nowrap">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              <strong className="font-semibold">Feature (.ftpl) note:</strong> Minecraft 1.20+ features require separate Configured &amp; Placed JSON definitions; single-file feature conversion is partial.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setElementType('procedure')}
            className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 rounded-md font-medium text-[11px] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            Switch to Procedure (.ptpl)
          </button>
        </div>
      )}

      <main className="flex-1 p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-3.5 max-w-[1920px] w-full mx-auto min-h-0 lg:h-[calc(100vh-3.05rem)]">
        <div className="lg:col-span-5 flex flex-col h-[520px] lg:h-full min-h-[380px]">
          <JavaEditorPanel
            code={code}
            onChangeCode={(newCode) => {
              setCode(newCode);
              setSelectedMethod(undefined);
            }}
            onTranslate={() => handleTranslate()}
            isTranslating={isTranslating}
            elementType={elementType}
            error={error}
            selectedLineNumber={selectedLineNumber}
          />
        </div>

        <div className="lg:col-span-7 flex flex-col h-[560px] lg:h-full min-h-[420px] bg-[#181614] border border-[#2E2925] rounded-lg overflow-hidden">
          <div className="bg-[#121110] border-b border-[#2E2925] px-3 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs min-w-0">
            <div className="flex items-center gap-1 overflow-x-auto min-w-0 scrollbar-none w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setActiveTab('visual')}
                className={`px-3 py-2.5 text-xs font-medium transition-colors flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer border-b-2 -mb-px ${
                  activeTab === 'visual'
                    ? 'border-[#CEB098] text-[#FAF6F0]'
                    : 'border-transparent text-[#A39B8E] hover:text-[#FAF6F0]'
                }`}
              >
                <Layers className="w-3.5 h-3.5 shrink-0" />
                <span>Visual Blocks</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('xml')}
                className={`px-3 py-2.5 text-xs font-medium transition-colors flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer border-b-2 -mb-px ${
                  activeTab === 'xml'
                    ? 'border-[#CEB098] text-[#FAF6F0]'
                    : 'border-transparent text-[#A39B8E] hover:text-[#FAF6F0]'
                }`}
              >
                <FileCode className="w-3.5 h-3.5 shrink-0" />
                <span>Blockly XML</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('spec')}
                className={`px-3 py-2.5 text-xs font-medium transition-colors flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer border-b-2 -mb-px ${
                  activeTab === 'spec'
                    ? 'border-[#CEB098] text-[#FAF6F0]'
                    : 'border-transparent text-[#A39B8E] hover:text-[#FAF6F0]'
                }`}
              >
                <Cpu className="w-3.5 h-3.5 shrink-0" />
                <span>Element Spec</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('breakdown')}
                className={`px-3 py-2.5 text-xs font-medium transition-colors flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer border-b-2 -mb-px ${
                  activeTab === 'breakdown'
                    ? 'border-[#CEB098] text-[#FAF6F0]'
                    : 'border-transparent text-[#A39B8E] hover:text-[#FAF6F0]'
                }`}
              >
                <ListCheck className="w-3.5 h-3.5 shrink-0" />
                <span>AST Mapping</span>
              </button>
            </div>

            {result && (
              <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 min-w-0 w-full sm:w-auto pb-2 sm:pb-0">
                {result.detectedMethods && result.detectedMethods.length > 1 && (
                  <CustomDropdown
                    value={result.activeMethodName || result.detectedMethods[0]?.signature}
                    onChange={(m) => {
                      setSelectedMethod(m);
                      handleTranslate(m, true);
                    }}
                    prefix="Method"
                    mono
                    align="right"
                    options={result.detectedMethods.map((m) => {
                      const isDelegator = /^execute\s*\([\s\S]*?\);?$/.test(
                        m.body.trim().replace(/\/\/.*$/gm, '').trim()
                      );
                      let badge = '';
                      if (m.isMainProcedure) badge = 'Main Procedure';
                      else if (isDelegator) badge = 'Bridge -> execute';
                      return {
                        value: m.signature,
                        label: `${m.name} (${m.statementCount} stmts)`,
                        description: badge ? `${badge} · ${m.signature}` : m.signature,
                      };
                    })}
                  />
                )}
                <span
                  className="text-[11px] font-mono text-[#CEB098] truncate max-w-[200px] sm:max-w-[240px] md:max-w-[320px] shrink min-w-0"
                  title={`${result.procedureName}${result.fileExtension}`}
                >
                  {result.procedureName}
                  {result.fileExtension}
                </span>
              </div>
            )}
          </div>

          <div className="flex-1 p-3 bg-[#0F0E0D] overflow-auto min-h-0 flex flex-col">
            {isTranslating ? (
              <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-12">
                <div className="w-7 h-7 border-2 border-[#CEB098]/30 border-t-[#CEB098] rounded-full animate-spin" />
                <p className="text-xs font-mono text-[#FAF6F0]">
                  Converting Java AST to MCreator 2026.1 Blockly XML...
                </p>
              </div>
            ) : !result ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-[#8C857B] text-xs gap-2 py-12">
                <Play className="w-7 h-7 text-[#5C554D]" />
                <p className="font-medium text-[#FAF6F0]">No blocks generated yet</p>
                <p className="text-[11px] text-[#8C857B]">
                  Paste Java code on the left and click &ldquo;Convert Code to Blocks&rdquo;.
                </p>
              </div>
            ) : (
              <>
                {activeTab === 'visual' && (
                  <VisualBlockCanvas
                    ast={result.visualAST}
                    eventTrigger={result.eventTrigger}
                    procedureName={result.procedureName}
                    selectedLineNumber={selectedLineNumber}
                    selectedBlockId={selectedBlockId}
                    onSelectBlock={(id, line) => {
                      setSelectedBlockId(id);
                      if (line) setSelectedLineNumber(line);
                    }}
                  />
                )}

                {activeTab === 'xml' && (
                  <Suspense fallback={tabFallback}>
                    <BlocklyXmlViewer
                      xml={result.blocklyXml}
                      procedureName={result.procedureName}
                      fileExtension={result.fileExtension}
                      onCopyXml={handleCopyXml}
                      onExportPt={handleExportFile}
                      copied={copied}
                    />
                  </Suspense>
                )}

                {activeTab === 'spec' && (
                  <Suspense fallback={tabFallback}>
                    <ProcedureSpecPanel
                      result={result}
                      onOpenBlockLibrary={() => setIsBlockLibraryOpen(true)}
                    />
                  </Suspense>
                )}

                {activeTab === 'breakdown' && (
                  <Suspense fallback={tabFallback}>
                    <BreakdownTable
                      breakdown={result.translationBreakdown}
                      selectedLineNumber={selectedLineNumber}
                      selectedBlockId={selectedBlockId}
                      onSelect={(line, blockId) => {
                        setSelectedLineNumber(line ?? null);
                        setSelectedBlockId(blockId ?? null);
                        setActiveTab('visual');
                      }}
                    />
                  </Suspense>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
