import { useEffect, useRef, useState } from 'react';
import { Maximize2, Loader2, Eye } from 'lucide-react';
import SurpriseRenderer from '../SurpriseRenderer';

const VIRTUAL_WIDTH = 390; // Mobile reference width for accurate template proportions

const MiniLivePreview = ({
  surprise,
  onExpand,
  isUpdating = false,
  templateName = '',
}) => {
  const containerRef = useRef(null);
  const [scale, setScale] = useState(0.85);
  const [containerHeight, setContainerHeight] = useState(190);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const width = el.clientWidth;
      if (width > 0) {
        const nextScale = Math.min(1, width / VIRTUAL_WIDTH);
        setScale(nextScale);
        // Keep strip compact on phones and slightly taller on tablets
        setContainerHeight(width >= 560 ? 220 : 185);
      }
    };

    updateSize();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateSize);
      ro.observe(el);
      return () => ro.disconnect();
    }

    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const scaledHeight = Math.round(containerHeight / (scale || 1));

  return (
    <section
      aria-label="Live template mini preview"
      className="lg:hidden bg-white border border-borderWarm rounded-2xl overflow-hidden shadow-sm"
    >
      <div className="px-3.5 py-2 border-b border-borderWarm bg-canvas/70 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Eye size={14} className="text-roseAccent shrink-0" aria-hidden="true" />
          <span className="text-xs font-semibold text-charcoal truncate">
            Live Preview{templateName ? ` · ${templateName}` : ''}
          </span>
          {isUpdating && (
            <span className="inline-flex items-center gap-1 text-[10px] text-mutedInk shrink-0">
              <Loader2 size={10} className="animate-spin" aria-hidden="true" />
              Updating
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onExpand}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-charcoal text-white text-[11px] font-semibold hover:bg-roseAccent transition shrink-0 min-h-[32px] focus:outline-none focus:ring-2 focus:ring-roseAccent focus:ring-offset-1"
          aria-label="Expand live preview to full screen"
        >
          <Maximize2 size={11} aria-hidden="true" />
          <span>Expand</span>
        </button>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={onExpand}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onExpand?.();
          }
        }}
        ref={containerRef}
        className="relative w-full block text-left overflow-hidden bg-canvas cursor-pointer focus:outline-none focus:ring-2 focus:ring-inset focus:ring-roseAccent"
        style={{ height: `${containerHeight}px` }}
        aria-label="Tap to expand live template preview"
      >
        <div
          className="origin-top-left pointer-events-none select-none"
          style={{
            width: `${VIRTUAL_WIDTH}px`,
            height: `${scaledHeight}px`,
            transform: `scale(${scale})`,
            overflow: 'hidden',
          }}
        >
          <SurpriseRenderer
            surprise={surprise}
            isPreview={true}
            disableAudio={true}
          />
        </div>

        {/* Subtle bottom fade cue */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/15 to-transparent"
        />
      </div>
    </section>
  );
};

export default MiniLivePreview;
