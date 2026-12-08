import React, { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { pushBackHandler } from '../utils/backHandler';

let openSheetCount = 0;

function lockBodyScroll(): void {
  openSheetCount += 1;
  if (openSheetCount === 1) {
    document.documentElement.classList.add('sheet-scroll-lock');
    document.body.classList.add('sheet-scroll-lock');
  }
}

function unlockBodyScroll(): void {
  openSheetCount = Math.max(0, openSheetCount - 1);
  if (openSheetCount === 0) {
    document.documentElement.classList.remove('sheet-scroll-lock');
    document.body.classList.remove('sheet-scroll-lock');
  }
}

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  ariaLabel: string;
  zIndex?: number;
  header?: React.ReactNode;
  subHeader?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  isOpen,
  onClose,
  ariaLabel,
  zIndex = 100,
  header,
  subHeader,
  footer,
  children,
}) => {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const dismissingRef = useRef(false);
  const activeCleanupRef = useRef<(() => void) | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const resetPanelStyles = useCallback(() => {
    const panel = panelRef.current;
    const overlay = overlayRef.current;
    if (panel) {
      panel.style.transition = '';
      panel.style.transform = '';
      panel.style.willChange = '';
    }
    if (overlay) {
      overlay.style.transition = '';
      overlay.style.opacity = '';
    }
  }, []);

  const dismissAnimated = useCallback(() => {
    if (dismissingRef.current) return;
    dismissingRef.current = true;
    const panel = panelRef.current;
    const overlay = overlayRef.current;
    if (panel) {
      panel.style.willChange = 'transform';
      panel.style.transition = 'transform 0.18s cubic-bezier(0.32, 0.72, 0, 1)';
      panel.style.transform = 'translate3d(0, 104%, 0)';
    }
    if (overlay) {
      overlay.style.transition = 'opacity 0.18s ease-out';
      overlay.style.opacity = '0';
    }
    window.setTimeout(() => {
      dismissingRef.current = false;
      onCloseRef.current();
    }, 185);
  }, []);

  // Lock background scroll & register Android back / Escape handler while open
  useEffect(() => {
    if (!isOpen) return;
    dismissingRef.current = false;
    lockBodyScroll();

    const removeBack = pushBackHandler(() => {
      dismissAnimated();
      return true;
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        dismissAnimated();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      activeCleanupRef.current?.();
      activeCleanupRef.current = null;
      unlockBodyScroll();
      removeBack();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, dismissAnimated]);

  const applyDragOffset = useCallback((dy: number) => {
    const panel = panelRef.current;
    const overlay = overlayRef.current;
    if (!panel) return;
    panel.style.transition = 'none';
    panel.style.willChange = 'transform';
    if (overlay) {
      overlay.style.transition = 'none';
    }
    if (dy >= 0) {
      panel.style.transform = `translate3d(0, ${dy}px, 0)`;
      if (overlay) {
        overlay.style.opacity = String(Math.max(0.18, 1 - dy / 420));
      }
    } else {
      const rubber = Math.max(-16, dy * 0.14);
      panel.style.transform = `translate3d(0, ${rubber}px, 0)`;
      if (overlay) {
        overlay.style.opacity = '1';
      }
    }
  }, []);

  const finishDrag = useCallback(
    (dy: number, velocityY: number) => {
      if (dy > 86 || (dy > 26 && velocityY > 0.45)) {
        dismissAnimated();
        return;
      }
      const panel = panelRef.current;
      const overlay = overlayRef.current;
      if (panel) {
        panel.style.transition = 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)';
        panel.style.transform = 'translate3d(0, 0, 0)';
      }
      if (overlay) {
        overlay.style.transition = 'opacity 0.2s ease-out';
        overlay.style.opacity = '1';
      }
      window.setTimeout(() => {
        if (!dismissingRef.current) {
          resetPanelStyles();
        }
      }, 230);
    },
    [dismissAnimated, resetPanelStyles]
  );

  // Unified drag starter for Handle/Header zone (touch + mouse)
  const startHeaderDrag = useCallback(
    (clientX: number, clientY: number, isTouch: boolean) => {
      if (dismissingRef.current) return;
      let dragging = false;
      let lastY = clientY;
      let lastTime = performance.now();
      let velocityY = 0;
      let currentDy = 0;

      const handleMove = (moveX: number, moveY: number, e: Event) => {
        const dx = moveX - clientX;
        const dy = moveY - clientY;
        if (!dragging) {
          if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
          if (Math.abs(dy) < Math.abs(dx) * 0.85) {
            cleanup();
            return;
          }
          dragging = true;
        }
        if (e.cancelable) e.preventDefault();
        const now = performance.now();
        const dt = Math.max(1, now - lastTime);
        velocityY = (moveY - lastY) / dt;
        lastY = moveY;
        lastTime = now;
        currentDy = dy;
        applyDragOffset(dy);
      };

      const onTouchMove = (e: TouchEvent) => {
        if (e.touches.length !== 1) return;
        handleMove(e.touches[0].clientX, e.touches[0].clientY, e);
      };

      const onMouseMove = (e: MouseEvent) => {
        handleMove(e.clientX, e.clientY, e);
      };

      const onEnd = () => {
        cleanup();
        if (dragging) {
          finishDrag(currentDy, velocityY);
        }
      };

      const cleanup = () => {
        if (isTouch) {
          window.removeEventListener('touchmove', onTouchMove);
          window.removeEventListener('touchend', onEnd);
          window.removeEventListener('touchcancel', onEnd);
        } else {
          window.removeEventListener('mousemove', onMouseMove);
          window.removeEventListener('mouseup', onEnd);
        }
        if (activeCleanupRef.current === cleanup) {
          activeCleanupRef.current = null;
        }
      };

      activeCleanupRef.current?.();
      activeCleanupRef.current = cleanup;

      if (isTouch) {
        window.addEventListener('touchmove', onTouchMove, { passive: false });
        window.addEventListener('touchend', onEnd, { passive: true });
        window.addEventListener('touchcancel', onEnd, { passive: true });
      } else {
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onEnd);
      }
    },
    [applyDragOffset, finishDrag]
  );

  const handleDragZoneTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, input, textarea, select, a')) return;
    startHeaderDrag(e.touches[0].clientX, e.touches[0].clientY, true);
  };

  const handleDragZoneMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, input, textarea, select, a')) return;
    startHeaderDrag(e.clientX, e.clientY, false);
  };

  // Pull-down-to-dismiss from .sheet-body ONLY when scrolled to the very top (scrollTop <= 1)
  const handleBodyTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (dismissingRef.current || e.touches.length !== 1) return;
    const body = bodyRef.current;
    if (!body || body.scrollTop > 1) return;

    const target = e.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, .chip-scroll')) return;

    const startX = e.touches[0].clientX;
    const startY = e.touches[0].clientY;
    let mode: 'undecided' | 'drag' | 'scroll' = 'undecided';
    let lastY = startY;
    let lastTime = performance.now();
    let velocityY = 0;
    let currentDy = 0;

    const cleanup = () => {
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onEnd);
      if (activeCleanupRef.current === cleanup) {
        activeCleanupRef.current = null;
      }
    };

    activeCleanupRef.current?.();
    activeCleanupRef.current = cleanup;

    const onTouchMove = (ev: TouchEvent) => {
      if (ev.touches.length !== 1) return;
      const moveX = ev.touches[0].clientX;
      const moveY = ev.touches[0].clientY;
      const dx = moveX - startX;
      const dy = moveY - startY;

      if (mode === 'undecided') {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (dy > 6 && dy > Math.abs(dx) * 1.2 && body.scrollTop <= 1) {
          mode = 'drag';
        } else {
          mode = 'scroll';
          cleanup();
          return;
        }
      }

      if (mode === 'drag') {
        if (ev.cancelable) ev.preventDefault();
        const now = performance.now();
        const dt = Math.max(1, now - lastTime);
        velocityY = (moveY - lastY) / dt;
        lastY = moveY;
        lastTime = now;
        currentDy = Math.max(0, dy);
        applyDragOffset(currentDy);
      }
    };

    const onEnd = () => {
      cleanup();
      if (mode === 'drag') {
        finishDrag(currentDy, velocityY);
      }
    };

    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onEnd, { passive: true });
    window.addEventListener('touchcancel', onEnd, { passive: true });
  };

  if (!isOpen) return null;

  return createPortal(
    <div
      ref={overlayRef}
      className="sheet-overlay"
      style={{ zIndex }}
      onClick={dismissAnimated}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
    >
      <div
        ref={panelRef}
        className="sheet-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="sheet-drag-zone"
          onTouchStart={handleDragZoneTouchStart}
          onMouseDown={handleDragZoneMouseDown}
        >
          <div className="sheet-handle-hit" aria-hidden="true">
            <div className="sheet-handle" />
          </div>
          {header}
        </div>

        {subHeader}

        <div
          ref={bodyRef}
          className="sheet-body"
          onTouchStart={handleBodyTouchStart}
        >
          {children}
        </div>

        {footer}
      </div>
    </div>,
    document.body
  );
};
