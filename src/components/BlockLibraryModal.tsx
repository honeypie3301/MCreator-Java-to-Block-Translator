import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { MCREATOR_BLOCK_DATABASE } from '../data/mcreatorBlocksDatabase';
import { BlockDefinition } from '../types';
import { Search, X, BookOpen } from 'lucide-react';

interface BlockLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CATEGORY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  'Block procedures': { bg: '#795548', text: '#ffffff', border: '#4e342e' },
  'Command parameters': { bg: '#815ba5', text: '#ffffff', border: '#4e3568' },
  'Damage procedures': { bg: '#ad336d', text: '#ffffff', border: '#6b1840' },
  'Direction procedures': { bg: '#935116', text: '#ffffff', border: '#572e0a' },
  'Entity procedures': { bg: '#5ba58c', text: '#ffffff', border: '#376454' },
  'Item procedures': { bg: '#d32f2f', text: '#ffffff', border: '#b71c1c' },
  'Player procedures': { bg: '#00acc1', text: '#ffffff', border: '#006064' },
  'Projectile procedures': { bg: '#8a4f9e', text: '#ffffff', border: '#532661' },
  'Slot & GUI procedures': { bg: '#488b49', text: '#ffffff', border: '#275728' },
  'World procedures': { bg: '#a58c5b', text: '#ffffff', border: '#645435' },
  'Minecraft components': { bg: '#00897b', text: '#ffffff', border: '#004d40' },
  'Custom variables': { bg: '#a55b80', text: '#ffffff', border: '#64354c' },
  'Flow control': { bg: '#5b80a5', text: '#ffffff', border: '#354d64' },
  'Logic': { bg: '#5ba58c', text: '#ffffff', border: '#376454' },
  'Math': { bg: '#5b67a5', text: '#ffffff', border: '#353c64' },
  'Vectors': { bg: '#7058a6', text: '#ffffff', border: '#44316e' },
  'Text': { bg: '#00897b', text: '#ffffff', border: '#004d40' },
  'Date and time': { bg: '#5c6bc0', text: '#ffffff', border: '#283593' },
  'MCreator Link': { bg: '#689f38', text: '#ffffff', border: '#3a611f' },
  'Advanced': { bg: '#7b5ba5', text: '#ffffff', border: '#4b3564' },
  'Procedure templates': { bg: '#5ba55b', text: '#ffffff', border: '#3c6e3c' },
};

export const ALL_TOOLBOX_CATEGORIES = [
  'All Blocks',
  'Block procedures',
  'Command parameters',
  'Damage procedures',
  'Direction procedures',
  'Entity procedures',
  'Item procedures',
  'Player procedures',
  'Projectile procedures',
  'Slot & GUI procedures',
  'World procedures',
  'Minecraft components',
  'Custom variables',
  'Flow control',
  'Logic',
  'Math',
  'Vectors',
  'Text',
  'Date and time',
  'MCreator Link',
  'Advanced',
];

function cleanStr(str?: string): string {
  if (!str) return '';
  return str.replace(/^[\"'"]+|[\"'"]+$/g, '').trim();
}

