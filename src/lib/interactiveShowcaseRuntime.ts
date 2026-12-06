export function initInteractiveShowcaseDom(root: ParentNode = document): () => void {
  const cleanups: Array<() => void> = [];

  // 1. Auto-gliding horizontal strips
  const strips = Array.from(
    root.querySelectorAll<HTMLElement>('.gitcdn-scroll-strip[data-autoplay="true"]')
  );
  strips.forEach((el) => {
    if (el.dataset.boundAuto === '1') return;
    el.dataset.boundAuto = '1';
    let paused = false;
    let dir = 1;
    let rafId = 0;
    let resumeTimer: number | undefined;

    const pause = () => {
      paused = true;
    };
    const resume = () => {
      paused = false;
    };
    const onTouchEnd = () => {
      resumeTimer = window.setTimeout(() => {
        paused = false;
      }, 1400);
    };

    el.addEventListener('pointerenter', pause);
    el.addEventListener('pointerleave', resume);
    el.addEventListener('touchstart', pause, { passive: true });
    el.addEventListener('touchend', onTouchEnd, { passive: true });

    const tick = () => {
      if (!paused && el.scrollWidth > el.clientWidth + 4) {
        el.scrollLeft += 0.55 * dir;
        if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 2) dir = -1;
        else if (el.scrollLeft <= 1) dir = 1;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    cleanups.push(() => {
      cancelAnimationFrame(rafId);
      if (resumeTimer) window.clearTimeout(resumeTimer);
      el.removeEventListener('pointerenter', pause);
      el.removeEventListener('pointerleave', resume);
      el.removeEventListener('touchstart', pause);
      el.removeEventListener('touchend', onTouchEnd);
      delete el.dataset.boundAuto;
    });
  });

  // 2. Interactive 3D Card Deck
  const decks = Array.from(root.querySelectorAll<HTMLElement>('[data-gitcdn-deck="true"]'));
  decks.forEach((deck) => {
    if (deck.dataset.boundDeck === '1') return;
    deck.dataset.boundDeck = '1';
    const slides = Array.from(deck.querySelectorAll<HTMLElement>('[data-deck-slide]'));
    if (slides.length === 0) return;

    let current = 0;
    const total = slides.length;
    const counterEl = deck.querySelector<HTMLElement>('[data-deck-counter]');
    const captionEl = deck.querySelector<HTMLElement>('[data-deck-caption]');
    const dots = Array.from(deck.querySelectorAll<HTMLElement>('[data-deck-dot]'));

    const renderDeck = () => {
      slides.forEach((slide, idx) => {
        const rel = (idx - current + total) % total;
        if (rel === 0) {
          slide.dataset.deckPos = 'active';
          slide.style.zIndex = '4';
          slide.style.opacity = '1';
          slide.style.transform = 'translate3d(0, 0, 0) scale(1) rotate(0deg)';
          slide.style.pointerEvents = 'auto';
        } else if (rel === 1) {
          slide.dataset.deckPos = 'next1';
          slide.style.zIndex = '3';
          slide.style.opacity = '0.92';
          slide.style.transform = 'translate3d(14px, 8px, 0) scale(0.94) rotate(3.2deg)';
          slide.style.pointerEvents = 'none';
        } else if (rel === 2) {
          slide.dataset.deckPos = 'next2';
          slide.style.zIndex = '2';
          slide.style.opacity = '0.78';
          slide.style.transform = 'translate3d(-12px, 15px, 0) scale(0.88) rotate(-3deg)';
          slide.style.pointerEvents = 'none';
        } else {
          slide.dataset.deckPos = 'hidden';
          slide.style.zIndex = '1';
          slide.style.opacity = '0';
          slide.style.transform = 'translate3d(0, 22px, 0) scale(0.84) rotate(0deg)';
          slide.style.pointerEvents = 'none';
        }
      });

      if (counterEl) counterEl.textContent = `${current + 1} / ${total}`;
      if (captionEl) {
        captionEl.textContent = slides[current]?.dataset.deckTitle || `Slide ${current + 1}`;
      }
      dots.forEach((d, idx) => {
        d.style.opacity = idx === current ? '1' : '0.35';
        d.style.transform = idx === current ? 'scaleX(1.5)' : 'scaleX(1)';
      });
    };

    const goNext = () => {
      current = (current + 1) % total;
      renderDeck();
    };
    const goPrev = () => {
      current = (current - 1 + total) % total;
      renderDeck();
    };

    const nextBtn = deck.querySelector<HTMLElement>('[data-deck-next]');
    const prevBtn = deck.querySelector<HTMLElement>('[data-deck-prev]');
    const stageEl = deck.querySelector<HTMLElement>('[data-deck-stage]');

    let startX = 0;
    const onPointerDown = (e: PointerEvent) => {
      startX = e.clientX;
    };
    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 36) {
        if (dx < 0) goNext();
        else goPrev();
      }
    };
    const onStageClick = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-deck-prev],[data-deck-next],[data-deck-dot]')) return;
      goNext();
    };

    nextBtn?.addEventListener('click', goNext);
    prevBtn?.addEventListener('click', goPrev);
    stageEl?.addEventListener('pointerdown', onPointerDown);
    stageEl?.addEventListener('pointerup', onPointerUp);
    stageEl?.addEventListener('click', onStageClick);
    dots.forEach((dot, idx) => {
      const jump = () => {
        current = idx;
        renderDeck();
      };
      dot.addEventListener('click', jump);
      cleanups.push(() => dot.removeEventListener('click', jump));
    });

    renderDeck();

    cleanups.push(() => {
      nextBtn?.removeEventListener('click', goNext);
      prevBtn?.removeEventListener('click', goPrev);
      stageEl?.removeEventListener('pointerdown', onPointerDown);
      stageEl?.removeEventListener('pointerup', onPointerUp);
      stageEl?.removeEventListener('click', onStageClick);
      delete deck.dataset.boundDeck;
    });
  });

  // 3. Interactive Cinema Spotlight Stage
  const spotlights = Array.from(root.querySelectorAll<HTMLElement>('[data-gitcdn-spotlight="true"]'));
  spotlights.forEach((spot) => {
    if (spot.dataset.boundSpot === '1') return;
    spot.dataset.boundSpot = '1';
    const stageImg = spot.querySelector<HTMLImageElement>('[data-spotlight-img]');
    const titleEl = spot.querySelector<HTMLElement>('[data-spotlight-title]');
    const counterEl = spot.querySelector<HTMLElement>('[data-spotlight-counter]');
    const thumbs = Array.from(spot.querySelectorAll<HTMLElement>('[data-spotlight-thumb]'));
    if (!stageImg || thumbs.length === 0) return;

    let current = 0;
    let paused = false;

    const selectSlide = (idx: number) => {
      current = ((idx % thumbs.length) + thumbs.length) % thumbs.length;
      const thumb = thumbs[current];
      const nextSrc = thumb.dataset.src || '';
      const nextTitle = thumb.dataset.title || '';

      if (nextSrc && stageImg.src !== nextSrc) {
        stageImg.style.opacity = '0.35';
        stageImg.style.transform = 'scale(1.03)';
        window.setTimeout(() => {
          stageImg.src = nextSrc;
          stageImg.alt = nextTitle;
          stageImg.style.opacity = '1';
          stageImg.style.transform = 'scale(1)';
        }, 140);
      }
      if (titleEl && nextTitle) titleEl.textContent = nextTitle;
      if (counterEl) counterEl.textContent = `${current + 1} / ${thumbs.length}`;

      thumbs.forEach((t, i) => {
        t.style.opacity = i === current ? '1' : '0.58';
        t.style.transform = i === current ? 'translateY(-2px) scale(1.04)' : 'scale(1)';
        t.style.outline = i === current ? '2px solid currentColor' : 'none';
      });
    };

    thumbs.forEach((t, idx) => {
      const onThumbClick = () => {
        paused = true;
        selectSlide(idx);
      };
      t.addEventListener('click', onThumbClick);
      cleanups.push(() => t.removeEventListener('click', onThumbClick));
    });

    const timer = window.setInterval(() => {
      if (!paused && thumbs.length > 1) {
        selectSlide(current + 1);
      }
    }, 4200);

    const onEnter = () => {
      paused = true;
    };
    const onLeave = () => {
      paused = false;
    };
    spot.addEventListener('pointerenter', onEnter);
    spot.addEventListener('pointerleave', onLeave);
    selectSlide(0);

    cleanups.push(() => {
      window.clearInterval(timer);
      spot.removeEventListener('pointerenter', onEnter);
      spot.removeEventListener('pointerleave', onLeave);
      delete spot.dataset.boundSpot;
    });
  });

  // 4. Interactive Story Reels
  const stories = Array.from(root.querySelectorAll<HTMLElement>('[data-gitcdn-story="true"]'));
  stories.forEach((story) => {
    if (story.dataset.boundStory === '1') return;
    story.dataset.boundStory = '1';
    const slides = Array.from(story.querySelectorAll<HTMLElement>('[data-story-slide]'));
    const bars = Array.from(story.querySelectorAll<HTMLElement>('[data-story-bar]'));
    const captionEl = story.querySelector<HTMLElement>('[data-story-caption]');
    const counterEl = story.querySelector<HTMLElement>('[data-story-counter]');
    const pauseBtn = story.querySelector<HTMLElement>('[data-story-pause]');
    if (slides.length === 0) return;

    let current = 0;
    let paused = false;
    const total = slides.length;

    const renderStory = () => {
      slides.forEach((s, i) => {
        s.style.opacity = i === current ? '1' : '0';
        s.style.pointerEvents = i === current ? 'auto' : 'none';
      });
      bars.forEach((b, i) => {
        const fill = b.firstElementChild as HTMLElement | null;
        if (!fill) return;
        fill.style.transition = 'none';
        if (i < current) {
          fill.style.width = '100%';
        } else if (i > current) {
          fill.style.width = '0%';
        } else {
          fill.style.width = '0%';
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              if (!paused) {
                fill.style.transition = 'width 4s linear';
                fill.style.width = '100%';
              } else {
                fill.style.width = '50%';
              }
            });
          });
        }
      });
      if (captionEl) captionEl.textContent = slides[current]?.dataset.storyTitle || '';
      if (counterEl) counterEl.textContent = `${current + 1} / ${total}`;
      if (pauseBtn) pauseBtn.textContent = paused ? '▶' : '❚❚';
    };

    const next = () => {
      current = (current + 1) % total;
      renderStory();
    };
    const prev = () => {
      current = (current - 1 + total) % total;
      renderStory();
    };

    const prevZone = story.querySelector<HTMLElement>('[data-story-prev]');
    const nextZone = story.querySelector<HTMLElement>('[data-story-next]');
    const togglePause = (e: Event) => {
      e.stopPropagation();
      paused = !paused;
      renderStory();
    };

    prevZone?.addEventListener('click', prev);
    nextZone?.addEventListener('click', next);
    pauseBtn?.addEventListener('click', togglePause);

    // Connect floating story orbs if present
    const jumpBtns = Array.from(root.querySelectorAll<HTMLElement>('[data-gitcdn-story-jump]'));
    jumpBtns.forEach((btn) => {
      const onJump = () => {
        const idx = Number(btn.dataset.gitcdnStoryJump || '0');
        if (!Number.isNaN(idx)) {
          current = ((idx % total) + total) % total;
          renderStory();
        }
      };
      btn.addEventListener('click', onJump);
      cleanups.push(() => btn.removeEventListener('click', onJump));
    });

    const interval = window.setInterval(() => {
      if (!paused && total > 1) {
        next();
      }
    }, 4000);

    renderStory();

    cleanups.push(() => {
      window.clearInterval(interval);
      prevZone?.removeEventListener('click', prev);
      nextZone?.removeEventListener('click', next);
      pauseBtn?.removeEventListener('click', togglePause);
      delete story.dataset.boundStory;
    });
  });

  // 5. Interactive 3D Flip Cards
  const flipCards = Array.from(root.querySelectorAll<HTMLElement>('[data-gitcdn-flip="true"]'));
  flipCards.forEach((card) => {
    if (card.dataset.boundFlip === '1') return;
    card.dataset.boundFlip = '1';
    const onFlip = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-gitcdn-lightbox="true"]')) return;
      card.classList.toggle('is-flipped');
    };
    card.addEventListener('click', onFlip);
    cleanups.push(() => {
      card.removeEventListener('click', onFlip);
      delete card.dataset.boundFlip;
    });
  });

  // 6. Interactive 3D Pointer Tilt
  const tiltCards = Array.from(root.querySelectorAll<HTMLElement>('[data-gitcdn-tilt="true"]'));
  tiltCards.forEach((card) => {
    if (card.dataset.boundTilt === '1') return;
    card.dataset.boundTilt = '1';
    const onMove = (e: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-py * 10).toFixed(2)}deg) rotateY(${(px * 10).toFixed(2)}deg) scale3d(1.02,1.02,1.02)`;
    };
    const onLeave = () => {
      card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
    };
    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerleave', onLeave);
    cleanups.push(() => {
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', onLeave);
      delete card.dataset.boundTilt;
    });
  });

  // 7. Interactive Fullscreen Glass Lightbox
  const lbTriggers = Array.from(root.querySelectorAll<HTMLElement>('[data-gitcdn-lightbox="true"]'));
  if (lbTriggers.length > 0) {
    const items = lbTriggers.map((el) => ({
      src: el.dataset.lbSrc || el.querySelector('img')?.getAttribute('src') || '',
      title: el.dataset.lbTitle || el.querySelector('img')?.getAttribute('alt') || 'Showcase',
    }));

    let overlay: HTMLElement | null = null;
    let activeIdx = 0;

    const closeModal = () => {
      overlay?.remove();
      overlay = null;
      document.removeEventListener('keydown', onKeyDown);
    };

    const updateModal = () => {
      if (!overlay) return;
      const item = items[activeIdx];
      const img = overlay.querySelector<HTMLImageElement>('[data-lb-modal-img]');
      const title = overlay.querySelector<HTMLElement>('[data-lb-modal-title]');
      const count = overlay.querySelector<HTMLElement>('[data-lb-modal-count]');
      if (img && item) img.src = item.src;
      if (title && item) title.textContent = item.title;
      if (count) count.textContent = `${activeIdx + 1} / ${items.length}`;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
      else if (e.key === 'ArrowRight') {
        activeIdx = (activeIdx + 1) % items.length;
        updateModal();
      } else if (e.key === 'ArrowLeft') {
        activeIdx = (activeIdx - 1 + items.length) % items.length;
        updateModal();
      }
    };

    const openAt = (idx: number) => {
      closeModal();
      activeIdx = idx;
      overlay = document.createElement('div');
      overlay.setAttribute(
        'style',
        'position:fixed;inset:0;z-index:99999;background:rgba(6,9,19,0.88);backdrop-filter:blur(12px);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px;font-family:system-ui,-apple-system,sans-serif;'
      );
      overlay.innerHTML = `
        <div style="position:relative;max-width:720px;width:100%;display:flex;flex-direction:column;align-items:center;gap:12px;">
          <div style="width:100%;display:flex;align-items:center;justify-content:space-between;color:#f8fafc;font-size:13px;font-weight:600;">
            <span data-lb-modal-title></span>
            <div style="display:flex;align-items:center;gap:10px;">
              <span data-lb-modal-count style="font-family:monospace;font-size:12px;opacity:0.8;"></span>
              <button type="button" data-lb-close style="border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.12);color:#fff;width:32px;height:32px;border-radius:999px;cursor:pointer;font-size:16px;">✕</button>
            </div>
          </div>
          <div style="position:relative;width:100%;max-height:74vh;display:flex;align-items:center;justify-content:center;">
            <button type="button" data-lb-prev style="position:absolute;left:8px;z-index:2;border:none;background:rgba(15,23,42,0.75);color:#fff;width:38px;height:38px;border-radius:999px;cursor:pointer;font-size:18px;">‹</button>
            <img data-lb-modal-img src="" alt="" style="max-width:100%;max-height:74vh;border-radius:16px;object-fit:contain;box-shadow:0 24px 60px rgba(0,0,0,0.55);" />
            <button type="button" data-lb-next style="position:absolute;right:8px;z-index:2;border:none;background:rgba(15,23,42,0.75);color:#fff;width:38px;height:38px;border-radius:999px;cursor:pointer;font-size:18px;">›</button>
          </div>
        </div>
      `;
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
      });
      overlay.querySelector('[data-lb-close]')?.addEventListener('click', closeModal);
      overlay.querySelector('[data-lb-prev]')?.addEventListener('click', (e) => {
        e.stopPropagation();
        activeIdx = (activeIdx - 1 + items.length) % items.length;
        updateModal();
      });
      overlay.querySelector('[data-lb-next]')?.addEventListener('click', (e) => {
        e.stopPropagation();
        activeIdx = (activeIdx + 1) % items.length;
        updateModal();
      });
      document.body.appendChild(overlay);
      document.addEventListener('keydown', onKeyDown);
      updateModal();
    };

    lbTriggers.forEach((el, idx) => {
      if (el.dataset.boundLb === '1') return;
      el.dataset.boundLb = '1';
      el.style.cursor = 'zoom-in';
      const onClick = (e: Event) => {
        e.stopPropagation();
        openAt(idx);
      };
      el.addEventListener('click', onClick);
      cleanups.push(() => {
        el.removeEventListener('click', onClick);
        delete el.dataset.boundLb;
      });
    });

    cleanups.push(() => closeModal());
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
