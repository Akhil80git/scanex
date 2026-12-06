import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  computeFreeCanvasHeightPx,
  getDropShadowFilterCss,
  getRotatedDimensions,
  getShapePresentation,
  isDarkHexColor,
  resolveSlideShape,
  type MobileImageBlock,
  type MobilePageConfig,
  type MotionPreset,
} from '../lib/pageCanvasUtils';

function getBlockMotionClass(preset?: MotionPreset): string {
  switch (preset) {
    case 'fade-up':
      return 'gitcdn-anim-fade-up';
    case 'float-y':
      return 'gitcdn-anim-float-y';
    case 'ken-burns':
      return 'gitcdn-anim-ken-burns';
    case 'pulse-glow':
      return 'gitcdn-anim-pulse-glow';
    case 'shimmer-sweep':
      return 'gitcdn-anim-shimmer-sweep';
    case 'hover-lift':
      return 'gitcdn-anim-hover-lift';
    case 'tilt-sway':
      return 'gitcdn-anim-tilt-sway';
    case '3d-tilt':
      return 'gitcdn-anim-3d-tilt';
    case 'breath-scale':
      return 'gitcdn-anim-breath-scale';
    case 'neon-aura':
      return 'gitcdn-anim-neon-aura';
    case 'elastic-pop':
      return 'gitcdn-anim-elastic-pop';
    default:
      return '';
  }
}

export interface LightboxOpenItem {
  src: string;
  title: string;
}