export function getBlockCanonicalCategory(block: BlockDefinition): string {
  const id = cleanStr(block.id).toLowerCase();
  const tb = cleanStr(block.toolbox);
  const cat = cleanStr(block.category).toLowerCase();

  if (id === 'create_vec3' || id.startsWith('vector_') || id.endsWith('_vector') || cat === 'vector') return 'Vectors';
  if (id === 'cancel_event') return 'Damage procedures';
  if (id.startsWith('get_command_parameter_') || id.includes('command_parameter') || cat === 'command_param') return 'Command parameters';
  if (id.startsWith('datetime_') || cat === 'datetime') return 'Date and time';
  if (id.startsWith('mcreator_link_') || cat === 'mcreator_link' || id.includes('digital_pin') || id.includes('analog_pin')) return 'MCreator Link';
  if (id.startsWith('text_') || id === 'text_print' || id === 'text_log' || cat === 'text') return 'Text';
  if (id.startsWith('projectile_') || id.startsWith('shoot_projectile') || cat === 'projectile') return 'Projectile procedures';
  if (id.startsWith('damage_') || cat === 'damage' || id.includes('deal_damage')) return 'Damage procedures';

  if (tb === 'Block procedures' || tb === 'Block data procedures' || tb === 'Block actions') return 'Block procedures';
  if (tb === 'Command parameters' || tb === 'commands' || tb === 'Command procedures') return 'Command parameters';
  if (tb === 'Damage procedures' || tb === 'damagesources') return 'Damage procedures';
  if (tb === 'Direction procedures' || tb === 'directionactions') return 'Direction procedures';
  if (tb === 'Player procedures' || tb === 'playermanagement' || tb === 'playerdata') return 'Player procedures';
  if (tb === 'Entity procedures' || tb === 'Entity management procedures' || tb === 'Entity data procedures' || tb === 'entitymanagement' || tb === 'entitydata') return 'Entity procedures';
  if (tb === 'Item procedures' || tb === 'itemmanagement' || tb === 'itemdata') return 'Item procedures';
  if (tb === 'Projectile procedures' || tb === 'projectilemanagement') return 'Projectile procedures';
  if (tb === 'Slot & GUI procedures' || tb === 'guimanagement') return 'Slot & GUI procedures';
  if (tb === 'World procedures' || tb === 'World management procedures' || tb === 'World data procedures' || tb === 'worldmanagement' || tb === 'worlddata') return 'World procedures';
  if (tb === 'Minecraft components' || tb === 'mcelements') return 'Minecraft components';
  if (tb === 'Custom variables') return 'Custom variables';
  if (tb === 'Flow control' || tb === 'logicloops') return 'Flow control';
  if (tb === 'Logic' || tb === 'logicoperations') return 'Logic';
  if (tb === 'Math' || tb === 'Math procedures') return 'Math';
  if (tb === 'Vectors' || tb === 'Vector procedures') return 'Vectors';
  if (tb === 'Text') return 'Text';
  if (tb === 'Date and time') return 'Date and time';
  if (tb === 'MCreator Link') return 'MCreator Link';
  if (tb === 'Advanced') return 'Advanced';
  if (tb === 'Procedure templates') return 'Flow control';

  if (
    id.startsWith('player_') ||
    id.includes('food_level') ||
    id.includes('saturation') ||
    id.includes('xp_level') ||
    id.includes('xp_points') ||
    id.includes('advancement') ||
    id.includes('achievement') ||
    id.includes('gamemode') ||
    id.includes('actionbar') ||
    id.includes('allow_build') ||
    id.includes('allow_fly') ||
    id.includes('make_fly') ||
    id.includes('open_gui') ||
    id.includes('close_gui') ||
    id.includes('permission') ||
    cat === 'player'
  ) {
    return 'Player procedures';
  }

  if (id.startsWith('variables_') || cat === 'variable') return 'Custom variables';

  if (
    id.startsWith('set_event_param_') ||
    id.startsWith('call_procedure_') ||
    id.startsWith('dependency_') ||
    id.startsWith('custom_code') ||
    id === 'not_null_check' ||
    id === 'no_entity' ||
    id === 'entity_static_type' ||
    id === 'is_mod_loaded' ||
    id === 'debug_marker' ||
    id === 'set_event_result' ||
    cat === 'advanced'
  ) {
    return 'Advanced';
  }

  if (id.startsWith('projectile') || id.startsWith('projectiles_') || cat === 'projectile') return 'Projectile procedures';
  if (id.startsWith('direction_') || cat === 'direction') return 'Direction procedures';
  if (id.startsWith('gui_') || id.startsWith('slot_') || cat === 'gui') return 'Slot & GUI procedures';
  if (id.startsWith('component_') || cat === 'component') return 'Minecraft components';
  if (id.startsWith('controls_') || id.startsWith('procedure_retval_') || cat === 'control') return 'Flow control';
  if (id.startsWith('logic_') || cat === 'logic') return 'Logic';
  if (id.startsWith('math_') || cat === 'math') return 'Math';
  if (id.startsWith('block_') || cat === 'block') return 'Block procedures';
  if (id.startsWith('entity_') || id.startsWith('aitask_') || cat === 'entity' || cat === 'ai') return 'Entity procedures';
  if (id.startsWith('item_') || cat === 'item') return 'Item procedures';
  if (id.startsWith('world_') || cat === 'world') return 'World procedures';

  const tbLower = tb.toLowerCase();
  if (tbLower.includes('player')) return 'Player procedures';
  if (tbLower.includes('command')) return 'Command parameters';
  if (tbLower.includes('damage')) return 'Damage procedures';
  if (tbLower.includes('direction')) return 'Direction procedures';
  if (tbLower.includes('entity')) return 'Entity procedures';
  if (tbLower.includes('item')) return 'Item procedures';
  if (tbLower.includes('projectile')) return 'Projectile procedures';
  if (tbLower.includes('slot') || tbLower.includes('gui')) return 'Slot & GUI procedures';
  if (tbLower.includes('world')) return 'World procedures';
  if (tbLower.includes('component')) return 'Minecraft components';
  if (tbLower.includes('variable')) return 'Custom variables';
  if (tbLower.includes('flow') || tbLower.includes('control')) return 'Flow control';
  if (tbLower.includes('logic')) return 'Logic';
  if (tbLower.includes('math')) return 'Math';
  if (tbLower.includes('vector')) return 'Vectors';
  if (tbLower.includes('text')) return 'Text';
  if (tbLower.includes('date') || tbLower.includes('time')) return 'Date and time';
  if (tbLower.includes('link')) return 'MCreator Link';
  if (tbLower.includes('block')) return 'Block procedures';

  return 'Advanced';
}

