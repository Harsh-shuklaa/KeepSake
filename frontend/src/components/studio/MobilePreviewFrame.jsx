import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Renders children inside a real 390px viewport iframe via React createPortal.
 * Uses direct about:blank (no srcDoc race condition) and mirrors parent styles.
 */
const MobilePreviewFrame = forwardRef(function MobilePreviewFrame(
  { children, width = 390, height = 760, className = '' },
  forwardedRef
) {
  const iframeRef = useRef(null);
  const [mountNode, setMountNode] = useState(null);

  useImperativeHandle(forwardedRef, () => iframeRef.current, []);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return undefined;

    const initFrame = () => {
      const doc = iframe.contentDocument;
      if (!doc || !doc.head || !doc.body) return;

      // Base URL so relative assets like /images/nocturnal/*.jpg resolve cleanly
      let base = doc.querySelector('base');
      if (!base) {
        base = doc.createElement('base');
        base.href = `${window.location.origin}/`;
        doc.head.appendChild(base);
      }

      // Ensure responsive viewport meta tag exists
      if (!doc.querySelector('meta[name="viewport"]')) {
        const meta = doc.createElement('meta');
        meta.name = 'viewport';
        meta.content = 'width=device-width, initial-scale=1';
        doc.head.appendChild(meta);
      }

      // Reset body styles
      doc.documentElement.style.scrollBehavior = 'smooth';
      doc.body.style.margin = '0';
      doc.body.style.padding = '0';
      doc.body.style.overflowX = 'hidden';

      // Mirror parent stylesheets and inline <style> tags (e.g. Tailwind / Vite CSS)
      doc.head.querySelectorAll('[data-mirrored-style]').forEach((el) => el.remove());
      const styleNodes = document.head.querySelectorAll('link[rel="stylesheet"], style');
      styleNodes.forEach((node) => {
        const clone = node.cloneNode(true);
        clone.setAttribute('data-mirrored-style', '1');
        doc.head.appendChild(clone);
      });

      // Guarantee a fresh dedicated React root container inside iframe.body
      let container = doc.getElementById('keepsake-mobile-portal-root');
      if (!container) {
        container = doc.createElement('div');
        container.id = 'keepsake-mobile-portal-root';
        doc.body.appendChild(container);
      }

      setMountNode(container);
    };

    // Run immediately on next tick (about:blank is synchronously ready)
    const rafId = requestAnimationFrame(initFrame);
    iframe.addEventListener('load', initFrame);

    return () => {
      cancelAnimationFrame(rafId);
      iframe.removeEventListener('load', initFrame);
    };
  }, []);

  return (
    <div
      className={`mx-auto rounded-[42px] bg-[#16141A] p-2.5 shadow-[0_24px_70px_rgba(0,0,0,0.45)] border border-white/10 ${className}`}
      style={{ width: width + 20, maxWidth: '100%' }}
    >
      {/* Phone notch */}
      <div className="w-24 h-4 rounded-full bg-black/80 mx-auto mb-2 flex items-center justify-center">
        <span className="w-10 h-1 rounded-full bg-white/15" />
      </div>
      <iframe
        ref={iframeRef}
        title="Mobile template preview"
        className="w-full rounded-[30px] bg-white border-0 block"
        style={{ height }}
      />
      {mountNode ? createPortal(children, mountNode) : null}
    </div>
  );
});

export default MobilePreviewFrame;