const StageBlockImage: React.FC<{ block: MobileImageBlock }> = ({ block }) => {
  const natW = block.naturalWidth || 1000;
  const natH = block.naturalHeight || 1000;
  const { rotW, rotH } = getRotatedDimensions(natW, natH, block.rotation);
  const croppedAspect = `${Math.max(1, (block.crop.width / 100) * rotW)} / ${Math.max(
    1,
    (block.crop.height / 100) * rotH
  )}`;
  const shapePres = getShapePresentation(
    block.imageShape || 'rect',
    block.borderRadius,
    block.padding
  );
  const isOverlayCap =
    block.showCaption &&
    block.captionStyle === 'overlay' &&
    Boolean(block.captionTitle || block.captionSubtitle || block.ctaLabel || block.captionBadge);

  return (
    <div
      style={{
        aspectRatio: croppedAspect,
        borderRadius: shapePres.clipPathCss ? '0px' : shapePres.innerBorderRadiusCss,
        ...(shapePres.clipPathCss
          ? { clipPath: shapePres.clipPathCss, WebkitClipPath: shapePres.clipPathCss }
          : {}),
      }}
      className="relative w-full overflow-hidden"
    >
      <div className="gitcdn-kb-inner relative h-full w-full">
        <div
          style={{
            position: 'absolute',
            width: `${(100 / Math.max(1, block.crop.width)) * 100}%`,
            height: `${(100 / Math.max(1, block.crop.height)) * 100}%`,
            left: `${-(block.crop.x / Math.max(1, block.crop.width)) * 100}%`,
            top: `${-(block.crop.y / Math.max(1, block.crop.height)) * 100}%`,
          }}
        >
          <img
            src={block.srcUrl}
            alt={block.sourceName}
            referrerPolicy="no-referrer"
            draggable={false}
            onError={(e) => {
              if (block.fallbackUrl && e.currentTarget.src !== block.fallbackUrl) {
                e.currentTarget.src = block.fallbackUrl;
              }
            }}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              maxWidth: 'none',
              width: `${(natW / rotW) * 100}%`,
              height: `${(natH / rotH) * 100}%`,
              transform: `translate(-50%, -50%) rotate(${block.rotation}deg) scaleX(${block.flipH ? -1 : 1}) scaleY(${block.flipV ? -1 : 1})`,
              objectFit: block.fitMode,
              filter: `brightness(${block.brightness}%) contrast(${block.contrast}%) saturate(${block.saturate}%)`,
            }}
          />
        </div>
      </div>
      {block.interactiveAction === 'lightbox' && (
        <span
          className={`pointer-events-none absolute z-10 flex h-6 w-6 items-center justify-center rounded-full bg-slate-950/65 text-[11px] text-white backdrop-blur-xs ${
            shapePres.isTightPolygon ? 'top-2.5 left-1/2 -translate-x-1/2' : 'top-2 right-2'
          }`}
        >
          ⤢
        </span>
      )}
      {isOverlayCap && (
        <div
          style={{
            background:
              'linear-gradient(180deg, rgba(9,13,22,0) 32%, rgba(9,13,22,0.86) 100%)',
            ...(shapePres.isTightPolygon
              ? { padding: '12px 17% 19%', alignItems: 'center', textAlign: 'center' as const }
              : {}),
          }}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end p-3.5"
        >
          {block.captionBadge && (
            <span
              className={`mb-1.5 rounded bg-white/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur-xs ${
                shapePres.isTightPolygon ? 'self-center' : 'self-start'
              }`}
            >
              {block.captionBadge}
            </span>
          )}
          {block.captionTitle && (
            <div className="text-[15px] leading-tight font-extrabold tracking-tight text-white drop-shadow-xs">
              {block.captionTitle}
            </div>
          )}
          {block.captionSubtitle && (
            <div className="mt-0.5 text-[11px] text-slate-100/90">{block.captionSubtitle}</div>
          )}
          {block.ctaLabel && (
            <span
              className={`mt-2 rounded-md bg-white px-2.5 py-1 text-[10px] font-bold text-slate-900 shadow-sm ${
                shapePres.isTightPolygon ? 'self-center' : 'self-start'
              }`}
            >
              {block.ctaLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export const StageFlipBlock: React.FC<{
  block: MobileImageBlock;
  isDarkCard: boolean;
  onOpenLightbox: (item: LightboxOpenItem) => void;
}> = ({ block, isDarkCard, onOpenLightbox }) => {
  const [flipped, setFlipped] = useState(false);
  const natW = block.naturalWidth || 1000;
  const natH = block.naturalHeight || 1000;
  const { rotW, rotH } = getRotatedDimensions(natW, natH, block.rotation);
  const croppedAspect = `${Math.max(1, (block.crop.width / 100) * rotW)} / ${Math.max(
    1,
    (block.crop.height / 100) * rotH
  )}`;
  const shapePres = getShapePresentation(
    block.imageShape || 'rect',
    block.borderRadius,
    block.padding
  );
  const faceShapeStyle: React.CSSProperties = shapePres.clipPathCss
    ? { clipPath: shapePres.clipPathCss, WebkitClipPath: shapePres.clipPathCss, borderRadius: '0px' }
    : { borderRadius: shapePres.innerBorderRadiusCss };
  const backTitle = block.flipBackTitle || block.captionTitle || block.sourceName;
  const backSub = block.flipBackSubtitle || block.captionSubtitle || 'Tap to flip back';
  const backSrc = block.flipBackSrcUrl || block.srcUrl;

  return (
    <div
      style={{ aspectRatio: croppedAspect, ...faceShapeStyle }}
      onClick={(e) => {
        e.stopPropagation();
        setFlipped((v) => !v);
      }}
      className={`gitcdn-flip-scene relative w-full ${flipped ? 'is-flipped' : ''}`}
    >
      <div className="gitcdn-flip-inner">
        <div style={faceShapeStyle} className="gitcdn-flip-face">
          <div
            style={{
              position: 'absolute',
              width: `${(100 / Math.max(1, block.crop.width)) * 100}%`,
              height: `${(100 / Math.max(1, block.crop.height)) * 100}%`,
              left: `${-(block.crop.x / Math.max(1, block.crop.width)) * 100}%`,
              top: `${-(block.crop.y / Math.max(1, block.crop.height)) * 100}%`,
            }}
          >
            <img
              src={block.srcUrl}
              alt={block.sourceName}
              referrerPolicy="no-referrer"
              draggable={false}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                maxWidth: 'none',
                width: `${(natW / rotW) * 100}%`,
                height: `${(natH / rotH) * 100}%`,
                transform: `translate(-50%, -50%) rotate(${block.rotation}deg) scaleX(${block.flipH ? -1 : 1}) scaleY(${block.flipV ? -1 : 1})`,
                objectFit: block.fitMode,
                filter: `brightness(${block.brightness}%) contrast(${block.contrast}%) saturate(${block.saturate}%)`,
              }}
            />
          </div>
          <span
            className={`absolute z-10 rounded-full bg-slate-950/75 px-2 py-0.5 text-[9px] font-bold whitespace-nowrap text-white backdrop-blur-xs ${
              shapePres.isTightPolygon ? 'top-2.5 left-1/2 -translate-x-1/2' : 'top-2 right-2'
            }`}
          >
            Flip ↻
          </span>
          {block.showCaption && block.captionStyle === 'overlay' && block.captionTitle && (
            <div
              style={{
                background:
                  'linear-gradient(180deg, rgba(9,13,22,0) 40%, rgba(9,13,22,0.84) 100%)',
                ...(shapePres.isTightPolygon
                  ? { padding: '12px 17% 19%', alignItems: 'center', textAlign: 'center' as const }
                  : {}),
              }}
              className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end p-3"
            >
              <div className="text-[13px] font-bold text-white">{block.captionTitle}</div>
            </div>
          )}
        </div>

        <div
          style={{
            ...faceShapeStyle,
            backgroundColor: isDarkCard ? '#0f172a' : '#1e293b',
          }}
          className="gitcdn-flip-face gitcdn-flip-back flex flex-col justify-end"
        >
          <img
            src={backSrc}
            alt={backTitle}
            referrerPolicy="no-referrer"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover opacity-90"
          />
          <div
            style={{
              background: 'linear-gradient(180deg, rgba(2,6,23,0.18) 0%, rgba(2,6,23,0.88) 100%)',
            }}
            className="absolute inset-0"
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenLightbox({ src: backSrc, title: backTitle });
            }}
            className={`absolute z-10 rounded-full bg-slate-950/70 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-slate-900 ${
              shapePres.isTightPolygon ? 'top-2.5 left-1/2 -translate-x-1/2' : 'top-2 right-2'
            }`}
          >
            ⤢ Zoom
          </button>
          <div
            style={
              shapePres.isTightPolygon
                ? { padding: '12px 17% 19%', textAlign: 'center' }
                : undefined
            }
            className="relative z-10 p-3 text-white"
          >
            <div className="text-[13px] font-bold leading-tight">{backTitle}</div>
            <div className="mt-0.5 text-[10px] text-slate-200/85">{backSub}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StageDeckBlock: React.FC<{
  block: MobileImageBlock;
  isDarkPage: boolean;
  isDesktop: boolean;
  editMode?: boolean;
  onSelectSlide?: (slideId: string) => void;
  onOpenLightbox: (item: LightboxOpenItem) => void;
}> = ({ block, isDarkPage, isDesktop, editMode = false, onSelectSlide, onOpenLightbox }) => {
  const slides = block.carouselSlides ?? [];
  const [current, setCurrent] = useState(0);
  const startXRef = useRef(0);
  const total = slides.length;
  const cssAspect = (block.carouselAspectRatio ?? '4:5').replace(':', ' / ');
  const slideRadius = Math.max(6, block.borderRadius);
  const deckMaxW = isDesktop ? '440px' : '90%';
  const accent = block.accentColor || '#6366f1';

  const selectIndex = (idx: number) => {
    setCurrent(idx);
    const target = slides[idx];
    if (target) onSelectSlide?.(target.id);
  };
  const goNext = () => total > 0 && selectIndex((current + 1) % total);
  const goPrev = () => total > 0 && selectIndex((current - 1 + total) % total);
  const activeSlide = slides[current];

  return (
    <div className="w-full">
      {block.showCaption && block.captionTitle && (
        <div
          className={`mb-2 flex items-center justify-between px-0.5 text-xs font-bold ${
            isDarkPage ? 'text-white' : 'text-slate-900'
          }`}
        >
          <span className="truncate">{block.captionTitle}</span>
          <span className="font-mono text-[11px] opacity-75">
            {total > 0 ? `${current + 1} / ${total}` : '0 / 0'}
          </span>
        </div>
      )}

      <div
        style={{
          maxWidth: deckMaxW,
          aspectRatio: cssAspect,
          ...(block.carouselShape && block.carouselShape !== 'rect'
            ? { filter: 'drop-shadow(0 16px 28px rgba(2,6,23,0.34))' }
            : {}),
        }}
        onPointerDown={(e) => {
          startXRef.current = e.clientX;
        }}
        onPointerUp={(e) => {
          const dx = e.clientX - startXRef.current;
          if (Math.abs(dx) > 28) {
            if (dx < 0) goNext();
            else goPrev();
          }
        }}
        onClick={(e) => {
          if (editMode) {
            if (activeSlide) onSelectSlide?.(activeSlide.id);
            return;
          }
          e.stopPropagation();
          goNext();
        }}
        className="relative mx-auto w-full cursor-pointer select-none"
      >
        {slides.map((s, idx) => {
          const rel = total > 0 ? (idx - current + total) % total : 0;
          let z = 1;
          let opacity = 0;
          let transform = 'translate3d(0, 22px, 0) scale(0.84) rotate(0deg)';
          if (rel === 0) {
            z = 4;
            opacity = 1;
            transform = 'translate3d(0, 0, 0) scale(1) rotate(0deg)';
          } else if (rel === 1) {
            z = 3;
            opacity = 0.92;
            transform = 'translate3d(14px, 8px, 0) scale(0.94) rotate(3.2deg)';
          } else if (rel === 2) {
            z = 2;
            opacity = 0.78;
            transform = 'translate3d(-12px, 15px, 0) scale(0.88) rotate(-3deg)';
          }
          const titleText = s.captionTitle || s.sourceName || `Card ${idx + 1}`;
          const slideShape = getShapePresentation(
            resolveSlideShape(block.carouselShape, idx),
            slideRadius,
            0
          );
          return (
            <div
              key={s.id}
              data-deck-slide="true"
              style={{
                zIndex: z,
                opacity,
                transform,
                pointerEvents: rel === 0 ? 'auto' : 'none',
                borderRadius: slideShape.clipPathCss ? '0px' : slideShape.borderRadiusCss,
                ...(slideShape.clipPathCss
                  ? { clipPath: slideShape.clipPathCss, WebkitClipPath: slideShape.clipPathCss }
                  : {}),
                background:
                  block.padding > 0 && block.frameGradient
                    ? block.frameGradient
                    : block.padding > 0
                      ? block.frameBg
                      : 'transparent',
              }}
              className="absolute inset-0 overflow-hidden shadow-2xl"
            >
              <img
                src={s.srcUrl}
                alt={titleText}
                referrerPolicy="no-referrer"
                draggable={false}
                className="h-full w-full object-cover"
              />
              <div
                style={{
                  background:
                    'linear-gradient(180deg, rgba(2,6,23,0) 48%, rgba(2,6,23,0.84) 100%)',
                }}
                className="pointer-events-none absolute inset-0"
              />
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenLightbox({ src: s.srcUrl, title: titleText });
                }}
                className={`absolute z-10 flex h-7 w-7 items-center justify-center rounded-full bg-slate-950/60 text-xs text-white backdrop-blur-xs hover:bg-slate-900 ${
                  slideShape.isTightPolygon ? 'top-3 left-1/2 -translate-x-1/2' : 'top-2.5 right-2.5'
                }`}
              >
                ⤢
              </button>
              <div
                style={
                  slideShape.isTightPolygon
                    ? { left: '18%', right: '18%', bottom: '16%', textAlign: 'center' }
                    : undefined
                }
                className="pointer-events-none absolute right-3 bottom-3 left-3 text-white"
              >
                <div className="truncate text-[13px] font-bold">{titleText}</div>
                {s.captionSubtitle && (
                  <div className="mt-0.5 truncate text-[10px] opacity-80">{s.captionSubtitle}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{ maxWidth: deckMaxW }}
        className="mx-auto mt-3.5 flex items-center justify-between gap-2 px-0.5"
      >
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            goPrev();
          }}
          className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
            isDarkPage
              ? 'bg-white/12 text-white hover:bg-white/22'
              : 'bg-slate-900/10 text-slate-900 hover:bg-slate-900/15'
          }`}
        >
          ‹
        </button>
        <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
          <div
            className={`max-w-full truncate text-[11px] font-semibold ${
              isDarkPage ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {activeSlide?.captionTitle || activeSlide?.sourceName || 'Swipe or Tap Card'}
          </div>
          <div className="flex items-center gap-1.5">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  selectIndex(idx);
                }}
                style={{
                  backgroundColor: accent,
                  opacity: idx === current ? 1 : 0.35,
                  transform: idx === current ? 'scaleX(1.5)' : 'scaleX(1)',
                }}
                className="h-1.5 w-4 rounded-full transition-all"
              />
            ))}
          </div>
        </div>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            goNext();
          }}
          style={{ backgroundColor: accent }}
          className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white shadow-sm"
        >
          ›
        </button>
      </div>
    </div>
  );
};

