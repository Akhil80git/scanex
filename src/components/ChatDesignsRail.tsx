import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Layers,
  MousePointerClick,
  Plus,
  Redo2,
  Search,
  Sparkles,
  Undo2,
  Wand2,
} from 'lucide-react';
import type {
  CarouselShapeMode,
  CarouselVariant,
  InteractiveAction,
  MobileImageBlock,
  MotionPreset,
} from '../lib/pageCanvasUtils';
import { PAGE_TEMPLATES, type PageTemplateDefinition, type PageTemplateId } from '../lib/pageTemplates';

export type ChatRailTab = 'full' | 'half' | 'widgets' | 'effects';

export type ChatDesignHoverPreview =
  | {
      kind: 'template';
      templateId: PageTemplateId;
      name: string;
      badge: string;
      subtitle: string;
    }
  | {
      kind: 'widget';
      label: string;
      hint: string;
      variant: CarouselVariant;
      shape: CarouselShapeMode;
      autoPlay?: boolean;
    }
  | { kind: 'interaction'; action: InteractiveAction; label: string; hint: string }
  | { kind: 'motion'; preset: MotionPreset; label: string }
  | { kind: 'backdrop'; preset: StudioBackdropPreset };

export interface StudioBackdropPreset {
  id: string;
  label: string;
  pageBg: string;
  pageBackdrop?: string;
}

export const CHAT_STUDIO_BACKDROPS: StudioBackdropPreset[] = [
  { id: 'white', label: 'Pure White', pageBg: '#ffffff', pageBackdrop: undefined },
  { id: 'slate', label: 'Swiss Slate', pageBg: '#f1f5f9', pageBackdrop: undefined },
  { id: 'ivory', label: 'Atelier Ivory', pageBg: '#faf7f2', pageBackdrop: undefined },
  {
    id: 'blush',
    label: 'Blush Silk',
    pageBg: '#fff1f2',
    pageBackdrop:
      'radial-gradient(circle at 20% 14%, rgba(251,113,133,0.15), transparent 44%), linear-gradient(165deg, #fff1f2 0%, #ffe4e6 55%, #fff5f5 100%)',
  },
  {
    id: 'botanical',
    label: 'Botanical',
    pageBg: '#fbf5ee',
    pageBackdrop:
      'radial-gradient(circle at 12% 16%, rgba(244,114,182,0.16), transparent 44%), radial-gradient(circle at 88% 42%, rgba(52,211,153,0.16), transparent 46%), linear-gradient(160deg, #fdf8f2 0%, #f6ece1 60%, #f2f7f4 100%)',
  },
  {
    id: 'jewel',
    label: 'Jewel Bronze',
    pageBg: '#0c0b16',
    pageBackdrop:
      'radial-gradient(circle at 18% 12%, rgba(245,158,11,0.22), transparent 45%), radial-gradient(circle at 82% 38%, rgba(236,72,153,0.18), transparent 48%), linear-gradient(165deg, #0b0a14 0%, #191326 55%, #0c101d 100%)',
  },
  {
    id: 'kaleidoscope',
    label: 'Kaleidoscope',
    pageBg: '#07111f',
    pageBackdrop:
      'radial-gradient(circle at 80% 14%, rgba(56,189,248,0.24), transparent 46%), radial-gradient(circle at 14% 62%, rgba(168,85,247,0.22), transparent 50%), linear-gradient(155deg, #07111f 0%, #0f172a 55%, #160c28 100%)',
  },
  {
    id: 'prism',
    label: 'Cyber Prism',
    pageBg: '#060913',
    pageBackdrop:
      'radial-gradient(circle at 50% 8%, rgba(6,182,212,0.25), transparent 48%), radial-gradient(circle at 85% 75%, rgba(99,102,241,0.2), transparent 44%), linear-gradient(175deg, #050811 0%, #0b1326 60%, #070b18 100%)',
  },
  {
    id: 'royal',
    label: 'Royal Emerald',
    pageBg: '#071c17',
    pageBackdrop:
      'radial-gradient(circle at 50% 10%, rgba(245,158,11,0.24), transparent 45%), radial-gradient(circle at 18% 72%, rgba(16,185,129,0.2), transparent 48%), linear-gradient(170deg, #061813 0%, #0a2920 55%, #071412 100%)',
  },
  {
    id: 'deck-indigo',
    label: 'Indigo 3D',
    pageBg: '#0b1120',
    pageBackdrop:
      'radial-gradient(circle at 80% 18%, rgba(99,102,241,0.22), transparent 46%), linear-gradient(170deg, #0b1120 0%, #111936 60%, #090e1a 100%)',
  },
  {
    id: 'reels-plum',
    label: 'Velvet Plum',
    pageBg: '#120d16',
    pageBackdrop:
      'radial-gradient(circle at 20% 20%, rgba(244,63,94,0.2), transparent 46%), linear-gradient(165deg, #120d16 0%, #1d1124 55%, #0d0a12 100%)',
  },
  {
    id: 'holo-void',
    label: 'Holo Void',
    pageBg: '#06070d',
    pageBackdrop:
      'radial-gradient(circle at 50% 15%, rgba(56,189,248,0.22), transparent 48%), radial-gradient(circle at 20% 80%, rgba(168,85,247,0.2), transparent 45%), linear-gradient(175deg, #06070d 0%, #0c1226 60%, #06070d 100%)',
  },
];

