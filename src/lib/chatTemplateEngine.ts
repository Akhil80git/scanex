import type { MobileImageBlock, MobilePageConfig } from './pageCanvasUtils';
import {
  applyPageTemplate,
  PAGE_TEMPLATES,
  type PageTemplateDefinition,
  type PageTemplateId,
  type TemplateInputImage,
} from './pageTemplates';
import { normalizeSlugInput, validateSlugFormat } from './liveSlugUtils';

export type ImageOrientation = 'landscape' | 'portrait' | 'square';

export interface ChatImageAsset {
  id: string;
  sourceName: string;
  sourceFolder: string;
  sourceProvider: MobileImageBlock['sourceProvider'];
  srcUrl: string;
  fallbackUrl?: string;
  naturalWidth: number;
  naturalHeight: number;
  aspectRatio: number;
  orientation: ImageOrientation;
  file?: File;
}

export interface CuratedTemplateCandidate {
  template: PageTemplateDefinition;
  fitSummary: string;
  slotAssignments: Array<{ label: string; imageName: string; orientation: ImageOrientation }>;
  mobileBlocks: MobileImageBlock[];
  mobileConfig: MobilePageConfig;
  desktopBlocks: MobileImageBlock[];
  desktopConfig: MobilePageConfig;
  accentLabel: string;
  themeBg: string;
  interactiveTags: string[];
  categoryGroup: 'interactive' | 'flagship' | 'motion' | 'half';
}

export interface PromptDirectives {
  requestedSlug: string | null;
  customTitle: string | null;
  customSubtitle: string | null;
  customCta: string | null;
  preferDark: boolean;
  preferMotion: boolean;
  preferBento: boolean;
  preferSwipe: boolean;
  preferGrid: boolean;
  preferPolaroid: boolean;
  preferHalf: boolean;
  preferInteractive: boolean;
  preferDeck: boolean;
  preferStory: boolean;
  preferSpotlight: boolean;
  preferFlip: boolean;
  preferCyber: boolean;
  preferStoryOrbit: boolean;
}

export function classifyOrientation(width: number, height: number): {
  orientation: ImageOrientation;
  aspectRatio: number;
} {
  if (!width || !height || width <= 0 || height <= 0) {
    return { orientation: 'square', aspectRatio: 1 };
  }
  const ratio = Number((width / height).toFixed(2));
  if (ratio >= 1.28) return { orientation: 'landscape', aspectRatio: ratio };
  if (ratio <= 0.85) return { orientation: 'portrait', aspectRatio: ratio };
  return { orientation: 'square', aspectRatio: ratio };
}

export function measureImageDimensions(
  srcUrl: string,
  fallbackUrl?: string
): Promise<{ width: number; height: number }> {
  const tryUrl = (url: string) =>
    new Promise<{ width: number; height: number }>((resolve, reject) => {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.onload = () => {
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          resolve({ width: img.naturalWidth, height: img.naturalHeight });
        } else {
          reject(new Error('Zero dimensions'));
        }
      };
      img.onerror = () => reject(new Error('Failed to load'));
      img.src = url;
    });

  return (async () => {
    try {
      return await tryUrl(srcUrl);
    } catch {
      if (fallbackUrl && fallbackUrl !== srcUrl) {
        try {
          return await tryUrl(fallbackUrl);
        } catch {
          // ignore
        }
      }
      return { width: 1000, height: 1000 };
    }
  })();
}

export function extractImageUrlsFromText(text: string): { urls: string[]; remainingText: string } {
  const urlPattern = /https?:\/\/[^\s"'<>]+/gi;
  const matches = text.match(urlPattern) ?? [];
  const validUrls: string[] = [];
  let remaining = text;

  for (const raw of matches) {
    const clean = raw.replace(/[),.;]+$/, '');
    try {
      const parsed = new URL(clean);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        validUrls.push(clean);
        remaining = remaining.replace(raw, ' ');
      }
    } catch {
      // skip invalid url
    }
  }

  return {
    urls: Array.from(new Set(validUrls)),
    remainingText: remaining.replace(/\s+/g, ' ').trim(),
  };
}