const StageSpotlightBlock: React.FC<{
  block: MobileImageBlock;
  isDarkPage: boolean;
  isDesktop: boolean;
  editMode?: boolean;
  onSelectSlide?: (slideId: string) => void;
  onOpenLightbox: (item: LightboxOpenItem) => void;
}> = ({ block, isDarkPage, isDesktop, editMode = false, onSelectSlide, onOpenLightbox }) => {
  const slides = block.carouselSlides ?? [];
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = slides.length;
  const activeSlide = slides[current];
  const cssAspect = (block.carouselAspectRatio ?? '16:9').replace(':', ' / ');
  const slideRadius = Math.max(6, block.borderRadius);
  const spotMaxW = isDesktop ? '860px' : '100%';
  const accent = block.accentColor || '#d97706';

  useEffect(() => {
    if (paused || total <= 1) return;
    const id = window.setInterval(() => {
      setCurrent((c) => (c + 1) % total);
    }, 4200);
    return () => window.clearInterval(id);
  }, [paused, total]);

  const activeTitle = activeSlide?.captionTitle || activeSlide?.sourceName || 'Spotlight';
  const stageBezelPad = block.padding > 0 ? block.padding : 0;
  const stageShape = getShapePresentation(
    resolveSlideShape(block.carouselShape, current),
    slideRadius,
    stageBezelPad
  );
  const spotDropFilter = stageShape.isPolygon
    ? getDropShadowFilterCss(block.shadow === 'none' ? 'elevated' : block.shadow)
    : undefined;

  return (
    <div
      style={{ maxWidth: spotMaxW }}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      className="mx-auto w-full"
    >
      {block.showCaption && block.captionTitle && (
        <div
          className={`mb-2 truncate px-0.5 text-xs font-bold ${
            isDarkPage ? 'text-white' : 'text-slate-900'
          }`}
        >
          {block.captionTitle}
        </div>
      )}
      <div style={spotDropFilter ? { filter: spotDropFilter } : undefined}>
        <div
          style={{
            aspectRatio: cssAspect,
            padding: `${stageBezelPad}px`,
            background:
              stageBezelPad > 0 && block.frameGradient
                ? block.frameGradient
                : stageBezelPad > 0
                  ? block.frameBg
                  : 'transparent',
            borderRadius: stageShape.clipPathCss ? '0px' : stageShape.borderRadiusCss,
            ...(stageShape.clipPathCss
              ? { clipPath: stageShape.clipPathCss, WebkitClipPath: stageShape.clipPathCss }
              : {}),
          }}
          className="relative w-full overflow-hidden shadow-lg"
        >
          <div
            style={{
              borderRadius: stageShape.clipPathCss ? '0px' : stageShape.innerBorderRadiusCss,
              ...(stageShape.clipPathCss
                ? { clipPath: stageShape.clipPathCss, WebkitClipPath: stageShape.clipPathCss }
                : {}),
            }}
            className="relative h-full w-full overflow-hidden bg-transparent"
          >
            {activeSlide && (
              <img
                src={activeSlide.srcUrl}
                alt={activeTitle}
                referrerPolicy="no-referrer"
                draggable={false}
                className="h-full w-full object-cover transition-opacity duration-300"
              />
            )}
            <div
              style={{
                background: 'linear-gradient(180deg, rgba(9,13,22,0) 50%, rgba(9,13,22,0.82) 100%)',
              }}
              className="pointer-events-none absolute inset-0"
            />
            {activeSlide && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenLightbox({ src: activeSlide.srcUrl, title: activeTitle });
                }}
                className={`absolute z-10 flex h-7 w-7 items-center justify-center rounded-full bg-slate-950/65 text-xs text-white backdrop-blur-xs hover:bg-slate-900 ${
                  stageShape.isTightPolygon ? 'top-3 left-1/2 -translate-x-1/2' : 'top-2.5 right-2.5'
                }`}
              >
                ⤢
              </button>
            )}
            <div
              style={
                stageShape.isTightPolygon
                  ? { left: '16%', right: '16%', bottom: '14%' }
                  : undefined
              }
              className="pointer-events-none absolute right-3.5 bottom-3 left-3.5 flex items-end justify-between gap-2 text-white"
            >
              <div className="truncate text-[13px] font-bold">{activeTitle}</div>
              <span className="shrink-0 rounded bg-white/15 px-2 py-0.5 font-mono text-[10px] backdrop-blur-xs">
                {total > 0 ? `${current + 1} / ${total}` : '0 / 0'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto px-0.5 pt-3 pb-1">
        {slides.map((s, idx) => {
          const thumbShape = getShapePresentation(
            resolveSlideShape(block.carouselShape, idx),
            10,
            0
          );
          return (
            <button
              key={s.id}
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                if (!editMode) e.stopPropagation();
                setPaused(true);
                setCurrent(idx);
                onSelectSlide?.(s.id);
              }}
              style={{
                opacity: idx === current ? 1 : 0.48,
                filter:
                  idx === current ? 'drop-shadow(0 6px 14px rgba(0,0,0,0.42))' : 'none',
                transform: idx === current ? 'translateY(-3px) scale(1.08)' : 'scale(0.95)',
                borderRadius: thumbShape.clipPathCss ? '0px' : thumbShape.borderRadiusCss,
                ...(thumbShape.clipPathCss
                  ? { clipPath: thumbShape.clipPathCss, WebkitClipPath: thumbShape.clipPathCss }
                  : {}),
              }}
              className="h-14 w-14 shrink-0 overflow-hidden bg-transparent transition-all"
            >
              <img
                src={s.srcUrl}
                alt={s.sourceName}
                referrerPolicy="no-referrer"
                draggable={false}
                className="h-full w-full object-cover"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};

const StageStoryBlock: React.FC<{
  block: MobileImageBlock;
  isDarkPage: boolean;
  isDesktop: boolean;
  editMode?: boolean;
  onSelectSlide?: (slideId: string) => void;
  storyJumpRequest: { index: number; nonce: number } | null;
}> = ({ block, isDarkPage, isDesktop, editMode = false, onSelectSlide, storyJumpRequest }) => {
  const slides = block.carouselSlides ?? [];
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = slides.length;
  const cssAspect = (block.carouselAspectRatio ?? '4:5').replace(':', ' / ');
  const slideRadius = Math.max(6, block.borderRadius);
  const storyMaxW = isDesktop ? '380px' : '100%';
  const storyShape = getShapePresentation(resolveSlideShape(block.carouselShape, 0), slideRadius, 0);

  useEffect(() => {
    if (!storyJumpRequest || total === 0) return;
    setCurrent(((storyJumpRequest.index % total) + total) % total);
  }, [storyJumpRequest, total]);

  useEffect(() => {
    if (paused || total <= 1) return;
    const id = window.setInterval(() => {
      setCurrent((c) => (c + 1) % total);
    }, 4000);
    return () => window.clearInterval(id);
  }, [paused, total]);

  const activeSlide = slides[current];
  const activeTitle = activeSlide?.captionTitle || activeSlide?.sourceName || '';

  return (
    <div style={{ maxWidth: storyMaxW }} className="mx-auto w-full">
      {block.showCaption && block.captionTitle && (
        <div
          className={`mb-2 truncate px-0.5 text-xs font-bold ${
            isDarkPage ? 'text-white' : 'text-slate-900'
          }`}
        >
          {block.captionTitle}
        </div>
      )}
      <div
        style={
          storyShape.isPolygon
            ? { filter: 'drop-shadow(0 18px 34px rgba(2,6,23,0.34))' }
            : undefined
        }
      >
        <div
          style={{
            aspectRatio: cssAspect,
            borderRadius: storyShape.clipPathCss ? '0px' : storyShape.borderRadiusCss,
            ...(storyShape.clipPathCss
              ? { clipPath: storyShape.clipPathCss, WebkitClipPath: storyShape.clipPathCss }
              : {}),
          }}
          className="relative w-full overflow-hidden bg-transparent shadow-2xl"
        >
          {slides.map((s, idx) => (
            <img
              key={s.id}
              src={s.srcUrl}
              alt={s.sourceName}
              referrerPolicy="no-referrer"
              draggable={false}
              style={{ opacity: idx === current ? 1 : 0 }}
              className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300"
            />
          ))}
          <div
            style={{
              background:
                'linear-gradient(180deg, rgba(2,6,23,0.58) 0%, rgba(2,6,23,0) 26%, rgba(2,6,23,0) 60%, rgba(2,6,23,0.84) 100%)',
            }}
            className="pointer-events-none absolute inset-0 z-10"
          />
          <div
            style={
              storyShape.isTightPolygon ? { left: '18%', right: '18%' } : undefined
            }
            className="absolute top-3 right-3 left-3 z-20 flex flex-col gap-2"
          >
            <div className="flex gap-1">
              {slides.map((s, i) => (
                <div
                  key={s.id}
                  className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/30"
                >
                  <div
                    style={{
                      width: i < current ? '100%' : i === current ? '75%' : '0%',
                    }}
                    className="h-full rounded-full bg-white transition-all duration-300"
                  />
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-[11px] font-semibold text-white">
              <span className="rounded bg-black/45 px-1.5 py-0.5 font-mono">
                {total > 0 ? `${current + 1} / ${total}` : '0 / 0'}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPaused((p) => !p);
                }}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-black/50 text-[10px] text-white"
              >
                {paused ? '▶' : '❚❚'}
              </button>
            </div>
          </div>

          <button
            type="button"
            aria-label="Previous story"
            onClick={(e) => {
              if (!editMode) e.stopPropagation();
              if (total > 0) {
                const nextIdx = (current - 1 + total) % total;
                setCurrent(nextIdx);
                if (slides[nextIdx]) onSelectSlide?.(slides[nextIdx].id);
              }
            }}
            className="absolute top-12 bottom-0 left-0 z-10 w-[36%] cursor-pointer bg-transparent"
          />
          <button
            type="button"
            aria-label="Next story"
            onClick={(e) => {
              if (!editMode) e.stopPropagation();
              if (total > 0) {
                const nextIdx = (current + 1) % total;
                setCurrent(nextIdx);
                if (slides[nextIdx]) onSelectSlide?.(slides[nextIdx].id);
              }
            }}
            className="absolute top-12 right-0 bottom-0 z-10 w-[64%] cursor-pointer bg-transparent"
          />

          <div className="pointer-events-none absolute right-3.5 bottom-3.5 left-3.5 z-20 text-white">
            <div className="truncate text-[13px] font-bold">{activeTitle}</div>
            <div className="mt-0.5 text-[10px] opacity-75">Tap left / right to switch story</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const StageCarouselBlock: React.FC<{
  block: MobileImageBlock;
  pageBg: string;
  isDesktop: boolean;
  editMode?: boolean;
  activeEditSlideId?: string | null;
  onSelectSlide?: (slideId: string) => void;
  storyJumpRequest: { index: number; nonce: number } | null;
  onOpenLightbox: (item: LightboxOpenItem) => void;
}> = ({
  block,
  pageBg,
  isDesktop,
  editMode = false,
  activeEditSlideId = null,
  onSelectSlide,
  storyJumpRequest,
  onOpenLightbox,
}) => {
  const stripRef = useRef<HTMLDivElement | null>(null);
  const hoveredRef = useRef<boolean>(false);
  const slides = block.carouselSlides ?? [];
  const variant = block.carouselVariant ?? 'strip';
  const slideWidthPct = Math.max(18, Math.min(95, block.carouselCardWidthPct ?? 46));
  const gapPx = block.carouselGapPx ?? 10;
  const aspectRatio = block.carouselAspectRatio ?? '1:1';
  const cssAspect = aspectRatio.replace(':', ' / ');
  const slideRadius = Math.max(4, block.borderRadius);
  const isDarkPage = isDarkHexColor(pageBg);
  const slideCardBg = block.frameBg;
  const isDarkSlide = isDarkHexColor(slideCardBg === 'transparent' ? '#ffffff' : slideCardBg);
  const shadowClass =
    block.shadow === 'elevated'
      ? 'shadow-md'
      : block.shadow === 'soft'
        ? 'shadow-xs'
        : '';

  useEffect(() => {
    if (variant !== 'strip' || !block.carouselAutoPlay) return;
    let rafId = 0;
    let dir = 1;
    const tick = () => {
      const el = stripRef.current;
      if (el && !hoveredRef.current && el.scrollWidth > el.clientWidth + 4) {
        el.scrollLeft += 0.55 * dir;
        if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 2) dir = -1;
        else if (el.scrollLeft <= 1) dir = 1;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [variant, block.carouselAutoPlay, slides.length]);

  if (variant === 'deck') {
    return (
      <StageDeckBlock
        block={block}
        isDarkPage={isDarkPage}
        isDesktop={isDesktop}
        editMode={editMode}
        onSelectSlide={onSelectSlide}
        onOpenLightbox={onOpenLightbox}
      />
    );
  }

  if (variant === 'spotlight') {
    return (
      <StageSpotlightBlock
        block={block}
        isDarkPage={isDarkPage}
        isDesktop={isDesktop}
        editMode={editMode}
        onSelectSlide={onSelectSlide}
        onOpenLightbox={onOpenLightbox}
      />
    );
  }

  if (variant === 'story') {
    return (
      <StageStoryBlock
        block={block}
        isDarkPage={isDarkPage}
        isDesktop={isDesktop}
        editMode={editMode}
        onSelectSlide={onSelectSlide}
        storyJumpRequest={storyJumpRequest}
      />
    );
  }

  return (
    <div
      className="relative w-full"
      onPointerEnter={() => {
        hoveredRef.current = true;
      }}
      onPointerLeave={() => {
        hoveredRef.current = false;
      }}
    >
      {block.showCaption && block.captionTitle && (
        <div
          className={`mb-1.5 flex items-center justify-between px-0.5 text-xs font-bold ${
            isDarkPage ? 'text-white' : 'text-slate-900'
          }`}
        >
          <span className="truncate">{block.captionTitle}</span>
        </div>
      )}
      <div
        ref={stripRef}
        style={{ gap: `${gapPx}px` }}
        className={`no-scrollbar flex w-full overflow-x-auto py-0.5 ${
          block.carouselAutoPlay ? '' : 'snap-x snap-mandatory'
        }`}
      >
        {slides.map((s, idx) => {
          const slideShapePreset = resolveSlideShape(block.carouselShape, idx);
          const bezelPad = block.padding > 0 ? block.padding : 0;
          const sShape = getShapePresentation(slideShapePreset, slideRadius, bezelPad);
          const isShaped =
            slideShapePreset !== 'rect' || (Boolean(block.frameGradient) && bezelPad > 0);
          const bezelBg =
            bezelPad > 0 && block.frameGradient ? block.frameGradient : slideCardBg;
          const slideDrop = getDropShadowFilterCss(block.shadow === 'none' ? 'soft' : block.shadow);
          const isBorderlessSlide =
            !block.frameGradient && block.frameBg === 'transparent' && bezelPad === 0;
          const capDark = isShaped || isBorderlessSlide ? isDarkPage : isDarkSlide;

          const isSlideActive = editMode && activeEditSlideId === s.id;

          if (isShaped) {
            return (
              <div
                key={s.id}
                onClick={(e) => {
                  if (editMode) {
                    onSelectSlide?.(s.id);
                    return;
                  }
                  if (block.interactiveAction === 'lightbox') {
                    e.stopPropagation();
                    onOpenLightbox({
                      src: s.srcUrl,
                      title: s.captionTitle || s.sourceName,
                    });
                  }
                }}
                style={{
                  flex: `0 0 ${slideWidthPct}%`,
                  cursor: editMode
                    ? 'pointer'
                    : block.interactiveAction === 'lightbox'
                      ? 'zoom-in'
                      : undefined,
                }}
                className={`gitcdn-anim-hover-lift snap-start bg-transparent rounded-md ${
                  isSlideActive ? 'ring-2 ring-blue-500 ring-offset-1' : ''
                }`}
              >
                <div style={{ filter: slideDrop }}>
                  <div
                    style={{
                      aspectRatio: cssAspect,
                      padding: `${bezelPad}px`,
                      background: bezelBg,
                      borderRadius: sShape.clipPathCss ? '0px' : sShape.borderRadiusCss,
                      ...(sShape.clipPathCss
                        ? { clipPath: sShape.clipPathCss, WebkitClipPath: sShape.clipPathCss }
                        : {}),
                    }}
                    className="relative w-full overflow-hidden"
                  >
                    <div
                      style={{
                        borderRadius: sShape.clipPathCss ? '0px' : sShape.innerBorderRadiusCss,
                        ...(sShape.clipPathCss
                          ? { clipPath: sShape.clipPathCss, WebkitClipPath: sShape.clipPathCss }
                          : {}),
                      }}
                      className="relative h-full w-full overflow-hidden bg-transparent"
                    >
                      <img
                        src={s.srcUrl}
                        alt={s.sourceName}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        onError={(e) => {
                          if (s.fallbackUrl && e.currentTarget.src !== s.fallbackUrl) {
                            e.currentTarget.src = s.fallbackUrl;
                          }
                        }}
                        style={{
                          filter: `brightness(${block.brightness}%) contrast(${block.contrast}%) saturate(${block.saturate}%)`,
                        }}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </div>
                {(s.captionTitle || s.captionSubtitle || s.ctaLabel) && (
                  <div className="px-1.5 pt-1.5 pb-1 text-center">
                    {s.captionTitle && (
                      <div
                        className={`truncate text-[11px] font-semibold ${
                          capDark ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {s.captionTitle}
                      </div>
                    )}
                    {s.captionSubtitle && (
                      <div
                        className={`truncate text-[10px] ${
                          capDark ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        {s.captionSubtitle}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          }

          if (isBorderlessSlide) {
            return (
              <div
                key={s.id}
                onClick={(e) => {
                  if (editMode) {
                    onSelectSlide?.(s.id);
                    return;
                  }
                  if (block.interactiveAction === 'lightbox') {
                    e.stopPropagation();
                    onOpenLightbox({
                      src: s.srcUrl,
                      title: s.captionTitle || s.sourceName,
                    });
                  }
                }}
                style={{
                  flex: `0 0 ${slideWidthPct}%`,
                  cursor: editMode
                    ? 'pointer'
                    : block.interactiveAction === 'lightbox'
                      ? 'zoom-in'
                      : undefined,
                }}
                className={`gitcdn-anim-hover-lift snap-start bg-transparent rounded-md ${
                  isSlideActive ? 'ring-2 ring-blue-500 ring-offset-1' : ''
                }`}
              >
                <div
                  style={{ aspectRatio: cssAspect, borderRadius: `${slideRadius}px` }}
                  className={`relative w-full overflow-hidden bg-transparent ${shadowClass || 'shadow-sm'}`}
                >
                  <img
                    src={s.srcUrl}
                    alt={s.sourceName}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    onError={(e) => {
                      if (s.fallbackUrl && e.currentTarget.src !== s.fallbackUrl) {
                        e.currentTarget.src = s.fallbackUrl;
                      }
                    }}
                    style={{
                      filter: `brightness(${block.brightness}%) contrast(${block.contrast}%) saturate(${block.saturate}%)`,
                    }}
                    className="h-full w-full object-cover"
                  />
                </div>
                {(s.captionTitle || s.captionSubtitle || s.ctaLabel) && (
                  <div className="px-1.5 pt-1.5 pb-1 text-center">
                    {s.captionTitle && (
                      <div
                        className={`truncate text-[11px] font-semibold ${
                          capDark ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {s.captionTitle}
                      </div>
                    )}
                    {s.captionSubtitle && (
                      <div
                        className={`truncate text-[10px] ${
                          capDark ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        {s.captionSubtitle}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          }

          return (
            <div
              key={s.id}
              onClick={(e) => {
                if (editMode) {
                  onSelectSlide?.(s.id);
                  return;
                }
                if (block.interactiveAction === 'lightbox') {
                  e.stopPropagation();
                  onOpenLightbox({
                    src: s.srcUrl,
                    title: s.captionTitle || s.sourceName,
                  });
                }
              }}
              style={{
                flex: `0 0 ${slideWidthPct}%`,
                borderRadius: `${slideRadius}px`,
                backgroundColor: slideCardBg,
                cursor: editMode
                  ? 'pointer'
                  : block.interactiveAction === 'lightbox'
                    ? 'zoom-in'
                    : undefined,
              }}
              className={`gitcdn-anim-hover-lift snap-start overflow-hidden ${shadowClass} ${
                isSlideActive ? 'ring-2 ring-blue-500' : ''
              }`}
            >
              <div
                style={{ aspectRatio: cssAspect, borderRadius: `${slideRadius}px` }}
                className="relative w-full overflow-hidden bg-transparent"
              >
                <img
                  src={s.srcUrl}
                  alt={s.sourceName}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  onError={(e) => {
                    if (s.fallbackUrl && e.currentTarget.src !== s.fallbackUrl) {
                      e.currentTarget.src = s.fallbackUrl;
                    }
                  }}
                  style={{
                    filter: `brightness(${block.brightness}%) contrast(${block.contrast}%) saturate(${block.saturate}%)`,
                  }}
                  className="h-full w-full object-cover"
                />
              </div>
              {(s.captionTitle || s.captionSubtitle || s.ctaLabel) && (
                <div className="px-2 pt-1.5 pb-1.5">
                  {s.captionTitle && (
                    <div
                      className={`truncate text-[11px] font-semibold ${
                        isDarkSlide ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {s.captionTitle}
                    </div>
                  )}
                  {s.captionSubtitle && (
                    <div
                      className={`truncate text-[10px] ${
                        isDarkSlide ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      {s.captionSubtitle}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface PageStagePreviewProps {
  blocks: MobileImageBlock[];
  config: MobilePageConfig;
  targetWidthPx: number;
  maxViewportHeightPx?: number;
}

export const PageStagePreview: React.FC<PageStagePreviewProps> = ({
  blocks,
  config,
  targetWidthPx,
  maxViewportHeightPx = 360,
}) => {
  const refWidth = config.deviceWidth || 390;
  const isDesktop = refWidth >= 768;
  const fullHeight = computeFreeCanvasHeightPx(blocks, config);
  const scale = targetWidthPx / refWidth;
  const scaledTotalHeight = Math.round(fullHeight * scale);
  const containerHeight = Math.min(maxViewportHeightPx, scaledTotalHeight);
  const isDarkPage = isDarkHexColor(config.pageBg);
  const sortedBlocks = useMemo(() => [...blocks].sort((a, b) => a.zIndex - b.zIndex), [blocks]);

  const [lightboxItem, setLightboxItem] = useState<LightboxOpenItem | null>(null);
  const [storyJumpRequest, setStoryJumpRequest] = useState<{
    index: number;
    nonce: number;
  } | null>(null);

  return (
    <>
      <div
        style={{
          width: `${targetWidthPx}px`,
          height: `${containerHeight}px`,
          background: config.pageBackdrop || config.pageBg || '#ffffff',
        }}
        className="no-scrollbar relative overflow-y-auto overflow-x-hidden select-none"
      >
        <div
          style={{
            width: `${targetWidthPx}px`,
            height: `${scaledTotalHeight}px`,
            position: 'relative',
          }}
        >
          <div
            style={{
              width: `${refWidth}px`,
              height: `${fullHeight}px`,
              background: config.pageBackdrop || config.pageBg || '#ffffff',
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
              position: 'relative',
            }}
          >
            {config.showHeaderBar && blocks.length > 0 && (
              <div
                style={{
                  padding: `${config.pagePadding}px ${config.pagePadding}px 6px`,
                  color: isDarkPage ? '#ffffff' : '#0f172a',
                }}
                className="relative z-20 text-base font-bold"
              >
                {config.headerTitle}
              </div>
            )}

            {sortedBlocks.map((blk) => {
              const shadowClass =
                blk.blockType === 'carousel'
                  ? ''
                  : blk.shadow === 'elevated'
                    ? 'shadow-lg'
                    : blk.shadow === 'soft'
                      ? 'shadow-sm'
                      : '';
              const motionClass = getBlockMotionClass(blk.motionPreset);
              const motionDelayStyle =
                blk.motionDelayMs && blk.motionDelayMs > 0
                  ? { animationDelay: `${blk.motionDelayMs}ms` }
                  : undefined;

              const darkCardFrame =
                blk.frameBg === 'transparent' ? isDarkPage : isDarkHexColor(blk.frameBg);

              const hasBelowCaption =
                blk.blockType !== 'carousel' &&
                blk.showCaption &&
                blk.captionStyle !== 'overlay' &&
                Boolean(blk.captionTitle || blk.captionSubtitle || blk.ctaLabel);

              const useTilt =
                blk.interactiveAction === 'tilt-3d' || blk.motionPreset === '3d-tilt';
              const isFlip = blk.blockType !== 'carousel' && blk.interactiveAction === 'flip';
              const isLightbox =
                blk.blockType !== 'carousel' && blk.interactiveAction === 'lightbox';
              const isStoryOrb = typeof blk.storyJumpIndex === 'number';
              const shapePres = getShapePresentation(
                blk.imageShape || 'rect',
                blk.borderRadius,
                blk.padding
              );
              const hasBezelGradient = Boolean(blk.frameGradient) && blk.padding > 0;
              const isShapedOrGradient = shapePres.shape !== 'rect' || hasBezelGradient;
              const isBorderlessRect =
                !isShapedOrGradient && blk.frameBg === 'transparent' && blk.padding === 0;
              const capDark =
                isShapedOrGradient || blk.frameBg === 'transparent' ? isDarkPage : darkCardFrame;
              const dropFilter = getDropShadowFilterCss(
                blk.shadow === 'border' ? 'soft' : blk.shadow
              );

              return (
                <div
                  key={blk.id}
                  style={{
                    position: 'absolute',
                    left: `${blk.xPercent}%`,
                    top: `${blk.yPx}px`,
                    width: `${blk.widthPercent}%`,
                    zIndex: blk.zIndex,
                    transform:
                      blk.canvasRotation !== 0 ? `rotate(${blk.canvasRotation}deg)` : undefined,
                    transformOrigin: 'center center',
                  }}
                >
                  {blk.blockType === 'carousel' ? (
                    <div
                      className={motionClass}
                      style={{
                        padding: `${blk.padding}px`,
                        ...(motionDelayStyle ?? {}),
                      }}
                    >
                      <StageCarouselBlock
                        block={blk}
                        pageBg={config.pageBg}
                        isDesktop={isDesktop}
                        storyJumpRequest={storyJumpRequest}
                        onOpenLightbox={(item) => setLightboxItem(item)}
                      />
                    </div>
                  ) : isShapedOrGradient ? (
                    <div
                      onPointerMove={(e) => {
                        if (!useTilt) return;
                        const rect = e.currentTarget.getBoundingClientRect();
                        if (!rect.width || !rect.height) return;
                        const px = (e.clientX - rect.left) / rect.width - 0.5;
                        const py = (e.clientY - rect.top) / rect.height - 0.5;
                        e.currentTarget.style.transform = `perspective(900px) rotateX(${(-py * 10).toFixed(2)}deg) rotateY(${(px * 10).toFixed(2)}deg) scale3d(1.02,1.02,1.02)`;
                      }}
                      onPointerLeave={(e) => {
                        if (!useTilt) return;
                        e.currentTarget.style.transform =
                          'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
                      }}
                      onClick={(e) => {
                        if (isStoryOrb && typeof blk.storyJumpIndex === 'number') {
                          e.stopPropagation();
                          setStoryJumpRequest({
                            index: blk.storyJumpIndex,
                            nonce: Date.now(),
                          });
                          return;
                        }
                        if (isLightbox) {
                          e.stopPropagation();
                          setLightboxItem({
                            src: blk.srcUrl,
                            title: blk.captionTitle || blk.sourceName,
                          });
                        }
                      }}
                      style={{
                        cursor: isLightbox ? 'zoom-in' : isStoryOrb ? 'pointer' : undefined,
                        ...(motionDelayStyle ?? {}),
                      }}
                      className={motionClass}
                    >
                      <div style={{ filter: dropFilter }}>
                        <div
                          style={{
                            padding: `${blk.padding}px`,
                            background: hasBezelGradient ? blk.frameGradient : blk.frameBg,
                            borderRadius: shapePres.clipPathCss ? '0px' : shapePres.borderRadiusCss,
                            ...(shapePres.clipPathCss
                              ? {
                                  clipPath: shapePres.clipPathCss,
                                  WebkitClipPath: shapePres.clipPathCss,
                                }
                              : {}),
                          }}
                          className="overflow-hidden"
                        >
                          {isFlip ? (
                            <StageFlipBlock
                              block={blk}
                              isDarkCard={darkCardFrame}
                              onOpenLightbox={(item) => setLightboxItem(item)}
                            />
                          ) : (
                            <StageBlockImage block={blk} />
                          )}
                        </div>
                      </div>
                      {hasBelowCaption && (
                        <div className="px-1.5 pt-1.5 pb-1 text-center">
                          {blk.captionTitle && (
                            <div
                              className={`truncate text-[12px] font-bold ${
                                capDark ? 'text-white' : 'text-slate-900'
                              }`}
                            >
                              {blk.captionTitle}
                            </div>
                          )}
                          {blk.captionSubtitle && (
                            <div
                              className={`truncate text-[10px] ${
                                capDark ? 'text-slate-400' : 'text-slate-500'
                              }`}
                            >
                              {blk.captionSubtitle}
                            </div>
                          )}
                          {blk.ctaLabel && (
                            <span
                              className={`mt-1 inline-block rounded px-2 py-0.5 text-[10px] font-semibold ${
                                capDark
                                  ? 'bg-white text-slate-900'
                                  : 'bg-slate-900 text-white'
                              }`}
                            >
                              {blk.ctaLabel}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div
                      onPointerMove={(e) => {
                        if (!useTilt) return;
                        const rect = e.currentTarget.getBoundingClientRect();
                        if (!rect.width || !rect.height) return;
                        const px = (e.clientX - rect.left) / rect.width - 0.5;
                        const py = (e.clientY - rect.top) / rect.height - 0.5;
                        e.currentTarget.style.transform = `perspective(900px) rotateX(${(-py * 10).toFixed(2)}deg) rotateY(${(px * 10).toFixed(2)}deg) scale3d(1.02,1.02,1.02)`;
                      }}
                      onPointerLeave={(e) => {
                        if (!useTilt) return;
                        e.currentTarget.style.transform =
                          'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
                      }}
                      onClick={(e) => {
                        if (isStoryOrb && typeof blk.storyJumpIndex === 'number') {
                          e.stopPropagation();
                          setStoryJumpRequest({
                            index: blk.storyJumpIndex,
                            nonce: Date.now(),
                          });
                          return;
                        }
                        if (isLightbox) {
                          e.stopPropagation();
                          setLightboxItem({
                            src: blk.srcUrl,
                            title: blk.captionTitle || blk.sourceName,
                          });
                        }
                      }}
                      style={{
                        padding: `${blk.padding}px`,
                        backgroundColor: blk.frameBg,
                        borderRadius: `${blk.borderRadius}px`,
                        cursor: isLightbox ? 'zoom-in' : isStoryOrb ? 'pointer' : undefined,
                        ...(motionDelayStyle ?? {}),
                      }}
                      className={
                        isBorderlessRect
                          ? `bg-transparent ${motionClass}`
                          : `overflow-hidden ${shadowClass} ${motionClass}`
                      }
                    >
                      <div
                        style={
                          isBorderlessRect ? { borderRadius: `${blk.borderRadius}px` } : undefined
                        }
                        className={
                          isBorderlessRect ? `overflow-hidden ${shadowClass}` : undefined
                        }
                      >
                        {isFlip ? (
                          <StageFlipBlock
                            block={blk}
                            isDarkCard={darkCardFrame}
                            onOpenLightbox={(item) => setLightboxItem(item)}
                          />
                        ) : (
                          <StageBlockImage block={blk} />
                        )}
                      </div>
                      {hasBelowCaption && (
                        <div className="px-1.5 pt-1.5 pb-1">
                          {blk.captionTitle && (
                            <div
                              className={`truncate text-[12px] font-semibold ${
                                capDark ? 'text-white' : 'text-slate-900'
                              }`}
                            >
                              {blk.captionTitle}
                            </div>
                          )}
                          {blk.captionSubtitle && (
                            <div
                              className={`truncate text-[10px] ${
                                capDark ? 'text-slate-400' : 'text-slate-500'
                              }`}
                            >
                              {blk.captionSubtitle}
                            </div>
                          )}
                          {blk.ctaLabel && (
                            <span
                              className={`mt-1 inline-block rounded px-2 py-0.5 text-[10px] font-semibold ${
                                capDark
                                  ? 'bg-white text-slate-900'
                                  : 'bg-slate-900 text-white'
                              }`}
                            >
                              {blk.ctaLabel}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {lightboxItem && (
        <div
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-xl flex-col gap-3 rounded-2xl border border-white/15 bg-slate-900/95 p-4 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs font-semibold">{lightboxItem.title}</span>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-white/10 text-sm text-white hover:bg-white/20"
              >
                ✕
              </button>
            </div>
            <img
              src={lightboxItem.src}
              alt={lightboxItem.title}
              referrerPolicy="no-referrer"
              className="max-h-[72vh] w-full rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
};