const MOTION_ITEMS: Array<{ id: MotionPreset; label: string }> = [
  { id: 'none', label: 'Static' },
  { id: 'fade-up', label: 'Fade Up' },
  { id: 'float-y', label: 'Float Y' },
  { id: 'ken-burns', label: 'Ken Burns' },
  { id: 'shimmer-sweep', label: 'Shimmer' },
  { id: 'pulse-glow', label: 'Pulse Glow' },
  { id: 'hover-lift', label: 'Hover Lift' },
  { id: 'tilt-sway', label: 'Tilt Sway' },
  { id: '3d-tilt', label: '3D Tilt' },
  { id: 'breath-scale', label: 'Breath' },
  { id: 'neon-aura', label: 'Neon Aura' },
  { id: 'elastic-pop', label: 'Elastic Pop' },
];

const INTERACTIVE_WIDGET_ITEMS: Array<{
  id: string;
  label: string;
  hint: string;
  variant: CarouselVariant;
  shape: CarouselShapeMode;
  autoPlay?: boolean;
}> = [
  {
    id: 'strip-clean',
    label: 'Swipe Product Strip',
    hint: 'Scrollable rounded product cards',
    variant: 'strip',
    shape: 'rect',
  },
  {
    id: 'strip-auto',
    label: 'Auto-Glide Runway',
    hint: 'Smooth continuous carousel',
    variant: 'strip',
    shape: 'rect',
    autoPlay: true,
  },
  {
    id: 'deck-clean',
    label: '3D Card Deck',
    hint: 'Swipeable stacked cards',
    variant: 'deck',
    shape: 'rect',
  },
  {
    id: 'spotlight-clean',
    label: 'Spotlight Switcher',
    hint: 'Hero stage + thumbnail dock',
    variant: 'spotlight',
    shape: 'rect',
  },
  {
    id: 'story-clean',
    label: 'Tap Story Reels',
    hint: 'Auto progress story player',
    variant: 'story',
    shape: 'rect',
  },
];

const CARD_INTERACTION_ITEMS: Array<{
  id: InteractiveAction;
  label: string;
  hint: string;
}> = [
  { id: 'flip', label: '3D Flip Card', hint: 'Tap to flip to 2nd photo' },
  { id: 'lightbox', label: 'Zoom Lightbox', hint: 'Fullscreen tap zoom' },
  { id: 'tilt-3d', label: '3D Pointer Tilt', hint: 'Perspective hover tilt' },
  { id: 'none', label: 'Standard Card', hint: 'No tap interaction' },
];