interface IndexedBlockItem {
  block: BlockDefinition;
  canonicalCategory: string;
  theme: { bg: string; text: string; border: string };
  searchKey: string;
  subBreadcrumb: string;
}

const STATIC_UNIQUE_BLOCKS: BlockDefinition[] = (() => {
  const map = new Map<string, BlockDefinition>();
  for (const b of MCREATOR_BLOCK_DATABASE) {
    const cleanId = cleanStr(b.id);
    if (!map.has(cleanId) || (b.toolbox && b.toolboxPath)) {
      map.set(cleanId, b);
    }
  }
  return Array.from(map.values());
})();

const STATIC_INDEXED_BLOCKS: IndexedBlockItem[] = STATIC_UNIQUE_BLOCKS.map((block) => {
  const canonicalCategory = getBlockCanonicalCategory(block);
  const theme = CATEGORY_COLORS[canonicalCategory] || {
    bg: '#5b80a5',
    text: '#ffffff',
    border: '#354d64',
  };

  let subBreadcrumb = '';
  if (block.toolboxPath) {
    if (block.toolboxPath.includes('-> Data') || block.toolboxPath.includes('Check data')) subBreadcrumb = 'Data';
    else if (block.toolboxPath.includes('-> Actions') || block.toolboxPath.includes('Management')) subBreadcrumb = 'Actions';
  } else if (block.toolbox) {
    if (block.toolbox.includes('data')) subBreadcrumb = 'Data';
    else if (block.toolbox.includes('management') || block.toolbox.includes('action')) subBreadcrumb = 'Actions';
  }

  const javaKeywords = (block.javaPatterns || []).join(' ');
  const searchKey = `${block.title || ''} ${block.mcreatorType || ''} ${block.id || ''} ${block.description || ''} ${canonicalCategory} ${subBreadcrumb} ${javaKeywords}`.toLowerCase();

  return {
    block,
    canonicalCategory,
    theme,
    searchKey,
    subBreadcrumb,
  };
});