export function parseChatPromptDirectives(promptText: string): PromptDirectives {
  const raw = promptText.trim();
  const lower = raw.toLowerCase();

  let requestedSlug: string | null = null;
  const slugMatch = raw.match(/(?:slug|url|link|subdomain)\s*[:=]\s*([a-zA-Z0-9_-]{2,48})/i);
  const slashMatch = raw.match(/(?:^|\s)\/([a-zA-Z0-9_-]{2,48})(?:\s|$)/);
  const rawCandidate = slugMatch?.[1] || slashMatch?.[1] || '';
  if (rawCandidate) {
    const normalized = normalizeSlugInput(rawCandidate);
    if (!validateSlugFormat(normalized)) {
      requestedSlug = normalized;
    }
  }

  const titleMatch = raw.match(/(?:title|name|brand|heading)\s*[:=]\s*["']?([^,"\n]{2,40})["']?/i);
  const customTitle = titleMatch?.[1]?.trim() || null;

  const subtitleMatch = raw.match(/(?:subtitle|tagline|desc|caption)\s*[:=]\s*["']?([^,"\n]{2,60})["']?/i);
  const customSubtitle = subtitleMatch?.[1]?.trim() || null;

  const ctaMatch = raw.match(/(?:cta|button|btn)\s*[:=]\s*["']?([^,"\n]{2,26})["']?/i);
  const customCta = ctaMatch?.[1]?.trim() || null;

  return {
    requestedSlug,
    customTitle,
    customSubtitle,
    customCta,
    preferDark: /\b(dark|black|night|obsidian|cyber|midnight|noir|emerald|velvet|neon|holo)\b/.test(lower),
    preferMotion: /\b(motion|animat|animate|kinetic|dynamic|move|float|ken|auto|runway)\b/.test(lower),
    preferBento: /\b(bento|swiss|architect|mosaic|editorial|layout|modern)\b/.test(lower),
    preferSwipe: /\b(swipe|carousel|slider|strip|marquee|scroll)\b/.test(lower),
    preferGrid: /\b(grid|catalog|shop|store|storefront|product|commerce)\b/.test(lower),
    preferPolaroid: /\b(polaroid|collage|album|scrapbook|birthday|gift|rose|blush|flower)\b/.test(lower),
    preferHalf: /\b(half|section|compact|strip-only|mini)\b/.test(lower),
    preferInteractive: /\b(interactive|high[- ]?level|pro|3d|deck|story|reels|spotlight|flip|zoom|lightbox|glass)\b/.test(lower),
    preferDeck: /\b(deck|stack|tinder|drag|cards|3d deck)\b/.test(lower),
    preferStory: /\b(story|stories|reel|reels|status|orb|orbs)\b/.test(lower),
    preferSpotlight: /\b(spotlight|stage|cinema|theater|switcher|thumb)\b/.test(lower),
    preferFlip: /\b(flip|museum|dual|back|reveal|turn)\b/.test(lower),
    preferCyber: /\b(holo|hologram|cyber|neon|futuristic|sci-fi|glow)\b/.test(lower),
    preferStoryOrbit: /\b(orbit|bubble|bubbles|circle|anniversary|category)\b/.test(lower),
  };
}

const WIDE_HERO_TEMPLATES = new Set<PageTemplateId>([
  'hero-swipe',
  'storefront-catalog',
  'dual-swipe',
  'triple-showcase',
  'motion-kinetic-runway',
  'motion-story-orbit',
  'half-hero-banner',
  'half-bento-2plus1',
  'half-panoramic-strip',
  'half-motion-kenburns-hero',
  'half-motion-orbit-banner',
  'ultra-noir-flagship',
  'ultra-runway-kinetic',
  'ultra-boutique-storefront',
  'interactive-3d-deck',
  'interactive-spotlight-stage',
  'interactive-flip-museum',
  'interactive-cyber-hologram',
  'interactive-luxury-lookbook',
]);

const PORTRAIT_LEAD_TEMPLATES = new Set<PageTemplateId>([
  'editorial-lookbook',
  'swipe-strip',
  'product-grid-2',
  'diagonal-stagger',
  'motion-floating-editorial',
  'motion-glass-lookbook',
  'half-motion-floating-trio',
  'half-product-cards-2',
  'half-arched-trio',
  'ultra-atelier-editorial',
  'ultra-polaroid-scrapbook',
  'ultra-blush-bloom',
  'interactive-story-reels',
]);

/**
 * Arranges ALL project images intelligently so wide banners get landscape photos,
 * portrait/square editorial frames get vertical/square shots, and all remaining items
 * flow cleanly into runways, carousels & multi-row grids.
 */
export function fitImagesToTemplate(
  templateId: PageTemplateId,
  assets: ChatImageAsset[],
  pinnedHeroId?: string | null
): {
  orderedInputs: TemplateInputImage[];
  fitSummary: string;
  slotAssignments: Array<{ label: string; imageName: string; orientation: ImageOrientation }>;
} {
  if (assets.length === 0) {
    return { orderedInputs: [], fitSummary: 'No images', slotAssignments: [] };
  }

  const pinned = pinnedHeroId ? assets.find((a) => a.id === pinnedHeroId) : undefined;
  const pool = pinned ? assets.filter((a) => a.id !== pinned.id) : assets;

  const landscapes = [...pool]
    .filter((a) => a.orientation === 'landscape')
    .sort((a, b) => b.aspectRatio - a.aspectRatio);
  const portraits = [...pool]
    .filter((a) => a.orientation === 'portrait')
    .sort((a, b) => a.aspectRatio - b.aspectRatio);
  const squares = pool.filter((a) => a.orientation === 'square');

  let ordered: ChatImageAsset[] = [];
  let fitSummary = '';

  if (pinned) {
    const rest =
      templateId.startsWith('ultra-noir') ||
      templateId.startsWith('ultra-boutique') ||
      templateId.startsWith('interactive-')
        ? [...portraits, ...squares, ...landscapes]
        : [...landscapes, ...portraits, ...squares];
    ordered = [pinned, ...rest];
    fitSummary = `Pinned Hero: ${pinned.sourceName} + all ${ordered.length} project image(s)`;
  } else if (WIDE_HERO_TEMPLATES.has(templateId)) {
    const byWidest = [...pool].sort((a, b) => b.aspectRatio - a.aspectRatio);
    const heroPick = landscapes[0] ?? byWidest[0];
    const rest = [...portraits, ...squares, ...landscapes.slice(1)].filter((a) => a.id !== heroPick.id);
    ordered = [heroPick, ...rest];

    fitSummary =
      assets.length === 1
        ? `Hero: ${heroPick.sourceName} (${heroPick.orientation})`
        : `Hero: ${heroPick.sourceName} (${heroPick.orientation}) · ${ordered.length} total fitted`;
  } else if (PORTRAIT_LEAD_TEMPLATES.has(templateId)) {
    const leadPick = portraits[0] ?? squares[0] ?? pool[0];
    const remainingPortraitsAndSq = [...portraits, ...squares].filter((a) => a.id !== leadPick.id);
    ordered = [leadPick, ...remainingPortraitsAndSq, ...landscapes];
    fitSummary = `Cover: ${leadPick.sourceName} (${leadPick.orientation}) · ${ordered.length} total fitted`;
  } else {
    const byArea = [...pool].sort(
      (a, b) => (b.naturalWidth * b.naturalHeight || 1) - (a.naturalWidth * a.naturalHeight || 1)
    );
    const focal = squares[0] ?? byArea[0];
    const others = [...portraits, ...landscapes, ...squares].filter((a) => a.id !== focal.id);
    ordered = [focal, ...others];
    fitSummary = `Mosaic Lead: ${focal.sourceName} · ${ordered.length} total fitted`;
  }

  const slotAssignments = ordered.slice(0, 4).map((item, idx) => ({
    label:
      idx === 0
        ? 'Primary Hero'
        : idx === 1
          ? 'Slot 2'
          : idx === 2
            ? 'Slot 3'
            : `All ${ordered.length} Items`,
    imageName: item.sourceName,
    orientation: item.orientation,
  }));

  const orderedInputs: TemplateInputImage[] = ordered.map((a) => ({
    id: a.id,
    sourceName: a.sourceName,
    sourceFolder: a.sourceFolder,
    sourceProvider: a.sourceProvider,
    srcUrl: a.srcUrl,
    fallbackUrl: a.fallbackUrl,
    naturalWidth: a.naturalWidth,
    naturalHeight: a.naturalHeight,
  }));

  return { orderedInputs, fitSummary, slotAssignments };
}

function chooseTemplateIdsForBatch(
  assets: ChatImageAsset[],
  directives: PromptDirectives,
  shuffleOffset = 0
): PageTemplateId[] {
  const pool: PageTemplateId[] = [];
  const pushUnique = (id: PageTemplateId) => {
    if (!pool.includes(id)) pool.push(id);
  };

  if (directives.preferHalf) {
    const halfDefaults: PageTemplateId[] = [
      'half-motion-marquee',
      'half-motion-kenburns-hero',
      'half-motion-floating-trio',
      'half-motion-orbit-banner',
      'half-motion-reveal-bento',
      'half-mosaic-1plus4',
      'half-scrapbook-stack',
      'half-arched-trio',
    ];
    halfDefaults.forEach(pushUnique);
    return pool.slice(0, 8);
  }

  if (directives.preferStoryOrbit) {
    pushUnique('motion-story-orbit');
    pushUnique('ultra-boutique-storefront');
    pushUnique('ultra-runway-kinetic');
  }
  if (directives.preferDeck) pushUnique('interactive-3d-deck');
  if (directives.preferStory) pushUnique('interactive-story-reels');
  if (directives.preferSpotlight) pushUnique('interactive-spotlight-stage');
  if (directives.preferFlip) pushUnique('interactive-flip-museum');
  if (directives.preferCyber) pushUnique('interactive-cyber-hologram');

  if (directives.preferDark) {
    pushUnique('ultra-noir-flagship');
    pushUnique('motion-dark-cyber-drop');
    pushUnique('interactive-cyber-hologram');
    pushUnique('interactive-flip-museum');
    pushUnique('ultra-emerald-gallery');
  }
  if (directives.preferPolaroid) {
    pushUnique('ultra-polaroid-scrapbook');
    pushUnique('ultra-blush-bloom');
    pushUnique('interactive-story-reels');
  }
  if (directives.preferBento) {
    pushUnique('ultra-bento-architect');
    pushUnique('bento-showcase');
    pushUnique('motion-glass-lookbook');
    pushUnique('interactive-spotlight-stage');
  }
  if (directives.preferGrid) {
    pushUnique('ultra-boutique-storefront');
    pushUnique('storefront-catalog');
    pushUnique('motion-story-orbit');
    pushUnique('interactive-flip-museum');
  }
  if (directives.preferSwipe || directives.preferMotion || directives.preferInteractive) {
    pushUnique('motion-story-orbit');
    pushUnique('interactive-3d-deck');
    pushUnique('interactive-spotlight-stage');
    pushUnique('motion-kinetic-runway');
  }

  const interactiveOrder: PageTemplateId[] = [
    'interactive-3d-deck',
    'interactive-story-reels',
    'interactive-spotlight-stage',
    'interactive-flip-museum',
    'interactive-cyber-hologram',
    'interactive-luxury-lookbook',
  ];

  const flagshipOrder: PageTemplateId[] = assets.some((a) => a.orientation === 'landscape')
    ? [
        'motion-story-orbit',
        'ultra-boutique-storefront',
        'ultra-noir-flagship',
        'ultra-atelier-editorial',
        'ultra-bento-architect',
        'ultra-runway-kinetic',
        'ultra-blush-bloom',
        'ultra-polaroid-scrapbook',
        'ultra-emerald-gallery',
      ]
    : [
        'motion-story-orbit',
        'ultra-atelier-editorial',
        'ultra-boutique-storefront',
        'ultra-blush-bloom',
        'ultra-polaroid-scrapbook',
        'ultra-noir-flagship',
        'ultra-bento-architect',
        'ultra-runway-kinetic',
        'ultra-emerald-gallery',
      ];

  const motionExtras: PageTemplateId[] = [
    'motion-kinetic-runway',
    'motion-dark-cyber-drop',
    'motion-glass-lookbook',
    'motion-floating-editorial',
    'hero-swipe',
    'bento-showcase',
  ];

  if (shuffleOffset > 0) {
    const combined = [...flagshipOrder, ...interactiveOrder, ...motionExtras];
    const shift = (shuffleOffset * 3) % combined.length;
    const rotated = [...combined.slice(shift), ...combined.slice(0, shift)];
    rotated.forEach(pushUnique);
    return pool.slice(0, 12);
  }

  flagshipOrder.slice(0, 4).forEach(pushUnique);
  interactiveOrder.slice(0, 4).forEach(pushUnique);
  motionExtras.forEach(pushUnique);
  flagshipOrder.forEach(pushUnique);
  interactiveOrder.forEach(pushUnique);
  return pool.slice(0, 12);
}

function extractInteractiveTags(blocks: MobileImageBlock[]): string[] {
  const tags = new Set<string>();
  for (const blk of blocks) {
    if (blk.blockType === 'carousel') {
      if (blk.carouselVariant === 'deck') tags.add('3D Deck');
      else if (blk.carouselVariant === 'spotlight') tags.add('Spotlight');
      else if (blk.carouselVariant === 'story') tags.add('Story Reels');
      else if (blk.carouselAutoPlay) tags.add('Auto-Glide');
      else tags.add('Swipe Strip');
    }
    if (blk.interactiveAction === 'flip') tags.add('3D Flip');
    if (blk.interactiveAction === 'tilt-3d' || blk.motionPreset === '3d-tilt') tags.add('3D Tilt');
    if (blk.interactiveAction === 'lightbox') tags.add('Zoom Lightbox');
    if (typeof blk.storyJumpIndex === 'number') tags.add('Story Orbs');
    if (blk.motionPreset === 'ken-burns') tags.add('Ken Burns');
    if (blk.motionPreset === 'shimmer-sweep') tags.add('Shimmer');
    if (blk.motionPreset === 'neon-aura') tags.add('Neon Aura');
  }
  return Array.from(tags).slice(0, 4);
}

export function curateTemplatesForChat(
  assets: ChatImageAsset[],
  promptText: string,
  pinnedHeroId?: string | null,
  options: { shuffleOffset?: number } = {}
): CuratedTemplateCandidate[] {
  if (assets.length === 0) return [];
  const directives = parseChatPromptDirectives(promptText);
  const templateIds = chooseTemplateIdsForBatch(assets, directives, options.shuffleOffset ?? 0);
  const defMap = new Map(PAGE_TEMPLATES.map((t) => [t.id, t]));

  const pageTitleBase = directives.customTitle || 'Live Showcase';

  return templateIds
    .map((id) => {
      const def = defMap.get(id);
      if (!def) return null;

      const { orderedInputs, fitSummary, slotAssignments } = fitImagesToTemplate(
        id,
        assets,
        pinnedHeroId
      );
      const mobileConfig: MobilePageConfig = {
        deviceWidth: 390,
        pageBg: '#ffffff',
        pagePadding: 14,
        blockGap: 10,
        showHeaderBar: false,
        headerTitle: `${pageTitleBase} — ${def.name}`,
      };
      const desktopConfig: MobilePageConfig = {
        deviceWidth: 1280,
        pageBg: '#ffffff',
        pagePadding: 32,
        blockGap: 16,
        showHeaderBar: false,
        headerTitle: `${pageTitleBase} — ${def.name}`,
      };

      const applied = applyPageTemplate(id, orderedInputs, mobileConfig, desktopConfig);
      const finalBg = applied.recommendedPageBg ?? '#ffffff';
      const finalMobileCfg: MobilePageConfig = {
        ...mobileConfig,
        pageBg: finalBg,
        pageBackdrop: applied.recommendedPageBackdrop,
      };
      const finalDesktopCfg: MobilePageConfig = {
        ...desktopConfig,
        pageBg: finalBg,
        pageBackdrop: applied.recommendedPageBackdrop,
      };

      if (directives.customTitle || directives.customSubtitle || directives.customCta) {
        const applyOverrides = (blocks: MobileImageBlock[]) =>
          blocks.map((blk, i) => {
            if (i !== 0 || !blk.showCaption) return blk;
            return {
              ...blk,
              ...(directives.customTitle ? { captionTitle: directives.customTitle } : {}),
              ...(directives.customSubtitle ? { captionSubtitle: directives.customSubtitle } : {}),
              ...(directives.customCta ? { ctaLabel: directives.customCta } : {}),
            };
          });
        applied.mobileBlocks = applyOverrides(applied.mobileBlocks);
        applied.desktopBlocks = applyOverrides(applied.desktopBlocks);
      }

      const categoryGroup: CuratedTemplateCandidate['categoryGroup'] = id.startsWith('interactive-')
        ? 'interactive'
        : id.startsWith('half-')
          ? 'half'
          : id.startsWith('motion-')
            ? 'motion'
            : 'flagship';

      return {
        template: def,
        fitSummary,
        slotAssignments,
        mobileBlocks: applied.mobileBlocks,
        mobileConfig: finalMobileCfg,
        desktopBlocks: applied.desktopBlocks,
        desktopConfig: finalDesktopCfg,
        accentLabel: def.badge || (def.hasMotion ? '60fps Motion' : 'Flagship'),
        themeBg: finalBg,
        interactiveTags: extractInteractiveTags(applied.mobileBlocks),
        categoryGroup,
      };
    })
    .filter((item): item is CuratedTemplateCandidate => item !== null);
}