interface ChatDesignsRailProps {
  selectedBlock: MobileImageBlock | null;
  activeBlocksCount: number;
  catalogCount: number;
  currentPageBg: string;
  currentPageBackdrop?: string;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  undoCount?: number;
  onUndo?: () => void;
  onRedo?: () => void;
  onInsertInteractiveWidget: (opts: {
    variant: CarouselVariant;
    shape: CarouselShapeMode;
    autoPlay?: boolean;
    label: string;
  }) => void;
  onApplyCardInteraction: (action: InteractiveAction) => void;
  onApplyMotion: (preset: MotionPreset) => void;
  onApplyBackdrop: (preset: StudioBackdropPreset) => void;
  onApplyChatTemplate: (templateId: PageTemplateId, mode: 'replace' | 'append') => void;
  onHoverDesign?: (preview: ChatDesignHoverPreview | null) => void;
}

export const ChatDesignsRail: React.FC<ChatDesignsRailProps> = ({
  selectedBlock,
  activeBlocksCount,
  catalogCount,
  currentPageBg,
  currentPageBackdrop,
  collapsed = false,
  onToggleCollapse,
  canUndo = false,
  canRedo = false,
  undoCount = 0,
  onUndo,
  onRedo,
  onInsertInteractiveWidget,
  onApplyCardInteraction,
  onApplyMotion,
  onApplyBackdrop,
  onApplyChatTemplate,
  onHoverDesign,
}) => {
  const [activeTab, setActiveTab] = useState<ChatRailTab>('full');
  const [templateClickMode, setTemplateClickMode] = useState<'replace' | 'append'>('replace');
  const [halfClickMode, setHalfClickMode] = useState<'append' | 'replace'>('append');
  const [fullSubFilter, setFullSubFilter] = useState<'all' | 'flagship' | 'interactive' | 'motion'>(
    'all'
  );
  const [searchText, setSearchText] = useState('');

  const q = searchText.trim().toLowerCase();

  const fullTemplates = useMemo<PageTemplateDefinition[]>(() => {
    const base = PAGE_TEMPLATES.filter((t) => t.category === 'full' && !t.id.startsWith('shape-'));
    return base.filter((t) => {
      if (fullSubFilter === 'interactive' && !t.id.startsWith('interactive-')) return false;
      if (fullSubFilter === 'motion' && !t.hasMotion && !t.id.startsWith('motion-')) return false;
      if (fullSubFilter === 'flagship' && (t.id.startsWith('interactive-') || t.id.startsWith('motion-'))) {
        return false;
      }
      if (q && !t.name.toLowerCase().includes(q) && !t.subtitle.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [fullSubFilter, q]);

  const halfTemplates = useMemo<PageTemplateDefinition[]>(() => {
    return PAGE_TEMPLATES.filter((t) => t.category === 'half').filter(
      (t) =>
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.badge.toLowerCase().includes(q)
    );
  }, [q]);

  if (collapsed) {
    return (
      <aside className="flex shrink-0 flex-row items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-2 lg:w-10 lg:flex-col lg:py-3 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={onToggleCollapse}
          title="Open Chat Designs Studio column"
          className="flex items-center gap-1.5 text-slate-700 hover:text-blue-600 lg:flex-col dark:text-slate-200 dark:hover:text-blue-400"
        >
          <Sparkles className="h-4 w-4 text-blue-600 shrink-0" />
          <span className="text-[10px] font-semibold tracking-wide lg:[writing-mode:vertical-rl]">
            Chat Designs
          </span>
        </button>
      </aside>
    );
  }

  return (
    <aside
      onMouseLeave={() => onHoverDesign?.(null)}
      className="flex min-h-0 w-full shrink-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white p-2.5 lg:w-[238px] xl:w-[258px] dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-1.5 border-b border-slate-100 pb-2 dark:border-slate-800">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-blue-600" />
            <span className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
              Chat Designs
            </span>
          </div>
          <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
            Hover to preview · Click to apply
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {onUndo && (
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              title={
                canUndo
                  ? `Undo last change (${undoCount} step${undoCount === 1 ? '' : 's'} back) · Ctrl+Z`
                  : 'Nothing to undo'
              }
              className={`inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 text-[10px] font-semibold transition-colors ${
                canUndo
                  ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300'
                  : 'border-slate-200 bg-slate-50 text-slate-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-600'
              }`}
            >
              <Undo2 className="h-3 w-3" />
              <span>Undo</span>
            </button>
          )}
          {onRedo && (
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              title="Redo · Ctrl+Y"
              aria-label="Redo"
              className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
            >
              <Redo2 className="h-3 w-3" />
            </button>
          )}
          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Collapse Chat Designs rail"
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Segmented Rail Tabs */}
      <div className="mt-2 grid shrink-0 grid-cols-4 gap-0.5 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
        {(
          [
            { id: 'full', label: 'Full', icon: Wand2 },
            { id: 'half', label: 'Half', icon: Layers },
            { id: 'widgets', label: 'Cards', icon: MousePointerClick },
            { id: 'effects', label: 'Effects', icon: Sparkles },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                onHoverDesign?.(null);
              }}
              className={`inline-flex items-center justify-center gap-1 rounded-md px-1 py-1 text-[10px] font-semibold whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <Icon className="h-2.5 w-2.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Compact Filter Input */}
      <div className="relative mt-2 shrink-0">
        <Search className="pointer-events-none absolute top-1/2 left-2 h-3 w-3 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder={
            activeTab === 'widgets'
              ? 'Filter carousels, flip cards...'
              : activeTab === 'effects'
                ? 'Filter motion, backdrops...'
                : 'Search layouts...'
          }
          className="w-full rounded-md border border-slate-200 bg-slate-50 py-1 pr-2 pl-6 text-[11px] text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>

      {/* Scrollable Body */}
      <div className="mt-2 min-h-0 flex-1 space-y-3 overflow-y-auto pr-0.5">
        {/* TAB 1: INTERACTIVE WIDGETS & CARD TAP ACTIONS */}
        {activeTab === 'widgets' && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Interactive Modules
              </div>
              <div className="space-y-1.5">
                {INTERACTIVE_WIDGET_ITEMS.filter(
                  (w) =>
                    !q ||
                    w.label.toLowerCase().includes(q) ||
                    w.hint.toLowerCase().includes(q)
                ).map((w) => {
                  const isActiveVariant =
                    selectedBlock?.blockType === 'carousel' &&
                    selectedBlock.carouselVariant === w.variant &&
                    Boolean(selectedBlock.carouselAutoPlay) === Boolean(w.autoPlay);
                  return (
                    <button
                      key={w.id}
                      type="button"
                      disabled={catalogCount === 0 && activeBlocksCount === 0}
                      onMouseEnter={() =>
                        onHoverDesign?.({
                          kind: 'widget',
                          label: w.label,
                          hint: w.hint,
                          variant: w.variant,
                          shape: w.shape,
                          autoPlay: w.autoPlay,
                        })
                      }
                      onClick={() =>
                        onInsertInteractiveWidget({
                          variant: w.variant,
                          shape: w.shape,
                          autoPlay: w.autoPlay,
                          label: w.label,
                        })
                      }
                      className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors disabled:opacity-45 ${
                        isActiveVariant
                          ? 'border-blue-600 bg-blue-50/50 dark:border-blue-500 dark:bg-blue-950/30'
                          : 'border-slate-200 bg-white hover:border-blue-400 dark:border-slate-800 dark:bg-slate-950'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[11px] font-semibold text-slate-900 dark:text-slate-100">
                          {w.label}
                        </div>
                        <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                          {w.hint}
                        </div>
                      </div>
                      <Plus className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5 border-t border-slate-100 pt-2.5 dark:border-slate-800">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Card Tap Action
              </div>
              <div className="grid grid-cols-2 gap-1">
                {CARD_INTERACTION_ITEMS.filter(
                  (c) => !q || c.label.toLowerCase().includes(q)
                ).map((item) => {
                  const isCurrent = (selectedBlock?.interactiveAction ?? 'none') === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() =>
                        onHoverDesign?.({
                          kind: 'interaction',
                          action: item.id,
                          label: item.label,
                          hint: item.hint,
                        })
                      }
                      onClick={() => onApplyCardInteraction(item.id)}
                      title={item.hint}
                      className={`rounded-lg border px-2 py-1.5 text-left transition-colors ${
                        isCurrent
                          ? 'border-blue-600 bg-blue-50/60 dark:border-blue-500 dark:bg-blue-950/30'
                          : 'border-slate-200 bg-white hover:border-slate-400 dark:border-slate-800 dark:bg-slate-950'
                      }`}
                    >
                      <div className="truncate text-[10px] font-semibold text-slate-800 dark:text-slate-100">
                        {item.label}
                      </div>
                      <div className="truncate text-[9px] text-slate-400">{item.hint}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MOTION & STUDIO BACKDROPS */}
        {activeTab === 'effects' && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Motion &amp; Glow
              </div>
              <div className="flex flex-wrap gap-1">
                {MOTION_ITEMS.filter((m) => !q || m.label.toLowerCase().includes(q)).map((mp) => {
                  const isActive = (selectedBlock?.motionPreset ?? 'none') === mp.id;
                  return (
                    <button
                      key={mp.id}
                      type="button"
                      onMouseEnter={() =>
                        onHoverDesign?.({ kind: 'motion', preset: mp.id, label: mp.label })
                      }
                      onClick={() => onApplyMotion(mp.id)}
                      className={`rounded border px-2 py-0.5 text-[10px] font-medium whitespace-nowrap ${
                        isActive
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {mp.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5 border-t border-slate-100 pt-2.5 dark:border-slate-800">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Studio Backdrops
              </div>
              <div className="grid grid-cols-2 gap-1">
                {CHAT_STUDIO_BACKDROPS.filter(
                  (b) => !q || b.label.toLowerCase().includes(q)
                ).map((preset) => {
                  const isSelected =
                    currentPageBg === preset.pageBg &&
                    (currentPageBackdrop ?? '') === (preset.pageBackdrop ?? '');
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onMouseEnter={() => onHoverDesign?.({ kind: 'backdrop', preset })}
                      onClick={() => onApplyBackdrop(preset)}
                      className={`flex items-center gap-1.5 rounded-md border px-1.5 py-1 text-left transition-colors ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/60 dark:border-blue-500 dark:bg-blue-950/30'
                          : 'border-slate-200 bg-white hover:border-slate-400 dark:border-slate-800 dark:bg-slate-950'
                      }`}
                    >
                      <span
                        style={{ background: preset.pageBackdrop || preset.pageBg }}
                        className="h-4 w-4 shrink-0 rounded border border-slate-300 dark:border-slate-600"
                      />
                      <span className="truncate text-[10px] font-medium text-slate-700 dark:text-slate-200">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: FULL CLEAN LAYOUTS */}
        {activeTab === 'full' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-1 rounded-md bg-slate-50 p-1 text-[10px] dark:bg-slate-950">
              <span className="px-1 font-medium text-slate-500 dark:text-slate-400">Apply:</span>
              <div className="inline-flex rounded bg-slate-200/70 p-0.5 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setTemplateClickMode('replace')}
                  className={`rounded px-1.5 py-0.5 font-semibold whitespace-nowrap ${
                    templateClickMode === 'replace'
                      ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Full Page
                </button>
                <button
                  type="button"
                  onClick={() => setTemplateClickMode('append')}
                  className={`rounded px-1.5 py-0.5 font-semibold whitespace-nowrap ${
                    templateClickMode === 'append'
                      ? 'bg-white text-blue-600 shadow-2xs dark:bg-slate-900 dark:text-blue-400'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  + Add Below
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'flagship', label: 'Editorial' },
                  { id: 'interactive', label: 'Interactive' },
                  { id: 'motion', label: 'Motion' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFullSubFilter(f.id)}
                  className={`rounded border px-2 py-0.5 text-[10px] font-medium whitespace-nowrap ${
                    fullSubFilter === f.id
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-600 dark:bg-blue-600'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              {fullTemplates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  disabled={catalogCount === 0 && activeBlocksCount === 0}
                  onMouseEnter={() =>
                    onHoverDesign?.({
                      kind: 'template',
                      templateId: tpl.id,
                      name: tpl.name,
                      badge: tpl.badge,
                      subtitle: tpl.subtitle,
                    })
                  }
                  onClick={() => onApplyChatTemplate(tpl.id, templateClickMode)}
                  className="flex w-full flex-col gap-0.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-left transition-colors hover:border-blue-500 hover:bg-blue-50/30 disabled:opacity-45 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-blue-500"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="truncate text-[11px] font-semibold text-slate-900 dark:text-slate-100">
                      {tpl.name}
                    </span>
                    <span className="shrink-0 font-mono text-[9px] font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                      {tpl.badge}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-[10px] leading-snug text-slate-500 dark:text-slate-400">
                    {tpl.subtitle}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: MODULAR HALF SECTIONS */}
        {activeTab === 'half' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-1 rounded-md bg-slate-50 p-1 text-[10px] dark:bg-slate-950">
              <span className="px-1 font-medium text-slate-500 dark:text-slate-400">Insert:</span>
              <div className="inline-flex rounded bg-slate-200/70 p-0.5 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setHalfClickMode('append')}
                  className={`rounded px-1.5 py-0.5 font-semibold whitespace-nowrap ${
                    halfClickMode === 'append'
                      ? 'bg-white text-blue-600 shadow-2xs dark:bg-slate-900 dark:text-blue-400'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  + Add Section
                </button>
                <button
                  type="button"
                  onClick={() => setHalfClickMode('replace')}
                  className={`rounded px-1.5 py-0.5 font-semibold whitespace-nowrap ${
                    halfClickMode === 'replace'
                      ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Replace
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              {halfTemplates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  disabled={catalogCount === 0 && activeBlocksCount === 0}
                  onMouseEnter={() =>
                    onHoverDesign?.({
                      kind: 'template',
                      templateId: tpl.id,
                      name: tpl.name,
                      badge: `${tpl.recommendedImages} imgs`,
                      subtitle: tpl.subtitle,
                    })
                  }
                  onClick={() => onApplyChatTemplate(tpl.id, halfClickMode)}
                  className="flex w-full flex-col gap-0.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-left transition-colors hover:border-blue-500 hover:bg-blue-50/30 disabled:opacity-45 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-blue-500"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="truncate text-[11px] font-semibold text-slate-900 dark:text-slate-100">
                      {tpl.name}
                    </span>
                    <span className="shrink-0 font-mono text-[9px] font-semibold text-violet-600 dark:text-violet-400 tabular-nums">
                      {tpl.recommendedImages} imgs
                    </span>
                  </div>
                  <p className="line-clamp-2 text-[10px] leading-snug text-slate-500 dark:text-slate-400">
                    {tpl.subtitle}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Summary Line */}
      <div className="mt-2 shrink-0 border-t border-slate-100 pt-1.5 text-[10px] text-slate-500 tabular-nums dark:border-slate-800 dark:text-slate-400">
        {selectedBlock
          ? `Target: ${selectedBlock.sourceName}`
          : activeBlocksCount > 0
            ? `${activeBlocksCount} item(s) on screen`
            : `${catalogCount} catalog image(s) ready`}
      </div>
    </aside>
  );
};