const STATIC_CATEGORY_COUNTS: Record<string, number> = (() => {
  const counts: Record<string, number> = { 'All Blocks': STATIC_INDEXED_BLOCKS.length };
  for (const cat of ALL_TOOLBOX_CATEGORIES) {
    if (cat === 'All Blocks') continue;
    counts[cat] = 0;
  }
  for (const item of STATIC_INDEXED_BLOCKS) {
    const cat = item.canonicalCategory;
    if (counts[cat] !== undefined) {
      counts[cat]++;
    } else {
      counts['Advanced'] = (counts['Advanced'] || 0) + 1;
    }
  }
  return counts;
})();

const PAGE_SIZE = 48;

export const BlockLibraryModal: React.FC<BlockLibraryModalProps> = ({ isOpen, onClose }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Blocks');
  const [displayLimit, setDisplayLimit] = useState<number>(PAGE_SIZE);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDisplayLimit(PAGE_SIZE);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [searchQuery, selectedCategory]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const isAll = selectedCategory === 'All Blocks';

    return STATIC_INDEXED_BLOCKS.filter((item) => {
      if (!isAll && item.canonicalCategory !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return item.searchKey.includes(q);
    });
  }, [searchQuery, selectedCategory]);

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 400) {
      setDisplayLimit((prev) => Math.min(prev + PAGE_SIZE, filteredItems.length));
    }
  }, [filteredItems.length]);

  if (!isOpen) return null;

  const visibleItems = filteredItems.slice(0, displayLimit);
  const hasMore = displayLimit < filteredItems.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-2 sm:p-4 overflow-hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="MCreator Procedure Block Registry"
    >
      <div
        className="bg-[#161412] border border-[#3B342E] rounded-xl w-full max-w-6xl h-[92vh] max-h-[92vh] sm:h-[88vh] flex flex-col shadow-2xl overflow-hidden text-xs text-[#FAF6F0]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#121110] border-b border-[#2A2622] px-4 py-3 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <BookOpen className="w-4 h-4 text-[#CEB098] shrink-0" />
            <div className="min-w-0 flex items-baseline gap-2 flex-wrap">
              <h2 className="font-semibold text-sm text-[#FAF6F0] truncate">
                MCreator Procedure Block Registry
              </h2>
              <span className="text-[11px] font-mono tabular-nums text-[#A39B8E]">
                {STATIC_UNIQUE_BLOCKS.length.toLocaleString()} blocks · NeoForge 1.21.1 / 26.1.2
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 inline-flex items-center justify-center rounded-md bg-[#24201D] hover:bg-[#2E2925] text-[#A39B8E] hover:text-[#FAF6F0] border border-[#3B342E] transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CEB098]"
            title="Close (Esc)"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-[#181614] border-b border-[#2A2622] px-4 py-2.5 flex items-center justify-between gap-3 flex-wrap text-xs shrink-0">
          <div className="relative flex-1 min-w-[200px] max-w-xl">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#7E756B]" />
            <input
              type="text"
              placeholder="Search blocks by name, ID, or Java pattern (e.g. burn, entity_isburning)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-8 pl-8 pr-8 bg-[#100F0E] border border-[#2A2622] rounded-md text-xs text-[#FAF6F0] placeholder-[#6E665D] outline-none focus:border-[#CEB098] transition-colors"
              autoFocus
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#7E756B] hover:text-[#FAF6F0] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="text-[11px] font-mono tabular-nums text-[#A39B8E] shrink-0 ml-auto">
            Showing <span className="text-[#CEB098] font-semibold">{visibleItems.length}</span> of{' '}
            {filteredItems.length}
          </div>
        </div>

        <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0">
          <div className="md:w-56 bg-[#121110] border-b md:border-b-0 md:border-r border-[#2A2622] p-2 overflow-x-auto md:overflow-y-auto shrink-0 flex md:flex-col gap-1 text-xs scrollbar-none">
            {ALL_TOOLBOX_CATEGORIES.map((cat) => {
              const theme = CATEGORY_COLORS[cat] || { bg: '#4A423B', text: '#ffffff', border: '#332D28' };
              const isSelected = selectedCategory === cat;
              const count = STATIC_CATEGORY_COUNTS[cat] || 0;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-left px-2.5 py-1.5 rounded-md transition-colors flex items-center justify-between cursor-pointer shrink-0 md:w-full gap-2 whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#28231F] text-[#FAF6F0] border border-[#524438] font-medium'
                      : 'text-[#A39B8E] hover:text-[#FAF6F0] hover:bg-[#1A1816] border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 truncate">
                    {cat !== 'All Blocks' && (
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: theme.bg }}
                      />
                    )}
                    <span className="truncate">{cat}</span>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-[#7E756B] shrink-0">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex-1 p-4 overflow-y-auto bg-[#0F0E0D] flex flex-col min-h-0"
          >
            {filteredItems.length === 0 ? (
              <div className="py-16 flex flex-col items-center justify-center text-center text-[#7E756B] space-y-2">
                <Search className="w-8 h-8 text-[#4A423B]" />
                <p className="text-xs font-medium text-[#A39B8E]">
                  No MCreator procedure blocks match your search.
                </p>
                <p className="text-[11px] text-[#7E756B]">
                  Try searching for "burn", "entity_isburning", "world", or "controls_if".
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 auto-rows-max">
                  {visibleItems.map(({ block, canonicalCategory, theme, subBreadcrumb }) => (
                    <div
                      key={block.id}
                      className="bg-[#161412] border border-[#28231F] hover:border-[#524438] rounded-lg p-3.5 flex flex-col justify-between gap-2.5 transition-colors min-w-0 overflow-hidden"
                    >
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-[11px] text-[#A39B8E] min-w-0">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: theme.bg }}
                          />
                          <span className="truncate">
                            {canonicalCategory.replace(' procedures', '')}
                            {subBreadcrumb ? ` · ${subBreadcrumb}` : ''}
                          </span>
                        </div>

                        <h3 className="font-semibold text-xs text-[#FAF6F0] leading-snug line-clamp-1">
                          {block.label || block.title || block.mcreatorType || block.id}
                        </h3>

                        <div
                          className="font-mono text-[11px] text-[#CEB098] truncate"
                          title={block.mcreatorType || block.id}
                        >
                          {block.mcreatorType || block.id}
                        </div>

                        {block.description && (
                          <p className="text-[11px] text-[#A39B8E] line-clamp-2 leading-relaxed">
                            {block.description}
                          </p>
                        )}
                      </div>

                      <div className="pt-2 border-t border-[#221E1B] flex items-center justify-between text-[11px] font-mono text-[#7E756B] gap-2">
                        {block.output || (block as any).outputType ? (
                          <span className="text-[#82D182] truncate">
                            Output: {block.output || (block as any).outputType}
                          </span>
                        ) : (
                          <span className="text-[#85A4C4]">Statement</span>
                        )}

                        {block.fields && block.fields.length > 0 && (
                          <span className="tabular-nums shrink-0 text-[#A39B8E]">
                            {block.fields.length} field{block.fields.length === 1 ? '' : 's'}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {hasMore && (
                  <div className="py-5 text-center">
                    <button
                      type="button"
                      onClick={() => setDisplayLimit((prev) => Math.min(prev + PAGE_SIZE, filteredItems.length))}
                      className="h-8 px-4 bg-[#24201D] hover:bg-[#2E2925] border border-[#524438] text-[#CEB098] rounded-md text-xs font-medium transition-colors cursor-pointer"
                    >
                      Load More ({filteredItems.length - visibleItems.length} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
